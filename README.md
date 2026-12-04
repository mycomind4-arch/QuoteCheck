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

## Layout

```
app/            Next.js app router (page, layout, /api/review)
components/     Gauge, Findings, Compare, Report, AiPanel, Uploader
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
