"use client";
import type { Analysis } from "@/lib/types";

const SPARK = (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden><path d="M10 1.5l1.9 5.3 5.3 1.9-5.3 1.9L10 16l-1.9-5.4L2.8 8.7l5.3-1.9z" fill="currentColor" /></svg>
);

export function AiPanel({ a, onRun, onRetry }: { a: Analysis; onRun?: () => void; onRetry?: () => void }) {
  const ai = a.ai;
  if (!ai || ai.status === "idle") return (
    <aside className="sheet border-l-4 border-l-navy" aria-labelledby="ai-review-title">
      <div className="flex items-start gap-4 p-5 sm:p-6">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-paper">{SPARK}</span>
        <div className="min-w-0 flex-1">
          <p id="ai-review-title" className="eyebrow mb-1">Optional AI second opinion</p>
          <p className="font-display text-xl italic text-ink">Want another set of eyes?</p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">Your quote was analyzed locally. If you choose AI review, the extracted text from this quote (not the original PDF) will be sent to Cloudflare Workers AI for additional observations. Do not continue if you do not want quote text sent to that service. AI never changes the arithmetic or score.</p>
          <button onClick={onRun} className="focus-ring mt-4 rounded-sm border border-ink bg-ink px-4 py-2 text-sm font-medium text-paper transition hover:bg-ink-soft">Run optional AI review</button>
        </div>
      </div>
    </aside>
  );
  return (
    <aside aria-live="polite" className="sheet relative overflow-hidden border-l-4 border-l-navy">
      <div className="flex items-start gap-4 p-5 sm:p-6">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-paper">{SPARK}</span>
        <div className="min-w-0 flex-1">
          <div className="eyebrow mb-1 flex flex-wrap items-center gap-x-3">
            <span>AI second opinion</span>
            {ai.status === "done" && <span className="normal-case tracking-normal text-ink-mute">Cloudflare Workers AI{ai.fallback ? " (backup model)" : ""}</span>}
          </div>
          {ai.status === "loading" && (
            <div className="space-y-2.5 pt-1" role="status" aria-label="AI is reading your quote">
              <p className="font-display text-xl italic text-ink-soft">Reading the fine print…</p>
              {[92, 78, 60].map((w) => <div key={w} className="h-2.5 animate-pulse rounded-sm bg-paper-deep" style={{ width: `${w}%` }} />)}
            </div>
          )}
          {ai.status === "unavailable" && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[15px] text-ink-soft">{ai.message}</p>
              {(onRetry || onRun) && <button onClick={onRetry || onRun} className="focus-ring rounded-sm border border-ink px-3.5 py-1.5 text-sm font-medium transition hover:bg-ink hover:text-paper">Try again</button>}
            </div>
          )}
          {ai.status === "done" && (
            <>
              {ai.summary
                ? <p className="font-display text-[22px] leading-snug text-ink">{ai.summary}</p>
                : <p className="text-[15px] text-ink-soft">The AI reviewer found nothing further to add to the analysis below.</p>}
              <p className="mt-3 max-w-2xl text-xs leading-relaxed text-ink-mute">
                AI findings are labeled and every one quotes your document; any quote that could not be found word-for-word was discarded{ai.rejected ? ` (${ai.rejected} discarded this time)` : ""}. The AI never changes the math or the trust score.
              </p>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
