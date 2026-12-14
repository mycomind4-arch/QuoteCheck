# Original QuoteCheck migration record

Target: QuoteCheck (mycomind4-arch/QuoteCheck)
Source: Original QuoteCheck (mycomind4-arch/QuoteCheck-legacy; archived)
Migration commits: 7e0b53f (feature migration), 89dbac6 (canonical QuoteCheck name and Worker)

## Decision

QuoteCheck is the successor application. The original is no longer the active development target. Its GitHub repository was renamed QuoteCheck-legacy and archived to preserve history; the redundant local original clone was removed after confirming it had no unique commits. The successor repository and Cloudflare Worker now use the canonical QuoteCheck name.

## Recovered and incorporated

- AI evidence-verification tests: ported the original anti-hallucination checks for page-grounded quotations, duplicate findings, malformed model output, dollar-figure grounding, JSON extraction, and output limits. The verifier implementation already existed in QuoteCheck 2; the missing regression tests were restored.
- Money parsing regressions: ported tests for integer-cent parsing, negative credits, amounts with commas/decimals, quantity × unit-price strings, and non-money identifiers.
- Messy-document regressions: ported tests for HVAC specifications, amount-first columns, OCR-like dot leaders, repeated page totals, duplicate legitimate charges, tax-credit language, lump-sum quotes, and empty input.
- Apex payment classification: restored tests ensuring insurance policy limits are not mistaken for deposits and staged payments are classified correctly.
- Price Insights: restored category-level charge breakdown, largest individual charges, and printed-versus-calculated total comparison in both the live report and downloadable PDF.
- Bid comparison: extended the comparison engine to include explicit exclusions as well as missing scope topics; added a matrix showing Explicitly excluded, Not mentioned, and Not flagged. Not flagged is deliberately not presented as proof of inclusion. A cross-trade comparison guard remains in place.

## Already superseded — do not copy

- Analysis engine: QuoteCheck 2 already contains newer versions of amount classification, deterministic findings, integer-cent ledger/reconciliation, trade rules, extraction, scoring, and AI quote verification. In particular, keep QuoteCheck 2's newer classify.ts and findings.ts; do not replace them with older source versions.
- Document viewer: QuoteCheck 2's Lector PDF viewer supersedes the original text-only page viewer with page virtualization, text selection/search, and evidence highlighting. The original DocumentViewer.tsx is not required.
- Report, ledger, uploader, and shell: these are replaced by QuoteCheck 2's TanStack UI, browser-local processing flow, evidence-linked findings, ledger/reconciliation view, and React PDF export.
- CI: QuoteCheck 2 already has its own broader CI workflow. The original CI file is not needed.
- Session dashboard and report history: the original had a tab-only My Reports list and industry navigation. QuoteCheck 2 currently keeps the active analysis batch in component state and offers downloadable PDFs; it does not retain a multi-run session history. This is a workflow convenience, not an analysis-engine dependency, and should be added later only if the product needs it. No account or server-side report library should be implied.
- Suggested-question card: the original surfaced one question from its highest-confidence finding. QuoteCheck 2 already exposes ranked findings and a complete question list with evidence-linked prompts, so the old card is not required for functional parity.

## Deliberately not re-enabled

The original repository contains optional Cloudflare Workers AI review code and a server API route. QuoteCheck 2 currently keeps AI review disabled and uses browser-local document processing. The original AI verifier tests were ported, but the old cloud review endpoint, model routing, and AI prompt/request path were not reactivated. This preserves the current privacy boundary and avoids introducing a paid or metered dependency.

## Third-party reference material

The original repository included a selected MIT-licensed BidReader reference snapshot. QuoteCheck 2 does not need that vendored source to run: its deterministic ledger and comparison engine are already implemented and independently tested. Do not copy the entire reference package into QuoteCheck 2 merely to preserve it. If any BidReader source is intentionally reused in a future feature, include the upstream MIT license and attribution and review its aggregation behavior first; it must not replace the typed ledger because the reference implementation can sum subtotal rows with charges.

## Verification recorded for this migration pass

- Before migration: QuoteCheck 2 passed 71 tests and TypeScript typecheck.
- After migration: the full suite passed 130 tests across 13 files.
- TypeScript typecheck passed.
- ESLint passed with 0 errors and 11 Fast Refresh warnings (the existing warning class).
- Production build passed for the Cloudflare preset. Non-blocking bundle-size and dependency warnings remain.
- Browser report-rendering test passed and confirms the new Price Insights section renders.
- PDF export test passed and produced a non-empty report after the new breakdown was added.
- Exclusion-aware same-trade comparison and cross-trade comparison guard tests passed.
- Migration and canonical-name commits were pushed to the renamed QuoteCheck repository.
- GitHub CI passed after the pinned OCR asset source URL was updated to the archived QuoteCheck-legacy repository.
- The canonical Worker was deployed as `quotecheck`; the production URL returned HTTP 200 and the expected QuoteCheck page title.
- Manual visual review of the live report and downloadable PDF remains outstanding.

## Retirement checklist

- [x] Run typecheck and lint locally.
- [x] Run production build and the full 130-test suite.
- [x] Verify browser report rendering and PDF generation through automated tests.
- [x] Verify same-trade comparison distinguishes explicit exclusions from missing scope in engine tests.
- [x] Verify cross-trade quotes are not ranked in engine tests.
- [ ] Manually review the live report and downloadable PDF visually.
- [ ] Commit and push the verified changes to QuoteCheck 2 main.
- [x] Wait for GitHub CI to pass.
- [ ] Deploy QuoteCheck 2 and smoke-test the deployed build.
- [x] Preserve the original repository as archived QuoteCheck-legacy.
- [ ] Only then archive the original repository and remove the redundant local working copy.
