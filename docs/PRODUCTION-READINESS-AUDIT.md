# QuoteCheck 1.0 — Production Readiness Audit

**Audit date:** 2026-12-14
**Repository:** `mycomind4-arch/QuoteCheck`
**Local workspace:** `/Users/macdizzle/Projects/MyCoMind Apps/quotecheck`
**Branch:** `main`
**Audit type:** Read-only code/configuration review plus local verification. No production configuration, secrets, accounts, billing, or deployed code changed.

## Executive decision

QuoteCheck is a strong local-first quote-analysis foundation, but it is **not yet a production-ready commercial account product**. Do not begin the broader QuoteCheck ecosystem yet.

The current release can analyze pasted text and local PDFs, reconcile amounts, identify document/scope questions, compare up to four quotes, show evidence, and export a PDF. It does not currently have customer identity, server-side persistence, payment processing, saved report history, account authorization, or a complete production security/operations layer.

**Recommended sequence:** stabilize and validate the analysis/report promise; design and implement identity plus private saved reports; harden the Worker and operational controls; add checkout only after the paid offer is defined; run a controlled beta; then public launch.

The existing browser-local workflow should remain available without an account. Do not upload original PDFs by default.

## Current verified state

### Repository and preservation

- Working branch is `main`, aligned with `origin/main` at commit `627b3d0` during this audit.
- The landing-page work is locally modified in `src/routes/index.tsx`, `src/styles.css`, and `e2e/report-responsive.spec.ts`.
- Untracked `.codex/` and `.mycomind/` directories exist and are user workspaces. Preserve them; do not stage, remove, or rewrite them.
- The local Vite preview process (PID 43816, port 8080) was already running and was left untouched.
- No commit, push, deployment, dependency installation, account creation, or paid service provisioning was performed.

### Product architecture

- TanStack Start / React application deployed as a Cloudflare Worker.
- PDF extraction, OCR, analysis, comparison, original-document viewing, and report PDF generation are browser-local.
- The deterministic analysis engine includes amount classification, integer-cent ledger reconciliation, trade detection, scope findings, scoring, comparison, and guarded market-pricing interfaces.
- `/api/review` is intentionally disabled and returns HTTP 503 with `ai_disabled`.
- The Worker configuration contains an Assets binding only. No D1, R2, KV, Durable Object, queue, authentication, or payment binding is configured.
- No auth, database, or payment SDK is present in the declared application dependencies.
- The README and deployment documentation accurately describe the current local-first / no-account release.

### Customer and data capabilities absent

- Registration, login, email verification, password reset, session management and logout.
- Server-side authorization and account ownership.
- Persistent users, projects, reports, report history or cross-device sync.
- Cloud document storage and user-controlled document retention.
- Checkout, payment webhooks, entitlements, receipts, refunds and billing support.
- Customer account deletion/export workflows.

### Production security and operations

- TanStack Start CSRF middleware is installed for server functions.
- The current production response returned HTTP 200 for the homepage and HTTP 503 for `/api/review`, as expected.
- The observed production homepage response did not include application-level security headers such as Content-Security-Policy, X-Content-Type-Options, Referrer-Policy or Permissions-Policy. The generated static `_headers` file currently only sets long-lived caching for `/assets/*`.
- A client/isolate-local rate limiter exists in the codebase, but its own comment correctly says it is not authoritative across Cloudflare locations/isolates. The referenced Cloudflare WAF rule was not verified as configured.
- GitHub Actions currently runs unit/application tests, production dependency audit, typecheck, lint and build. It does not run Playwright E2E tests.
- No error-monitoring service, backup/recovery workflow, database migration system or operational runbook is configured for customer data because no customer database exists yet.

## Verification performed

| Check                           | Result                                                                                                                                                                                                                                                         |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit/application tests          | 130 passed across 13 files                                                                                                                                                                                                                                     |
| TypeScript                      | Passed                                                                                                                                                                                                                                                         |
| ESLint                          | 0 errors; 11 existing Fast Refresh warnings                                                                                                                                                                                                                    |
| Production dependency audit     | 0 vulnerabilities                                                                                                                                                                                                                                              |
| Cloudflare production build     | Passed                                                                                                                                                                                                                                                         |
| Production homepage smoke check | HTTP 200                                                                                                                                                                                                                                                       |
| Disabled AI endpoint            | HTTP 503, expected                                                                                                                                                                                                                                             |
| Full Playwright suite           | 7 passed; one Pixel 7 sample-dialog test exceeded the default 30s test timeout (36.9s). The same test passed alone with a 60s timeout (27.9s). Treat as a test-runtime/parallel-load issue; tune the test timeout or optimize the test before adding it to CI. |

