# QuoteCheck

**Know what a contractor quote really says before you sign.**

Drop in a contractor quote (PDF, scan, or pasted text). QuoteCheck reconciles the math, surfaces what was
left out, flags red flags, and writes the questions to ask. Your document is analyzed in your browser;
AI review is off by default. If you opt in, extracted quote text is sent to Cloudflare Workers AI; the original PDF is not sent. QuoteCheck does not intentionally save quote contents to an account or database.

## What it does

| Check | How |
|---|---|
| **Math reconciliation** | Every dollar amount is typed (charge, subtotal, tax, total, deposit, payment) *before* anything is summed. Subtotals are checkpoints, never added, so a quote's own subtotal rows can't double the total. Integer cents throughout. |
| **Exclusions & carve-outs** | Rule engine with verbatim quote and page citation for each finding. |
| **Scope gaps** | Trade-aware (roofing, HVAC, plumbing, electrical, painting, flooring, remodel, windows, landscaping). A gap is raised only when the document is silent on a topic. |
| **Red flags** | Cash-only, pressure to sign, big up-front payments, non-refundable deposits, open-ended pricing, and more. |
| **Compare bids** | Side-by-side, including detection of a "cheapest" bid that is cheap because scope was left out. |
| **Optional AI second opinion** | Off by default. With your permission, extracted quote text is sent to Cloudflare Workers AI for additional observations. |
| **Scans** | Tesseract.js OCR in the browser for image-only pages. |

## How the AI is kept honest

The model is never allowed to be a source of financial truth.

1. **AI never touches the math or the grade.** Totals and the trust score come only from the deterministic engine.
2. **Every AI finding must quote the document.** The quote is checked against the text (case, punctuation and line-break tolerant). Anything that can't be found word-for-word is discarded and counted.
3. **Summaries with unaccounted-for dollar figures are dropped.**
4. **The document is treated as untrusted data.** A quote that says "ignore previous instructions" is reported as a red flag, not obeyed.
5. **AI findings are labeled "AI-assisted"** and the app is fully functional if AI is unavailable.

Models (measured against Cloudflare's live API, in `lib/ai-prompt.ts`): `gpt-oss-120b` primary (fastest, cheapest),
`qwen3.8-27b` fallback, `gemma-4-26b-a4b-it` third. Cloudflare's catalog changes quickly (Kimi K2.6 was deprecated
while still listed in the docs), so ids live in one place and failures fall through to the next model.

## Development

```bash
npm install
npm test            # 113 tests: engine, money parsing, messy real-world cases, AI verification
npm run typecheck
npm run dev         # UI on :3000 (AI review needs the Workers runtime, see below)
```

Run in the real Workers runtime (needs **Node 22.12+** and a Cloudflare login; AI bindings call the
live network and bill usage even in local dev):

```bash
npm run preview
```

## Deploy to Cloudflare

See [docs/DEPLOY.md](docs/DEPLOY.md).

## Interface

The app is a dashboard shell around one analysis workspace:

| Surface | What it holds |
|---|---|
| **Top bar** | Wordmark and tagline, primary tabs (Analyze, Compare, My Reports), Pro slot, account/privacy entry. |
| **Sidebar** | Workspace nav, an expandable Industries list (the trade checks run automatically; the list only sets focus), Help & Resources, and the local-first note. Collapses into a drawer under `lg`. |
| **Analyze Quote** | Two columns: the document pane (page-by-page text as read from the PDF, zoom, page thumbnails, evidence highlighting) and the report panel. |
| **Report panel** | Four tabs: Investigation Report (summary, four headline metrics, findings with confidence and *View evidence*, suggested question, actions), Line-Item Analysis (the ledger), Price Insights (where the money goes, reconciliation), Recommendations (the question list). |
| **Compare Quotes** | Verdict banner, per-bid cards, and a difference table; each quote can be reopened in the workspace. |
| **My Reports / Dashboard** | Session-only lists of the quotes analyzed in this tab. Nothing is persisted, by design. |

Design tokens live in `tailwind.config.ts` (deep-navy chrome, cool paper background, teal for action and
confidence, sand for anything that needs a human to look at it) with shared primitives in
`components/ui.tsx`. `components/metrics.ts` maps engine output onto the four headline readings; it never
changes a total, a finding, or the trust score.

## Layout

```
app/            Next.js app router (page, layout, /privacy, /api/review)
components/     AppShell, DocumentViewer, AnalysisPanel, Findings, Ledger, PriceInsights, Compare, Report, AiPanel, Uploader, ui, metrics
lib/            money, classify, ledger, findings, trades, score, compare, extract (PDF/OCR), ai-*
tests/          vitest suites + puppeteer e2e/layout drivers
reference/      vendored BidReader (MIT) used as a reference for extraction and exclusion ideas
src/            original Python ledger reference implementation
```

## Credits

Extraction and exclusion ideas from [BidReader](https://github.com/anmolsam/bidreader) (MIT, vendored under
`reference/bidreader`). Homeowner comparison workflow inspired by QuoteCheck Home. Scope and risk framing
inspired by Bidwright. BidReader's reconciliation sums line items without separating subtotals, so it is
used for ideas only and QuoteCheck's ledger replaces that logic.
