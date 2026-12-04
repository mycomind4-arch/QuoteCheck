# Vendored reference status

- Upstream: https://github.com/anmolsam/bidreader
- Upstream package version: 0.9.5
- License: MIT; original LICENSE and CITATION.cff retained.
- Scope: core Python extraction, OCR, CLI, MCP server, bid leveling, and upstream offline tests.
- This is a selected source snapshot, not a complete mirror of every upstream demo, benchmark, and documentation asset.
- Financial warning: upstream validate() sums every extracted line_items amount; it does not classify subtotal/total/tax/payment rows before aggregation. QuoteCheck must not adopt that aggregation unchanged.
