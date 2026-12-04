# QuoteCheck

QuoteCheck analyzes contractor estimates and quotes. This repository currently contains a standalone typed financial ledger and a vendored, MIT-licensed BidReader reference snapshot under `reference/bidreader/`.

## Financial ledger

The first implementation is in `src/quotecheck_ledger.py`. It uses Decimal arithmetic and explicit row types so line items are counted once, while subtotals, tax, project totals, deposits, and payment schedule rows are handled separately.

Run its tests:

```bash
python -m pip install pytest
PYTHONPATH=src python -m pytest -q tests/test_quotecheck_ledger.py
```

This is a standalone core module, not yet wired into the hosted QuoteCheck website or a pre-existing application backend. Integration requires the actual app source and its current extraction/API structure.

## BidReader reference

`reference/bidreader/` contains upstream code from [anmolsam/bidreader](https://github.com/anmolsam/bidreader), version 0.9.5. Original MIT license and attribution are retained. It is reference code, not yet integrated. Do not use its current total-reconciliation logic as QuoteCheck's financial source of truth; it sums every extracted line-item amount without first classifying subtotal and total rows.

See [the Apex fixture review](docs/APEX_FIXTURE_REVIEW.md) and [reference status](reference/bidreader/REFERENCE_STATUS.md).
