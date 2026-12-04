# QuoteCheck

QuoteCheck analyzes contractor estimates and quotes. This repository currently contains a vendored, MIT-licensed BidReader reference snapshot under `reference/bidreader/` for document extraction, page-level evidence, exclusions, OCR, and multi-bid leveling research.

## Important separation

- `reference/bidreader/` is upstream reference code from [anmolsam/bidreader](https://github.com/anmolsam/bidreader), version 0.9.5.
- Its original MIT license and attribution are preserved in that directory.
- It is not yet integrated into a QuoteCheck application or production pipeline.
- Do **not** use BidReader's current total-reconciliation logic as QuoteCheck's financial source of truth. See [the Apex fixture review](docs/APEX_FIXTURE_REVIEW.md).

## Reference tests

The vendored upstream offline tests are in `reference/bidreader/tests/`. Run them from that directory after installing the reference package's optional development dependencies:

```bash
cd reference/bidreader
python -m pip install -e ".[dev,ocr]"
python -m pytest -q
```

The tests validate selected extraction helpers and arithmetic checks. They do not prove reliable extraction on every contractor PDF, and they do not test QuoteCheck's financial ledger.
