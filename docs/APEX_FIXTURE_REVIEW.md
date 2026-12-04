# Apex Roofing quote — reference comparison

Fixture: `Apex_Roofing_Quote_RQ-2026-88421.pdf` (two pages; synthetic QA document).

This review uses the extracted values retained from the earlier document review. The original PDF is not currently available in the repository or the active file library, so this is a reconciliation review of those recorded values—not a fresh PDF extraction run.

## Expected financial structure

| Component | Expected amount |
|---|---:|
| Materials subtotal | $7,975.45 |
| Labor subtotal | $6,875.20 |
| Page 1 subtotal | $14,850.65 |
| Dumpster | $875.00 |
| Permits | $312.00 |
| Job-site protection | $175.00 |
| Other/disposal charges | $1,362.00 |
| Contractor subtotal | $16,212.65 |
| Sales tax (8.25%) | $1,337.54 |
| Project total | **$17,550.19** |
| Payment schedule total | $17,550.20 |

The payment schedule is one cent higher than the stated project total; flag this as a rounding/reconciliation issue, not as an extra charge.

## Previously observed QuoteCheck defect

The prior app output showed confirmed line items of $32,425.30 against a contractor subtotal of $16,212.65. The first figure is exactly twice the second. This strongly suggests a duplicated subtotal or a mixed ledger that counts both detail rows and subtotal rows. The root cause still needs to be traced in QuoteCheck source code; this numerical match alone does not prove which code path caused it.

## What BidReader contributes

- Page-tagged PDF text and optional table extraction.
- Exact source text and page numbers on extracted rows.
- Structured exclusions, assumptions, alternates, and possible scope gaps.
- Local OCR fallback for scanned PDFs.
- Per-line arithmetic checks.

## What must not be copied as QuoteCheck's financial truth

BidReader's current `validate()` approach sums every extracted `line_items[].amount` into `computed_total`. It does not first establish whether each row is an actual charge, a category subtotal, a document subtotal, tax, a project total, a deposit, or a payment-schedule entry. Therefore it can double-count a quote that prints both detail rows and subtotals, and its aggregate comparison can be misleading.

Its page-chunk merge also concatenates line items and selects the maximum reported `bid_total`; that is not a robust substitute for explicit identification of document-level totals and repeated page totals.

## QuoteCheck acceptance rules

Before integrating any extractor, QuoteCheck needs a separate financial ledger with typed rows:
- `line_item`
- `category_subtotal`
- `document_subtotal`
- `tax`
- `discount`
- `credit`
- `fee`
- `adjustment`
- `deposit`
- `payment`
- `project_total`
- `informational`

Only eligible charge rows may contribute to the pre-tax charge sum. Subtotals and totals are reconciliation checkpoints, never additional charges. Deposits and payment schedule entries are not new project costs. Use decimal arithmetic/cents, preserve page/source evidence, detect repeated values across pages, and report each reconciliation separately.

## Verification status

- [x] Reconciled the recorded Apex values independently.
- [x] Identified the one-cent payment schedule discrepancy.
- [x] Identified the exact 2× line-item total symptom.
- [x] Reviewed the BidReader aggregation design and documented the double-counting risk.
- [ ] Re-run extraction against the original PDF.
- [ ] Run the vendored upstream test suite in CI.
- [ ] Implement and test QuoteCheck's typed financial ledger against this fixture.
