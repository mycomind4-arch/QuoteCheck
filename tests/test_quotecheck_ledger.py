from decimal import Decimal
import pytest

from quotecheck_ledger import Evidence, LedgerRow, RowType, build_ledger, money


def row(kind, amount, desc=None, *, category=None, page=1, source_id=None):
    return LedgerRow(
        RowType(kind), desc or kind, Decimal(str(amount)),
        Evidence(page=page, source_text=desc or kind, source_id=source_id),
        category=category,
    )


def apex_rows():
    return [
        row("line_item", "7975.45", "Materials detail", category="materials", source_id="mat-detail"),
        row("category_subtotal", "7975.45", "Materials subtotal", category="materials", source_id="mat-sub"),
        row("line_item", "6875.20", "Labor detail", category="labor", source_id="labor-detail"),
        row("category_subtotal", "6875.20", "Labor subtotal", category="labor", source_id="labor-sub"),
        row("document_subtotal", "14850.65", "Page one subtotal", source_id="page1-sub"),
        row("line_item", "875.00", "Dumpster", category="other", source_id="dumpster"),
        row("line_item", "312.00", "Permits", category="other", source_id="permits"),
        row("line_item", "175.00", "Job-site protection", category="other", source_id="protection"),
        row("category_subtotal", "1362.00", "Other charges subtotal", category="other", source_id="other-sub"),
        row("document_subtotal", "16212.65", "Contractor subtotal", source_id="contractor-sub"),
        row("tax", "1337.54", "Sales tax 8.25%", source_id="tax"),
        row("project_total", "17550.19", "Project total", source_id="project-total"),
        row("deposit", "8775.10", "Deposit due", source_id="deposit"),
        row("payment", "8775.10", "Balance due schedule", source_id="payment"),
    ]


def test_apex_never_adds_subtotals_or_project_total_twice():
    result = build_ledger(apex_rows())
    assert result.charge_subtotal == Decimal("16212.65")
    assert result.pretax_total == Decimal("16212.65")
    assert result.calculated_project_total == Decimal("17550.19")
    assert result.reconciles is True


def test_payment_schedule_is_not_project_cost():
    result = build_ledger(apex_rows())
    assert result.payment_total == Decimal("17550.20")
    assert result.calculated_project_total == Decimal("17550.19")


def test_payment_schedule_one_cent_difference_is_visible():
    result = build_ledger(apex_rows())
    assert result.payment_total - result.calculated_project_total == Decimal("0.01")


def test_category_subtotals_reconcile_against_category_details():
    result = build_ledger(apex_rows())
    category_checks = [x for x in result.reconciliations if x.label.startswith("category:")]
    assert len(category_checks) == 3
    assert all(x.matches for x in category_checks)


def test_document_subtotal_checkpoints_reconcile():
    result = build_ledger(apex_rows())
    checks = [x for x in result.reconciliations if x.label == "document_subtotal"]
    assert len(checks) == 1
    assert checks[0].matches


def test_exact_duplicate_source_id_is_counted_once_and_reported():
    rows = [row("line_item", "10.00", source_id="same"), row("line_item", "10.00", source_id="same")]
    result = build_ledger(rows)
    assert result.charge_subtotal == Decimal("10.00")
    assert result.duplicate_source_ids == ["same"]


def test_same_amount_without_source_ids_is_not_guessed_duplicate():
    result = build_ledger([row("line_item", "10.00"), row("line_item", "10.00")])
    assert result.charge_subtotal == Decimal("20.00")


def test_discounts_and_credits_reduce_pretax_total():
    result = build_ledger([
        row("line_item", "100.00"),
        row("discount", "10.00"),
        row("credit", "5.00"),
    ])
    assert result.pretax_total == Decimal("85.00")


def test_fees_and_adjustments_are_charge_bearing():
    result = build_ledger([
        row("line_item", "100.00"),
        row("fee", "4.00"),
        row("adjustment", "2.00"),
    ])
    assert result.pretax_total == Decimal("106.00")


def test_informational_rows_are_never_counted():
    result = build_ledger([row("line_item", "10"), row("informational", "9999")])
    assert result.calculated_project_total == Decimal("10.00")


def test_project_total_mismatch_is_not_hidden():
    result = build_ledger([
        row("line_item", "100.00"),
        row("tax", "8.00"),
        row("project_total", "109.00"),
    ])
    assert result.reconciles is False
    assert result.project_total_delta == Decimal("-1.00")


def test_missing_printed_total_is_unknown_not_assumed_reconciled():
    result = build_ledger([row("line_item", "100.00")])
    assert result.printed_project_total is None
    assert result.reconciles is None


def test_amounts_round_to_cents():
    assert money("1.005") == Decimal("1.01")
    assert money("1.004") == Decimal("1.00")


def test_invalid_page_and_confidence_are_rejected():
    with pytest.raises(ValueError):
        LedgerRow(RowType.LINE_ITEM, "bad page", Decimal("1"), Evidence(page=0))
    with pytest.raises(ValueError):
        LedgerRow(RowType.LINE_ITEM, "bad confidence", Decimal("1"), confidence=1.1)


def test_negative_discount_is_normalized_to_positive_reduction():
    r = LedgerRow(RowType.DISCOUNT, "Discount", Decimal("-5"))
    assert r.amount == Decimal("5.00")
