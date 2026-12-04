"use client";
import { useMemo, useState } from "react";
import { fmt } from "@/lib/money";
import type { Analysis, Finding, FindingKind } from "@/lib/types";
import { SEV } from "./ui";

const KIND: Record<FindingKind, string> = {
  math: "Math", exclusion: "Left out", scope_gap: "Not mentioned", red_flag: "Red flag",
  allowance: "Allowance", payment_term: "Payment", assumption: "Assumption",
};
const FILTERS: { key: "all" | FindingKind; label: string }[] = [
  { key: "all", label: "All" }, { key: "red_flag", label: "Red flags" }, { key: "math", label: "Math" },
  { key: "exclusion", label: "Left out" }, { key: "scope_gap", label: "Not mentioned" }, { key: "allowance", label: "Allowances" }, { key: "payment_term", label: "Payment" },
];

function Row({ f, onEvidence }: { f: Finding; onEvidence: (f: Finding) => void }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <article className="border-b border-line last:border-0">
      <div className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="focus-ring min-w-0 flex-1 rounded-md text-left">
          <h3 className="text-[14px] font-semibold leading-snug text-ink">{f.title}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-mute">
            <span className={`pill px-1.5 py-0 text-[10px] font-semibold uppercase tracking-wide ${SEV[f.severity].chip}`}>{SEV[f.severity].label}</span>
            <span>{KIND[f.kind]}</span>
            {f.page ? <span className="num">· p{f.page}</span> : null}
            {f.exposureCents ? <span className="num font-medium text-risk">· up to {fmt(f.exposureCents)}</span> : null}
            {f.ai && <span className="pill border border-line bg-page px-1.5 py-0 text-[10px] font-medium text-ink-soft" title="Found by the AI reviewer. Its quote was verified against your document.">AI-assisted</span>}
            {f.quote ? null : <span className="rounded bg-page-deep px-1.5 py-0.5 text-[10px] font-medium text-ink-soft" title="Nothing here is quoted from your document: this is a topic the quote never covers.">No quote</span>}
          </div>
        </button>
        <button type="button" onClick={() => { setOpen(true); onEvidence(f); }}
          className="focus-ring shrink-0 rounded-md border border-line px-2.5 py-1.5 text-[11px] font-medium text-brand transition hover:border-brand-line hover:bg-brand-soft">
          View evidence
        </button>
      </div>
      {open && (
        <div className="space-y-3 border-t border-line/70 bg-page/40 px-4 pb-4 pt-3 sm:px-5">
          {f.quote && (
            <blockquote className="rounded-lg border border-sand-line bg-sand px-3 py-2.5 font-mono text-[12px] leading-relaxed text-ink">
              <span className="label mb-1 block text-sand-ink">Verbatim from your quote{f.page ? `, page ${f.page}` : ""}{f.ai ? " (verified)" : ""}</span>
              “{f.quote}”
            </blockquote>
          )}
          <p className="text-[13px] leading-relaxed text-ink-soft"><span className="font-semibold text-ink">Why it matters. </span>{f.why}</p>
          {f.ask && (
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg bg-shell px-3.5 py-3 text-white">
              <p className="min-w-0 flex-1 text-[13px] leading-relaxed"><span className="label mr-2 text-white/60">Ask them</span>{f.ask}</p>
              <button type="button" onClick={() => { navigator.clipboard?.writeText(f.ask!); setCopied(true); setTimeout(() => setCopied(false), 1400); }}
                className="focus-ring shrink-0 rounded-md border border-white/25 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white/90 hover:bg-white/10">
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function FindingsSection({ a, onEvidence, limit }: { a: Analysis; onEvidence?: (f: Finding) => void; limit?: number }) {
  const [filter, setFilter] = useState<"all" | FindingKind>("all");
  const [showAll, setShowAll] = useState(false);
  const review = useMemo(() => a.findings.filter((f) => f.severity !== "info"), [a.findings]);
  const list = useMemo(() => review.filter((f) => filter === "all" || f.kind === filter), [review, filter]);
  const counts = useMemo(() => {
    const m: Record<string, number> = { all: review.length };
    for (const f of review) m[f.kind] = (m[f.kind] ?? 0) + 1;
    return m;
  }, [review]);
  const notes = a.findings.filter((f) => f.severity === "info");

  return (
    <section id="findings" className="scroll-mt-24">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[15px] font-semibold tracking-tight text-ink">Investigation findings</h2>
          <span className="num rounded-full bg-page-deep px-2 py-0.5 text-[11px] font-medium text-ink-soft">{review.length}</span>
        </div>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5" role="tablist" aria-label="Filter findings">
          {FILTERS.filter((f) => f.key === "all" || counts[f.key]).map((f) => (
            <button key={f.key} role="tab" aria-selected={filter === f.key} onClick={() => setFilter(f.key)}
              className={`focus-ring shrink-0 rounded-full border px-2.5 py-1.5 text-[11px] font-medium leading-4 transition ${filter === f.key ? "border-brand bg-brand-soft text-brand-deep" : "border-line bg-card text-ink-soft hover:border-line-strong"}`}>
              {f.label} <span className="num opacity-60">{counts[f.key] ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="rounded-xl border border-ok-line bg-ok-soft/60 p-6 text-center">
          <p className="text-[14px] font-semibold text-ink">Nothing flagged here.</p>
          <p className="mt-1 text-[12px] text-ink-soft">That is a good sign, but always read the contract itself.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-card">
          {(limit && !showAll ? list.slice(0, limit) : list).map((f) => <Row key={f.id} f={f} onEvidence={onEvidence ?? (() => {})} />)}
          {limit && !showAll && list.length > limit && (
            <button type="button" onClick={() => setShowAll(true)}
              className="focus-ring flex w-full items-center justify-center gap-1.5 bg-page/50 px-4 py-2.5 text-[12px] font-medium text-brand transition hover:bg-page">
              Show all {list.length} findings
              <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M5 8l5 5 5-5" /></svg>
            </button>
          )}
        </div>
      )}

      {notes.length > 0 && (
        <p className="mt-3 rounded-lg border border-ok-line bg-ok-soft/50 px-3.5 py-2.5 text-[12px] leading-relaxed text-ink-soft">
          <span className="label mr-2 text-ok">Minor notes</span>{notes.map((n) => n.title).join(" · ")}
        </p>
      )}
    </section>
  );
}
