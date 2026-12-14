# Apex Roofing quote — reconciliation reference

This note preserves the original QuoteCheck's recorded Apex fixture review. It is a regression reference, not a fresh extraction report: the original PDF was not present in the original repository or active file library during the prior review.

## Recorded financial structure

| Component              | Expected amount |
| ---------------------- | --------------: |
| Materials subtotal     |       $7,975.45 |
| Labor subtotal         |       $6,875.20 |
| Page 1 subtotal        |      $14,850.65 |
| Dumpster               |         $875.00 |
| Permits                |         $312.00 |
| Job-site protection    |         $175.00 |
| Other/disposal charges |       $1,362.00 |
| Contractor subtotal    |      $16,212.65 |
| Sales tax (8.25%)      |       $1,337.54 |
| Project total          |  **$17,550.19** |
| Payment schedule total |      $17,550.20 |

The payment schedule is one cent higher than the stated project total. It should be described as a rounding/reconciliation difference, not an additional charge.

## Original defect observed

The original app once showed confirmed line items of $32,425.30 against a contractor subtotal of $16,212.65. The first figure is exactly twice the second. This indicated a likely subtotal/double-counting defect, but the numerical match alone did not prove the exact code path.

## Required financial model

QuoteCheck 2 must keep financial rows typed:

- charge rows: line item, fee, adjustment
- reductions: discount and credit
- checkpoints: category subtotal, document subtotal, tax, project total
- payment records: deposit and payment schedule
- informational values: amounts that are not project charges

Subtotals and totals are reconciliation checkpoints, never additional charges. Deposits and payment schedule entries are not new project costs. Use integer cents, preserve page/source evidence, and report each reconciliation separately.

## Current QuoteCheck 2 regression coverage

The QuoteCheck 2 ledger suite contains the recorded Apex values and checks the one-cent payment schedule difference. The restored live-Apex regression suite also checks that a $2,000,000 general-liability policy limit is not classified as a deposit and that a 40% materials-delivery/job-start milestone is treated as a payment.

Remaining limitation: rerun extraction against the original PDF if that source document is recovered. Do not claim a fresh PDF extraction based solely on this recorded fixture.