Build warnings remain: large client chunks (including the report PDF bundle), the Vite tsconfig-paths deprecation notice, and a fontkit browser-export warning. These are not current build blockers but require investigation and regression checks before a commercial release.

## Product-trust blockers

### 1. The score must describe what it actually measures

The current score is a weighted penalty over detected findings and ledger state. It is not a measurement of contractor honesty, contractor reliability, technical workmanship, or whether a price is fair.

Before launch:

- Rename or explicitly define the score as a **quote/document clarity and completeness assessment**, not a contractor trust rating.
- Rewrite verdicts so a missing mention becomes a request for written clarification, not a conclusion that the contractor is unsafe or the customer must reject the bid.
- Separate confirmed arithmetic errors, explicit exclusions, missing documentation, assumptions, and externally benchmarked price observations.
- Validate severity weights and grade thresholds with qualified reviewers and representative quotes.
- Track false positives and false negatives, not only the number of findings.

### 2. Scope checks need independent validation

The engine's trade checklists are a useful starting point, but a keyword match against the whole document is not equivalent to confirming that a scope item is included, correctly specified, or priced. A mention may be vague, conditional, excluded, or unrelated to the priced work.

Before launch:

- Review each trade checklist with knowledgeable reviewers.
- Build positive, negative, exclusion, synonym, and ambiguous-language fixtures per trade.
- Preserve the distinction between "not stated", "explicitly excluded", and "confirmed included".
- Ensure jurisdiction- and project-dependent items are not presented as universal requirements.
- Avoid accusatory language such as fraud or overcharging without evidence.

### 3. Market-price intelligence is not live

The guarded market-pricing module validates a supplied benchmark, but it does not retrieve or provide a real benchmark dataset. The current product must not imply that it has determined whether a quote is competitively or fairly priced.

Before launch, either:

- License/establish a lawful, traceable, sufficiently representative source and document its methodology, freshness, geographic coverage and limitations; or
- State clearly in the interface and report that market-price reasonableness has **not been assessed**.

Do not use invented sample data or unsupported national averages as local price evidence.

### 4. Synthetic tests are not proof of field accuracy

The ten generated quote fixtures are valuable regression coverage, but they are not an independently labeled real-world benchmark. In the recorded run, their scores clustered between 44 and 64, which is a reason to review score calibration and fixture representativeness—not evidence that real quotes generally deserve low grades.

Before launch, assemble a consented, anonymized and independently reviewed evaluation set spanning trades, regions, document quality, quote styles and complexity.

## Prioritized release plan

### Gate 0 — Freeze and protect the existing foundation

- Keep current local landing-page changes intact until the user reviews/approves them.
- Preserve `.codex/` and `.mycomind/`.
- Keep the browser-local PDF/OCR workflow and deterministic ledger.
- No production deploy or paid resource creation without explicit approval.
- Record baseline tests and production configuration before each implementation phase.

**Exit:** a cleanly documented baseline and no accidental loss of local work.

### Gate 1 — Product correctness and report trust (P0)

- Audit score semantics, score weighting, and verdict language.
- Validate trade detection and every trade's scope checklist.
- Add adversarial tests for ambiguous wording, exclusions, negative statements, cross-page evidence, OCR errors and duplicate amounts.
- Ensure every important finding has evidence, page/source, impact, uncertainty and a useful question.
- Verify the downloadable PDF visually and against the browser report.
- Establish a measured evaluation set and acceptance thresholds.
- Make the lack of market-price assessment explicit unless a licensed source is selected.

**Exit:** reviewers can reproduce and justify the important findings; no critical known false-positive pattern; report language does not overstate what the system knows.

### Gate 2 — Authentication and customer data (P0)

Target customer experience:

- Guest users can still run a useful local analysis without registration.
- Account creation is offered when the customer chooses to save or sync a report.
- Email verification, login, logout, secure session rotation, password reset and account deletion.
- Private report history and project organization across devices.
- Server-side authorization on every read/write; never trust a client-supplied user ID.
- Account export and deletion behavior documented and tested.

Data design:

- Persist structured analysis/report records and versioned evidence references.
- Keep original PDFs on the device by default.
- If document cloud storage is later offered, make it opt-in, private, time-bounded/configurable and deletable.
- Define retention, backups, restore, deletion propagation, data export and incident response before storing customer records.
- Add database migrations and per-account access tests.

