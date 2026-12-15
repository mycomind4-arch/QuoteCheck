# QuoteCheck synthetic QA results

Run date: 2026-12-12 (local)

## Result — revised quote-clarity calibration (2026-12-14)

- 10 synthetic PDF documents were parsed with PDF.js and processed by the production QuoteCheck analysis engine.
- All 10 produced itemized ledger rows and analysis results.
- The comparison engine processed the set in the app's supported batch sizes: 4, 4, and 2.
- The 10-document regression test passes.
- The revised score separates documented risks from scope details that are simply not stated. Missing scope information is treated as uncertainty, not as proof of exclusion or misconduct.

## Revised synthetic scores

| # | Synthetic quote | Revised score | Grade | Main result |
|---:|---|---:|:---:|---|
| 1 | Northstar HVAC | 87 | B | Clean arithmetic; several scope questions remain |
| 2 | Summit Roofing | 84 | B | Possible duplicate $425 flashing charge flagged |
| 3 | ClearFlow Plumbing | 79 | C | $200 mismatch on a $3,755 quote flagged as high severity |
| 4 | Harbor Home Remodeling | 77 | C | Allowance, vague catch-all, and uncontrolled change-order pricing flagged |
| 5 | Voltline Electric | 70 | C | 80% signing payment flagged as critical |
| 6 | ColorCraft Painting | 68 | C | Explicit scope exclusions and extra-charge carve-outs flagged |
| 7 | Pacific Floor & Tile | 88 | B | Quantity/unit-price quote layout parsed; scope questions surfaced |
| 8 | GreenPath Landscaping | 77 | C | Verbal change-order / prevailing-rate language flagged |
| 9 | ClearView Window & Door | 72 | C | Installation warranty and trim exclusions flagged |
| 10 | Evergreen Property Services | 83 | B | Missing printed project total flagged |

These are heuristic demonstration scores on fictional documents, not field accuracy, contractor ratings, or validated probabilities. The ten fixtures are too small and synthetic to establish predictive accuracy. The three comparison batches cover different trades, so their relative prices and rankings are not meaningful bid recommendations.

## Fixes added during testing

- Detect exact repeated charge descriptions and amounts as *possible* duplicates; the user is told to confirm whether repeated work is legitimate.
- Detect percentage-based signing demands even when the PDF expresses them as percentages rather than dollar amounts.
- Add an explicit finding when a quote has no printed project total (the calculated total is not presented as the contractor's stated total).
- Detect verbal or discretionary change-order pricing.
- Avoid treating owner selection/approval as a contractor exclusion.

## Validation

- Full Vitest suite: **59 passed, 0 failed**.
- TypeScript: **passed**.
- ESLint: **0 errors**, 11 existing Fast Refresh warnings in unrelated component files.
- Production build: **passed**. Build emitted existing bundle-size and dependency warnings.

## Interpretation notes

All vendors, amounts, and documents are fictional QA data. Scores reflect QuoteCheck's current rules and should not be interpreted as real contractor ratings. Real bid comparisons should use quotes for the same project and scope.
