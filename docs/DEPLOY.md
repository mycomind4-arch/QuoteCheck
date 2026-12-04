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

## Protect the AI endpoint (do this before sharing the URL)
`/api/review` spends money. The in-app limiter is only a speed bump (Workers isolates don't share state).
Add a real limit in the dashboard: **Security > WAF > Rate limiting rules**, matching
`URI Path equals /api/review`, e.g. 10 requests per minute per IP, action Block.

## Notes
- Quotes are not stored or logged. Errors log only model ids and messages, never document text.
- If a model is deprecated, the next one in `MODELS` (`lib/ai-prompt.ts`) is used automatically. Update that
  list from `GET /accounts/{id}/ai/models/search?task=Text Generation`, which reflects what is actually live.
- AI bindings always hit the real network, including under `wrangler dev`, and incur usage.
