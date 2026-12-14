# QuoteCheck 2 — product readiness plan

## Product promise

QuoteCheck investigates what a contractor quote says, what it leaves unclear, and whether its arithmetic reconciles. It must not imply that a quote is fairly priced, a contractor is trustworthy, or the work is technically adequate unless that conclusion is supported by appropriately matched evidence and qualified review.

## Critical — market-price context

**Current state:** arithmetic and quantity/unit-price reconciliation exist. A verified local market benchmark source does not. The report must explicitly say that market-price reasonableness has not been assessed; it must never turn a clean subtotal into a claim that a price is fair.

**Implementation contract:** `src/lib/quotecheck-engine/market-pricing.ts` accepts only a traceable HTTPS source, at least five observations, data no older than 180 days, matching trade/category/unit/scope, and an exact five-digit ZIP match. It returns a relative position against a published range, not a fair/unfair verdict. No benchmark is bundled or fabricated.

**Still required before launch:** choose and license a lawful data source; document methodology and sample composition; collect project ZIP and item specifications with user consent; account for labor/material split, removal, access, roof pitch, equipment tier, permitting, taxes, season and warranty; disclose coverage gaps and source date. Do not scrape restricted datasets or present national averages as local quotes.

## Critical — report presentation

The refreshed report and PDF export exist. The next production pass must keep the original document, finding, page, quoted evidence, plain-English impact, and contractor question connected. Reports must distinguish confirmed arithmetic discrepancies, explicit exclusions, document silence, and externally benchmarked observations. PDF export must preserve section hierarchy and avoid orphaned finding cards or clipped tables.

## High — trade-specific scope

Roofing and HVAC already have dedicated checks; remodel has a starter set. Expand coverage with trade-reviewed checklists and fixtures for roof system layers/decking/flashing/ventilation, HVAC sizing/model/duct/commissioning, and kitchen/bathroom remodel allowances/waterproofing/finish trades/change orders. A missing mention is a question to clarify, not proof of omitted work. State and climate-sensitive requirements need jurisdiction-aware source citations and review dates.

## High — realistic test documents

The repository includes synthetic sample quotes and regression fixtures. Add permissioned, anonymized real-world examples only with documented consent, removal of names/addresses/phone numbers/emails/license numbers/signatures and unique identifiers, secure review, and a retention/deletion policy. Keep synthetic adversarial fixtures as well. Never commit raw homeowner documents or secrets.

## High — homeowner explanations

Each finding should answer: What did we see? Where is it? Why could it matter? What do we not know? What should I ask next? Use restrained language: "not stated" is not "excluded"; "possible duplicate" is not fraud; "above observed range" is not proof of overcharging.

## High — checkout and report delivery

**Current state:** free browser-local analysis and PDF download; no checkout, accounts, cloud report storage or delivery service. Do not add paid infrastructure or a payment provider without an explicit cost and product approval. Before charging, define SKU, price, taxes/refunds, payment confirmation/webhook verification, idempotency, receipt, report entitlement, failure recovery, and privacy/retention. Keep free local analysis usable if checkout is unavailable.

## Medium — contractor response

Design as an optional, separate response artifact. Contractor replies must be attributed, timestamped, append-only, and visible beside the original finding; they must never overwrite evidence or silently change a score. Requires secure sharing, access control, abuse controls, retention policy and a server-side persistence decision. Not part of the current browser-only release.

## Medium — languages

Introduce message catalogs and locale-aware number/date/currency formatting before translating the full interface. Translate findings and PDF output together; keep original source quotations unchanged and clearly label translated text. Validate construction terminology with native-speaking trade reviewers. Do not market a language as supported until upload, report, PDF and error states are covered.

## Release gates

1. Market context: source/methodology/licensing and coverage review; no benchmark means explicit "not assessed".
2. Report: browser and PDF visual regression; evidence links and pagination checks.
3. Trades: fixtures per trade, expert review, false-positive and false-negative review.
4. Real documents: consent and anonymization audit before any fixture enters Git.
5. Checkout: explicit approval, verified provider events, test-mode end-to-end and refund/failure tests.
6. Contractor response: threat model, immutable audit trail and privacy review.
7. Languages: full locale QA, including PDF rendering and untranslated-source evidence.

## Non-negotiable constraints

- Preserve browser-local PDF/OCR and the deterministic ledger.
- AI must not alter totals, source evidence or deterministic findings.
- No paid service, mandatory account, telemetry, or cloud document upload without explicit approval.
- Never claim production readiness based on a unit test alone.
