"use client";
import type { Analysis } from "@/lib/types";

const SPARK = (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden><path d="M10 1.5l1.9 5.3 5.3 1.9-5.3 1.9L10 16l-1.9-5.4L2.8 8.7l5.3-1.9z" fill="currentColor" /></svg>
);

/** Optional AI second opinion. Off by default; the deterministic engine never depends on it. */
export function AiPanel({ a, onRun, onRetry }: { a: Analysis; onRun?: () => void; onRetry?: () => void }) {
  const ai = a.ai;

  if (!ai || ai.status === "idle") return (
    <aside aria-labelledby="ai-review-title" className="rounded-xl border border-brand-line bg-brand-soft/50 px-4 py-3.5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-white">{SPARK}</span>
        <div className="min-w-0 flex-1">
          <p id="ai-review-title" className="label mb-1 text-brand-deep">Optional AI second opinion</p>
          <p className="text-[13px] leading-relaxed text-ink">
            Want another set of eyes? This sends the extracted quote text to Cloudflare Workers AI. Nothing is stored, and the totals and score never come from the AI.
          </p>
          <button type="button" onClick={onRun} className="focus-ring mt-2.5 rounded-lg border border-brand bg-card px-3 py-1.5 text-[12px] font-medium text-brand-deep transition hover:bg-white">
            Continue to AI review
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <aside aria-live="polite" className="rounded-xl border border-brand-line bg-card px-4 py-3.5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-shell text-white">{SPARK}</span>
        <div className="min-w-0 flex-1">
          <div className="label mb-1 flex flex-wrap items-center gap-x-2 text-ink-mute">
            <span>AI second opinion</span>
            {ai.status === "done" && <span className="normal-case tracking-normal text-ink-mute">Cloudflare Workers AI{ai.fallback ? " (backup model)" : ""}</span>}
          </div>
          {ai.status === "loading" && (
            <div className="space-y-2 pt-1" role="status" aria-label="AI is reading your quote">
              <p className="text-[13px] text-ink-soft">Reading the fine print…</p>
              {[92, 78, 60].map((w) => <div key={w} className="h-2 animate-pulse rounded-full bg-page-deep" style={{ width: `${w}%` }} />)}
            </div>
          )}
          {ai.status === "unavailable" && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] text-ink-soft">{ai.message}</p>
              {(onRetry || onRun) && <button type="button" onClick={onRetry || onRun} className="focus-ring rounded-lg border border-line px-3 py-1.5 text-[12px] font-medium text-ink transition hover:border-line-strong">Try again</button>}
            </div>
          )}
          {ai.status === "done" && (
            <>
              {ai.summary
                ? <p className="font-display text-[14px] leading-relaxed text-ink">{ai.summary}</p>
                : <p className="text-[13px] text-ink-soft">The AI reviewer found nothing further to add to the analysis below.</p>}
              <p className="mt-2 text-[11px] leading-relaxed text-ink-mute">
                AI findings are labeled and every one quotes your document; any quote that could not be found word-for-word was discarded{ai.rejected ? ` (${ai.rejected} discarded this time)` : ""}. The AI never changes the math or the trust score.
              </p>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