Architecture decision still required:

- Compare a Cloudflare-native D1 + session/auth library approach with a managed identity provider.
- Evaluate security maturity, Cloudflare compatibility, email delivery, account recovery, data portability, operational burden and actual monthly cost.
- Do not select a provider or create paid resources until the options and cost are shown and approved.

**Exit:** account isolation tests prove one customer cannot read, modify, export or delete another customer's records; account lifecycle works end to end.

### Gate 3 — Application and Worker hardening (P0)

- Add and verify appropriate security response headers: CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and frame protection; test the actual deployed headers.
- Review CSP against PDF.js, Tesseract, fonts, blob workers, downloads and the deployed asset strategy; avoid a policy that silently breaks document workflows.
- Configure authoritative Cloudflare rate limits for public/server endpoints; test abuse and retry behavior.
- Validate request sizes, input schemas, upload types, origin/CSRF behavior and error responses.
- Keep secrets out of source, client bundles, logs and error messages; document secret rotation.
- Add dependency update and vulnerability review cadence.
- Add security tests for authorization, session fixation, CSRF, IDOR, XSS, malicious filenames and oversized/malformed files.
- Review third-party libraries and licenses.

**Exit:** security review has no unresolved critical/high findings; deployed headers and rate limits are verified, not merely assumed.

### Gate 4 — Commercial readiness (P1, before charging)

- Define the actual SKU(s), one-time vs subscription model, price, free boundary and refund policy.
- Select a payment provider only after fee, tax, payout and recurring cost review.
- Verify payment events server-side using signatures; implement idempotency, entitlement checks, failed-payment handling, receipts and refunds.
- Keep the free local analysis usable if checkout or account services fail.
- Publish accurate pricing, terms, privacy, support and contact information.
- Do not sell a "market price check" until a defensible price source exists.

**Exit:** test-mode purchases, renewals/cancellations if applicable, duplicate webhook delivery, failures, refunds and entitlement revocation all pass end-to-end.

### Gate 5 — Production operations and beta (P1)

- Add privacy-conscious error monitoring and structured server logs.
- Define uptime/incident ownership and a customer support response process.
- Back up customer data and demonstrate a restore.
- Test rollback and database migration recovery.
- Measure performance and memory on representative phones and desktops.
- Add browser/device E2E tests to CI.
- Run a small, consent-based beta and review actual user outcomes before broad marketing.

**Exit:** beta users can complete the core journey; serious defects are resolved; support, rollback and recovery have been rehearsed.

### Gate 6 — Public launch

- Deploy only from the reviewed main branch after CI passes.
- Verify the deployed build, headers, account lifecycle, data isolation, checkout (if enabled), report PDF and mobile workflow.
- Publish onboarding, pricing, support, privacy and terms.
- Monitor error rate, conversion, activation, report completion, refund rate and support burden.
- Set a 30-day review before approving major expansion.

## Explicitly deferred until after QuoteCheck 1.0

- Full project lifecycle and contractor collaboration platform.
- Contractor marketplace/referral network.
- National contractor intelligence database.
- Advanced change-order and invoice lifecycle automation.
- Predictive project intelligence.
- Broad commercial construction workflows.
- Large-scale regional price dataset expansion beyond the first validated market.

## Next implementation order

1. Finish Gate 1 product correctness/report trust review.
2. Choose and approve the lowest-cost secure identity/data architecture.
3. Implement accounts and private saved structured reports while preserving guest mode.
4. Harden the Worker, headers, rate limits and CI.
5. Decide whether a paid SKU is ready; then implement checkout.
6. Beta, fix, and release.

**Release rule:** QuoteCheck 1.0 is not "finished" until the customer-facing claims are evidence-backed, accounts and data are secure, operational recovery is demonstrated, and the real production deployment passes the same critical tests as the local build.

## 2026-12-14 — first score-calibration pass

The original severity-only model penalized every missing trade checklist item almost as heavily as a documented contractual risk. In the ten synthetic fixtures, that put even the clean, arithmetically reconciled HVAC quote at 54/D, while an 80% signing-payment quote scored 58/D. This did not communicate risk proportionately.

Changes made locally for review:

