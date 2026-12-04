"""Typed financial ledger for contractor quote reconciliation.

Amounts are Decimal values in major currency units (e.g. Decimal("12.34")).
Only explicitly charge-bearing row types contribute to the project cost.
Subtotal and total rows are checkpoints, never additional charges.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from decimal import Decimal, ROUND_HALF_UP
from enum import Enum
from typing import Iterable, Optional


CENT = Decimal("0.01")
ZERO = Decimal("0.00")


class RowType(str, Enum):
    LINE_ITEM = "line_item"
    CATEGORY_SUBTOTAL = "category_subtotal"
    DOCUMENT_SUBTOTAL = "document_subtotal"
    TAX = "tax"
    DISCOUNT = "discount"
    CREDIT = "credit"
    FEE = "fee"
    ADJUSTMENT = "adjustment"
    DEPOSIT = "deposit"
    PAYMENT = "payment"
    PROJECT_TOTAL = "project_total"
    INFORMATIONAL = "informational"


CHARGE_TYPES = {RowType.LINE_ITEM, RowType.FEE, RowType.ADJUSTMENT}
REDUCTION_TYPES = {RowType.DISCOUNT, RowType.CREDIT}
CHECKPOINT_TYPES = {
    RowType.CATEGORY_SUBTOTAL, RowType.DOCUMENT_SUBTOTAL,
    RowType.TAX, RowType.PROJECT_TOTAL,
}


def money(value: Decimal | str | int | float) -> Decimal:
    """Convert to cents without importing binary float artifacts."""
    if isinstance(value, float):
        value = str(value)
    return Decimal(str(value)).quantize(CENT, rounding=ROUND_HALF_UP)


@dataclass(frozen=True)
class Evidence:
    page: Optional[int] = None
    source_text: str = ""
    source_id: Optional[str] = None


@dataclass(frozen=True)
class LedgerRow:
    row_type: RowType
    description: str
    amount: Decimal
    evidence: Evidence = field(default_factory=Evidence)
    category: Optional[str] = None
    confidence: Optional[float] = None

    def __post_init__(self):
        object.__setattr__(self, "amount", money(self.amount))
        if self.amount < ZERO and self.row_type in REDUCTION_TYPES:
            object.__setattr__(self, "amount", abs(self.amount))
        if self.row_type in CHARGE_TYPES | REDUCTION_TYPES | CHECKPOINT_TYPES and self.amount < ZERO:
            raise ValueError(f"{self.row_type.value} amount must be non-negative")
        if self.evidence.page is not None and self.evidence.page < 1:
            raise ValueError("evidence page must be a positive 1-based page number")
        if self.confidence is not None and not 0 <= self.confidence <= 1:
            raise ValueError("confidence must be between 0 and 1")


@dataclass(frozen=True)
class Reconciliation:
    label: str
    expected: Decimal
    actual: Decimal
    delta: Decimal
    matches: bool


@dataclass
class LedgerResult:
    charge_subtotal: Decimal
    reductions: Decimal
    pretax_total: Decimal
    tax_total: Decimal
    calculated_project_total: Decimal
    printed_project_total: Optional[Decimal]
    payment_total: Decimal
    reconciliations: list[Reconciliation]
    duplicate_source_ids: list[str]
    excluded_rows: list[LedgerRow]
    included_rows: list[LedgerRow]

    @property
    def project_total_delta(self) -> Optional[Decimal]:
        if self.printed_project_total is None:
            return None
        return money(self.calculated_project_total - self.printed_project_total)

    @property
    def reconciles(self) -> Optional[bool]:
        if self.printed_project_total is None:
            return None
        return self.project_total_delta == ZERO


def _sum(rows: Iterable[LedgerRow]) -> Decimal:
    return money(sum((r.amount for r in rows), ZERO))


def build_ledger(rows: Iterable[LedgerRow], *, tolerance: Decimal = CENT) -> LedgerResult:
    """Build totals while treating subtotals/totals/payments as non-additive.

    Duplicate source IDs are reported and only the first occurrence is counted.
    Rows without source IDs are never deduplicated by matching amounts/text alone:
    identical legitimate charges can occur more than once.
    """
    rows = list(rows)
    seen: set[str] = set()
    duplicates: list[str] = []
    unique: list[LedgerRow] = []
    for row in rows:
        source_id = row.evidence.source_id
        if source_id and source_id in seen:
            duplicates.append(source_id)
            continue
        if source_id:
            seen.add(source_id)
        unique.append(row)

    included = [r for r in unique if r.row_type in CHARGE_TYPES | REDUCTION_TYPES]
    excluded = [r for r in unique if r.row_type not in CHARGE_TYPES | REDUCTION_TYPES]

    charges = _sum(r for r in included if r.row_type in CHARGE_TYPES)
    reductions = _sum(r for r in included if r.row_type in REDUCTION_TYPES)
    pretax = money(charges - reductions)
    tax = _sum(r for r in unique if r.row_type == RowType.TAX)
    project_total_rows = [r for r in unique if r.row_type == RowType.PROJECT_TOTAL]
    printed_total = project_total_rows[-1].amount if project_total_rows else None
    calculated_total = money(pretax + tax)
    payments = _sum(r for r in unique if r.row_type in {RowType.DEPOSIT, RowType.PAYMENT})

    recs: list[Reconciliation] = []
    document_checkpoints = [r for r in unique if r.row_type == RowType.DOCUMENT_SUBTOTAL]
    for row in unique:
        if row.row_type == RowType.CATEGORY_SUBTOTAL and row.category:
            actual = _sum(
                r for r in included
                if r.category == row.category and r.row_type in CHARGE_TYPES | REDUCTION_TYPES
            )
            expected = row.amount
            label = f"category:{row.category}"
            delta = money(actual - expected)
            recs.append(Reconciliation(label, expected, actual, delta, abs(delta) <= tolerance))

    # Several documents print intermediate/page subtotals. Without explicit
    # scope metadata, only the last document subtotal can be compared to the
    # complete ledger; earlier ones are preserved as evidence but not misjudged.
    if document_checkpoints:
        row = document_checkpoints[-1]
        delta = money(pretax - row.amount)
        recs.append(Reconciliation("document_subtotal", row.amount, pretax, delta, abs(delta) <= tolerance))

    if printed_total is not None:
        delta = money(calculated_total - printed_total)
        recs.append(Reconciliation("project_total", printed_total, calculated_total, delta, abs(delta) <= tolerance))

    return LedgerResult(
        charge_subtotal=charges,
        reductions=reductions,
        pretax_total=pretax,
        tax_total=tax,
        calculated_project_total=calculated_total,
        printed_project_total=printed_total,
        payment_total=payments,
        reconciliations=recs,
        duplicate_source_ids=duplicates,
        excluded_rows=excluded,
        included_rows=included,
    )
