# QuoteCheck synthetic QA pack

Ten entirely fictional contractor quote PDFs, generated solely for testing QuoteCheck 2. They do not describe real contractors, customers, properties, or transactions.

| File | Intended QA scenario |
|---|---|
| 01-clean-hvac.pdf | Clean, internally consistent HVAC quote |
| 02-duplicate-roofing.pdf | Repeated flashing charge |
| 03-math-mismatch-plumbing.pdf | Printed total does not match subtotal plus tax |
| 04-vague-remodel.pdf | Vague catch-all work and discretionary billing |
| 05-frontloaded-electrical.pdf | 80% payment due before work is complete |
| 06-exclusions-painting.pdf | Explicit scope exclusions |
| 07-quantity-unit-flooring.pdf | Quantity × unit-price table rows |
| 08-change-order-landscape.pdf | Verbal change-order approval and open-ended rates |
| 09-warranty-window.pdf | Manufacturer-only warranty and excluded trim work |
| 10-missing-total-general.pdf | No printed project total |

Run the regression test from the project root with `npm test -- synthetic-quotes.test.ts`. The app accepts up to four PDFs per comparison, so the QA test compares batches of 4, 4, and 2.