- Renamed the metric from **trust score** to **quote clarity score**. It measures the document and detected issues; it is not a contractor trustworthiness, workmanship, honesty, or price-fairness rating.
- Split scoring into documented risk findings and unstated scope items. Scope gaps now have smaller weights and a separate cap; the report explicitly says “not mentioned” is uncertainty, not proof of exclusion.
- Adjusted grade bands to A 90+, B 82–89, C 68–81, D 52–67, F below 52.
- Classified arithmetic mismatches using both dollar size and percentage of the quote instead of a flat dollar-only threshold. A $200 mismatch on a $3,755 quote is now high, not critical.
- Removed broad claims that most states share one deposit cap; deposit guidance now says rules vary by jurisdiction and project type.
- Updated report and PDF score labels and the AI-review prompt so the model does not describe the metric as contractor trust or claim arithmetic was fully verified.

Re-running the ten fictional fixtures produced scores from 68 to 88. The clean HVAC quote moved to 87/B; the 80%-up-front electrical quote moved to 70/C; the $200 plumbing mismatch moved to 79/C. This is a better separation, but remains a heuristic calibration exercise—not a validated model. Do not market scores as probabilities or contractor ratings.

Remaining Gate 1 work: add independently reviewed real-world fixtures; measure false-positive and false-negative rates; review state-specific legal language; and test extraction errors/OCR confidence against the original PDFs.

## 2026-12-14 — four-state scope assessment pass

Implemented locally for review:

- Added a per-trade scope assessment model with four explicit states: **not stated**, **explicitly excluded**, **mentioned but inclusion unconfirmed**, and **confirmed included**.
- Scope checks now retain the matching source excerpt and page for mentioned/excluded/included states. Contradictory inclusion and exclusion wording is downgraded to **mentioned but inclusion unconfirmed**, rather than silently choosing one side.
- The live report now shows a dedicated scope coverage panel with status counts, excerpts, clarification questions, and links back to the source PDF. The downloadable report PDF includes the same classification.
- Multi-quote comparison now uses the same four-state classifications instead of treating every non-flagged topic as addressed.
- Added regression coverage for all four states, explicit inclusion/exclusion comparison, and contradictory wording.

Important limitation: this is still deterministic text matching against extracted document lines, not a semantic or legal determination. A match may refer to a different part of the project, and OCR or missing attachments can change the result. The UI therefore labels the states as document evidence and asks users to verify the source passage. The rules need broader trade-specific aliases and independently reviewed real-world quote fixtures before accuracy claims or broad marketing.

## 2026-12-15 — production hardening pass

Implemented and locally verified:

- Added Worker-wide response headers: HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, and legacy cross-domain policy restrictions. Error-rendering responses receive the same headers.
- Corrected the visible report and homepage sample metric label from Trust Score to Quote Clarity Score. The score is a document-review signal, not a contractor rating.
- Made the disabled /api/review route explicit: POST returns 503 ai_disabled; GET returns JSON 405 method_not_allowed; OPTIONS is handled by TanStack's preflight layer with 204.
- Added unit coverage for response-header preservation and security-header defaults.
- Added browser E2E assertions for response headers and API method behavior.
- Enabled Workers Logs and Traces with conservative sampling (10% logs, 1% traces). No new paid services or bindings were provisioned.
- Added Playwright Chromium installation and browser E2E execution to GitHub Actions; corrected Playwright config so CI uses its managed browser while local runs may opt into CHROME_PATH.
- Increased the Vitest per-test timeout to 15 seconds after two PDF/report rendering tests exceeded the old 5-second ceiling under parallel load. This changes only the test harness timeout, not product runtime behavior.
- Applied formatting-only cleanup to two existing files so the repository-wide lint command passes.

Verification on this pass:

- Unit/application suite: 149 passed.
- TypeScript: passed.
- ESLint: 0 errors; 11 existing Fast Refresh warnings.
- Production dependency audit: 0 vulnerabilities.
- Playwright: 10 passed across desktop Chromium and Pixel 7 emulation, including pasted-text analysis, report layout, PDF upload/viewer/evidence search, mobile navigation, security headers, and disabled API behavior.

Remaining production gates (not represented as complete by this pass):

- A strict Content-Security-Policy has not been enforced yet. It needs a report-only compatibility review against PDF.js, local Tesseract/WASM workers, blob URLs, generated PDF downloads, and the external font stylesheet before enforcement.
- Cloudflare WAF rate limiting is not configured or verified. The only AI endpoint is deliberately disabled; do not treat the in-isolate limiter as authoritative if a server-side endpoint is introduced.
- There is still no account system, server-side report persistence, payment processing, customer-data backup/restore, or support/incident process. These remain explicit product decisions and launch gates.
- Scope matching and scoring remain heuristic and require independently reviewed real-world fixtures before accuracy claims.
