import { getCloudflareContext } from "@opennextjs/cloudflare";
import { aiReview, type AiBinding } from "@/lib/ai-review";
import { analyzePages } from "@/lib/analyze";
import { MAX_DOC_CHARS, MAX_PAGES } from "@/lib/ai-prompt";
import { allow } from "@/lib/rate-limit";
import type { PageText } from "@/lib/types";

export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** Validate untrusted client input into PageText[]; never trust shapes or sizes. */
function parsePages(body: unknown): PageText[] | null {
  const pages = (body as { pages?: unknown } | null)?.pages;
  if (!Array.isArray(pages) || pages.length === 0 || pages.length > MAX_PAGES) return null;
  let chars = 0;
  const out: PageText[] = [];
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i] as { lines?: unknown; ocr?: unknown };
    if (!p || !Array.isArray(p.lines) || p.lines.length > 2000) return null;
    const lines: string[] = [];
    for (const l of p.lines) {
      if (typeof l !== "string") return null;
      const t = l.slice(0, 400);
      chars += t.length;
      lines.push(t);
    }
    if (chars > MAX_DOC_CHARS) return null;
    out.push({ page: i + 1, lines, ocr: p.ocr === true });
  }
  return out;
}

export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = allow(ip);
  if (!rl.ok) return json({ error: "rate_limited", message: "Too many reviews. Please wait a moment." }, 429, { "Retry-After": String(rl.retryAfter) });

  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return json({ error: "bad_request" }, 415);
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > 400_000) return json({ error: "too_large", message: "Document is too large for AI review." }, 413);

  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  const pages = parsePages(body);
  if (!pages) return json({ error: "invalid_document", message: "Document text is missing or too large for AI review." }, 400);

  let ai: AiBinding | undefined;
  try { ai = (getCloudflareContext().env as { AI?: AiBinding }).AI; } catch { /* not running on Workers */ }
  if (!ai) return json({ error: "ai_unavailable", message: "AI review is not available in this environment." }, 503);

  // Re-run the deterministic analysis server-side: the client never gets to dictate ledger/score context.
  const analysis = analyzePages("document", pages);
  try {
    const r = await aiReview(ai, analysis);
    return json({ ok: true, summary: r.summary, findings: r.findings, questions: r.questions, rejected: r.rejected, model: r.model, fallback: r.fallback });
  } catch (e) {
    console.error("review failed", (e as Error)?.message); // never log document content
    return json({ error: "ai_unavailable", message: "AI review is temporarily unavailable. Your deterministic results are unaffected." }, 503);
  }
}
