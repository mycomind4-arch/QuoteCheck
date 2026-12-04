# QuoteCheck

QuoteCheck is a free, browser-first contractor estimate review app. This repository now contains the initial Next.js application plus the standalone financial ledger and a vendored, MIT-licensed BidReader reference snapshot.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## App status

- Browser-side PDF text extraction with PDF.js.
- Paste-in text fallback.
- Basic amount detection and classification (charges, subtotals, tax, project totals, payments).
- Payment schedule rows are shown separately from project cost.
- No paid API, database, authentication, or server-side document upload is required for this first build.

## Financial ledger

The more rigorous reference implementation is in `src/quotecheck_ledger.py`. It uses Decimal arithmetic and explicit row types so line items are counted once, while subtotals, tax, project totals, deposits, and payment schedule rows are handled separately.

Run its tests:

```bash
python -m pip install pytest
PYTHONPATH=src python -m pytest -q tests/test_quotecheck_ledger.py
```

The browser parser in `src/lib/quote-parser.ts` is a first-pass extractor and is not yet wired to the Python ledger.

## Known limitations

- Scanned/image-only PDFs need OCR; the app currently tells the user when selectable text is absent.
- PDF tables and multi-column layouts may extract in the wrong reading order.
- The current first-pass parser is not a final accounting decision.
- AI explanations, quote comparisons, line-item normalization, secure account history, and production-grade extraction are not implemented yet.

## Financial rules

Never add category/document subtotals to their underlying line items. Never count deposits or payment schedule rows as project charges. Keep tax distinct. Surface reconciliation differences, including one-cent discrepancies, instead of silently correcting them.

## BidReader reference

`reference/bidreader/` contains upstream code from [anmolsam/bidreader](https://github.com/anmolsam/bidreader), version 0.9.5. Original MIT license and attribution are retained. It is reference code, not yet integrated. Do not use its current total-reconciliation logic as QuoteCheck's financial source of truth; it sums every extracted line-item amount without first classifying subtotal and total rows.

See [the Apex fixture review](docs/APEX_FIXTURE_REVIEW.md) and [reference status](reference/bidreader/REFERENCE_STATUS.md).
