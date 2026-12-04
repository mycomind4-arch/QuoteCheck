# Deploying QuoteCheck to Cloudflare

Uses `@opennextjs/cloudflare` (Next.js on Workers) with a Workers AI binding.

## Requirements
- **Node 22.12 or newer.** Current Wrangler refuses to run on Node 20.
- A Cloudflare account. Workers AI works on the free plan (daily neuron allowance); the default models
  were chosen so they do not require a paid plan.

## Deploy
```bash
npm install
npx wrangler login            # or set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID
npm run deploy                # builds with OpenNext, then wrangler deploy
```

The `AI` binding is declared in `wrangler.jsonc`; no API key is needed in code.

## Protect the AI endpoint (required before public launch)
`/api/review` invokes Workers AI. The in-app limiter is only a best-effort speed bump: Workers
isolates do not share memory. The endpoint now also enforces a 400 KB streaming request-body cap,
validates JSON/content type, and rejects cross-origin browser requests.

In the Cloudflare dashboard, create a WAF rate-limiting rule for `URI Path equals /api/review`.
Start conservatively (for example, 5 requests per minute per IP, action Block) and tune after
observing legitimate usage. Also configure an account-level AI usage alert / budget control if
available for your account. The repository does not implement a global daily spend ceiling; a
per-isolate counter cannot provide one. For a hard global quota, add a shared Durable Object or
centralized storage counter before promoting AI review broadly.

## OCR assets
Tesseract worker, all four core variants, WASM files, and English trained data are self-hosted
under `public/tesseract` and `public/tessdata`. Keep these assets together when deploying; the
browser should not need a third-party OCR CDN.

## Notes
- Quotes are not stored or logged. Errors log only model ids and messages, never document text.
- If a model is deprecated, the next one in `MODELS` (`lib/ai-prompt.ts`) is used automatically. Update that
  list from `GET /accounts/{id}/ai/models/search?task=Text Generation`, which reflects what is actually live.
- AI bindings always hit the real network, including under `wrangler dev`, and incur usage.
