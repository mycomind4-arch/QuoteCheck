# QuoteCheck 2 synthetic QA results

Run date: 2026-12-12 (local)

## Result

- 10 synthetic PDF documents were parsed with PDF.js and processed by the production QuoteCheck analysis engine.
- All 10 produced itemized ledger rows and analysis results.
- The comparison engine processed the set in the app's supported batch sizes: 4, 4, and 2.
- The 10-document regression test passes.

## Scenarios exercised

| # | Synthetic quote | Total recognized | Score | Main result |
|---:|---|---:|---:|---|
| 1 | Northstar HVAC | $9,600.00 | 54 / D | Clean arithmetic; scope gaps surfaced |
| 2 | Summit Roofing | $7,950.00 | 58 / D | Possible duplicate $425 flashing charge flagged |
| 3 | ClearFlow Plumbing | $3,755.00 | 44 / F | $200 project-total arithmetic mismatch flagged |
| 4 | Harbor Home Remodeling | $6,700.00 | 57 / D | Allowance, vague catch-all, and uncontrolled change-order pricing flagged |
| 5 | Voltline Electric | $4,800.00 | 58 / D | 80% signing payment flagged as critical |
| 6 | ColorCraft Painting | $6,370.00 | 51 / D | Explicit scope exclusions and extra-charge carve-outs flagged |
| 7 | Pacific Floor & Tile | $8,400.00 | 58 / D | Quantity/unit-price quote layout parsed; scope gaps surfaced |
| 8 | GreenPath Landscaping | $7,900.00 | 54 / D | Verbal change-order / prevailing-rate language flagged |
| 9 | ClearView Window & Door | $6,640.00 | 57 / D | Installation warranty and trim exclusions flagged |
| 10 | Evergreen Property Services | $4,259.64 calculated | 64 / C | Missing printed project total flagged |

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

All vendors, amounts, and documents are fictional QA data. Scores reflect QuoteCheck's current rules and should not be interpreted as real contractor ratings. The three comparison batches are a comparison-engine smoke test; because the fixtures cover different trades, their relative prices and rankings are not meaningful bid recommendations. Real bid comparisons should use quotes for the same project and scope.
