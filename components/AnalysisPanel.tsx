"use client";
import type { Analysis, Finding } from "@/lib/types";
import { fmt } from "@/lib/money";
import { AiPanel } from "./AiPanel";
import { FindingsSection } from "./Findings";
import { LedgerSection } from "./Ledger";
import { PriceInsights } from "./PriceInsights";
import { QuestionsSection, SuggestedQuestion } from "./Report";
import { flaggedExposure, headlineMetrics, itemsToReview } from "./metrics";
import { Meter } from "./ui";

export type PanelTab = "report" | "line-items" | "pricing" | "recommendations";

const TABS: { key: PanelTab; label: string }[] = [
  { key: "report", label: "Investigation Report" },
  { key: "line-items", label: "Line-Item Analysis" },
  { key: "pricing", label: "Price Insights" },
  { key: "recommendations", label: "Recommendations" },
];

export function AnalysisPanel({ a, tab, onTab, onEvidence, onCompare, onRetryAi }: {
  a: Analysis; tab: PanelTab; onTab: (t: PanelTab) => void;
  onEvidence: (f: Finding) => void; onCompare: () => void; onRetryAi: () => void;
}) {
  const review = itemsToReview(a);
  const total = a.ledger.printedTotalCents ?? a.ledger.calculatedTotalCents;
  const metrics = headlineMetrics(a);
  const critical = review.filter((f) => f.severity === "critical").length;
  const flagged = flaggedExposure(a);

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-card shadow-card">
      <div className="flex gap-1 overflow-x-auto border-b border-line bg-page/60 p-1.5" role="tablist" aria-label="Report sections">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => onTab(t.key)}
            className={`focus-ring shrink-0 rounded-lg px-3 py-2 text-[12px] font-medium transition ${tab === t.key ? "bg-brand text-white shadow-sm" : "text-ink-soft hover:bg-white hover:text-ink"}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="min-w-0 p-4 sm:p-5">
        <div hidden={tab !== "report"} className="space-y-4">
          {a.warnings.length > 0 && (
            <div className="rounded-lg border border-sand-line bg-sand px-3.5 py-2.5">
              {a.warnings.map((w) => <p key={w} className="text-[12px] leading-relaxed text-sand-ink">{w}</p>)}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0">
              <h2 className="truncate text-[16px] font-semibold tracking-tight text-ink">{a.meta.project ?? `${a.meta.tradeLabel} estimate`}</h2>
              <p className="mt-0.5 truncate text-[12px] text-ink-mute">
                {a.meta.vendor ?? a.fileName}{a.meta.quoteNumber ? ` · ${a.meta.quoteNumber}` : ""}{a.meta.date ? ` · ${a.meta.date}` : ""}
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="num text-[26px] font-semibold leading-none tracking-tight text-ink">{total ? fmt(total) : "—"}</span>
                <span className="label">quoted total</span>
              </div>
              <p className="mt-2 max-w-md text-[12px] leading-relaxed text-ink-soft">{a.score.verdict}</p>
            </div>
            {review.length > 0 ? (
              <div className="rounded-lg border border-sand-line bg-sand px-3.5 py-2.5 sm:w-[172px]">
                <div className="num text-[15px] font-semibold text-sand-ink">{review.length} item{review.length === 1 ? "" : "s"} to review</div>
                {flagged.cents > 0 ? (
                  <p className="num mt-1 text-[13px] font-semibold leading-tight text-risk">up to {fmt(flagged.cents)} flagged</p>
                ) : (
                  <p className="mt-1 text-[11px] leading-relaxed text-sand-ink/80">no priced exposure</p>
                )}
                <p className="mt-1 text-[11px] leading-relaxed text-sand-ink/80">{critical ? `${critical} critical, start there` : "worth a question before signing"}</p>
              </div>
            ) : (
              <div className="rounded-lg border border-ok-line bg-ok-soft px-3.5 py-2.5 sm:w-[152px]">
                <div className="text-[15px] font-semibold text-ok">Nothing to review</div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">no flagged items</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-3.5 sm:grid-cols-4">
            {metrics.map((m) => (
              <div key={m.label} className="min-w-0">
                <div className="label truncate">{m.label}</div>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="num text-[14px] font-semibold text-ink">{m.value}</span>
                </div>
                <div className="mt-1.5"><Meter value={m.meter ?? 0} tone={m.tone} /></div>
                {m.sub && <div className="mt-1 truncate text-[10px] text-ink-mute">{m.sub}</div>}
              </div>
            ))}
          </div>

          <div aria-label={`Trust score ${a.score.value} out of 100, grade ${a.score.grade}`} className="sr-only">
            Trust score {a.score.value} out of 100, grade {a.score.grade}
          </div>

          <AiPanel a={a} onRun={onRetryAi} onRetry={onRetryAi} />
          <FindingsSection a={a} onEvidence={onEvidence} limit={3} />
          <SuggestedQuestion a={a} />

          <div className="no-print flex flex-wrap gap-2 border-t border-line pt-3.5">
            <button type="button" onClick={() => window.print()} className="focus-ring btn-primary !py-2 !text-[12px]">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M6 7V3h8v4M6 14H4V8h12v6h-2M6 11h8v6H6z" /></svg>
              Download PDF report
            </button>
            <button type="button" onClick={onCompare} className="focus-ring btn-quiet !py-2 !text-[12px]">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 5h5v10H4zM11 5h5v10h-5z" /></svg>
              Compare another quote
            </button>
            <button type="button" onClick={() => onTab("recommendations")} className="focus-ring btn-quiet !py-2 !text-[12px]">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M10 3a7 7 0 00-4 12.7V17h8v-1.3A7 7 0 0010 3zM8 17h4" /></svg>
              Ask a question
            </button>
          </div>
        </div>

        <div hidden={tab !== "line-items"}>
          <LedgerSection a={a} />
        </div>
        <div hidden={tab !== "pricing"}>
          <PriceInsights a={a} />
        </div>
        <div hidden={tab !== "recommendations"} className="space-y-4">
          <SuggestedQuestion a={a} />
          <QuestionsSection a={a} />
        </div>
      </div>
    </div>
  );
}
