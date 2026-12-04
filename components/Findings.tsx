"use client";
import { useMemo, useState } from "react";
import { fmt } from "@/lib/money";
import type { Analysis, Finding, FindingKind } from "@/lib/types";
import { SEV, SevChip, SectionTitle } from "./ui";

const KIND: Record<FindingKind, string> = {
  math: "Math", exclusion: "Left out", scope_gap: "Not mentioned", red_flag: "Red flag",
  allowance: "Allowance", payment_term: "Payment", assumption: "Assumption",
};
const FILTERS: { key: "all" | FindingKind; label: string }[] = [
  { key: "all", label: "All" }, { key: "red_flag", label: "Red flags" }, { key: "math", label: "Math" },
  { key: "exclusion", label: "Left out" }, { key: "scope_gap", label: "Not mentioned" }, { key: "allowance", label: "Allowances" }, { key: "payment_term", label: "Payment" },
];

function Card({ f, i }: { f: Finding; i: number }) {
  const [open, setOpen] = useState(f.severity === "critical");
  const [copied, setCopied] = useState(false);
  return (
    <article className="sheet relative animate-rise overflow-hidden" style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}>
      <span className={`absolute inset-y-0 left-0 w-1.5 ${SEV[f.severity].bar}`} />
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="focus-ring flex w-full items-start gap-4 px-6 py-4 text-left">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <SevChip sev={f.severity} />
            <span className="eyebrow">{KIND[f.kind]}</span>
            {f.ai && <span className="inline-flex items-center gap-1 rounded-sm border border-navy/40 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[.14em] text-navy" title="Found by the AI reviewer. Its quote was verified against your document.">AI-assisted</span>}
            {f.page && <span className="eyebrow">· page {f.page}</span>}
            {f.exposureCents ? <span className="num text-xs font-semibold text-pencil">· up to {fmt(f.exposureCents)} at stake</span> : null}
          </div>
          <h3 className="font-display text-xl font-semibold leading-snug">{f.title}</h3>
        </div>
        <svg className={`mt-2 h-5 w-5 shrink-0 text-ink-mute transition-transform ${open ? "rotate-180" : ""}`} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 8l5 5 5-5" /></svg>
      </button>
      {open && (
        <div className="space-y-4 px-6 pb-5 pl-6">
          {f.quote && (
            <blockquote className="border-l-2 border-pencil bg-paper-deep/60 px-4 py-3 font-mono text-[13px] leading-relaxed text-ink-soft">
              <span className="eyebrow mb-1 block !text-pencil">Verbatim from your quote{f.page ? `, page ${f.page}` : ""}{f.ai ? " (verified)" : ""}</span>“{f.quote}”
            </blockquote>
          )}
          <p className="max-w-3xl text-[15px] leading-relaxed text-ink-soft"><span className="font-semibold text-ink">Why it matters. </span>{f.why}</p>
          {f.ask && (
            <div className="flex items-start justify-between gap-4 rounded-sm bg-navy px-4 py-3 text-paper">
              <p className="text-[14px] leading-relaxed"><span className="eyebrow mr-2 !text-paper/60">Ask them</span>{f.ask}</p>
              <button onClick={() => { navigator.clipboard?.writeText(f.ask!); setCopied(true); setTimeout(() => setCopied(false), 1400); }}
                className="focus-ring shrink-0 rounded-sm border border-paper/30 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest hover:bg-paper/10">{copied ? "Copied" : "Copy"}</button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function FindingsSection({ a }: { a: Analysis }) {
  const [filter, setFilter] = useState<"all" | FindingKind>("all");
  const list = useMemo(() => a.findings.filter((f) => f.severity !== "info" && (filter === "all" || f.kind === filter)), [a.findings, filter]);
  const counts = useMemo(() => {
    const m: Record<string, number> = { all: a.findings.filter((f) => f.severity !== "info").length };
    for (const f of a.findings) if (f.severity !== "info") m[f.kind] = (m[f.kind] ?? 0) + 1;
    return m;
  }, [a.findings]);
  const notes = a.findings.filter((f) => f.severity === "info");
  return (
    <section id="findings" className="scroll-mt-24">
      <SectionTitle n="03" title="What to look at before you sign" sub="Each finding quotes your document or explains what it never mentions." />
      <div className="mb-6 flex flex-wrap gap-2" role="tablist">
        {FILTERS.filter((f) => f.key === "all" || counts[f.key]).map((f) => (
          <button key={f.key} role="tab" aria-selected={filter === f.key} onClick={() => setFilter(f.key)}
            className={`focus-ring rounded-full border px-3.5 py-1.5 text-sm transition ${filter === f.key ? "border-ink bg-ink text-paper" : "border-paper-line bg-paper-card hover:border-ink"}`}>
            {f.label} <span className="num ml-1 text-xs opacity-60">{counts[f.key] ?? 0}</span>
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="sheet p-10 text-center"><p className="font-display text-2xl">Nothing flagged here.</p><p className="mt-1 text-ink-soft">That is a good sign, but always read the contract itself.</p></div>
      ) : <div className="space-y-3">{list.map((f, i) => <Card key={f.id} f={f} i={i} />)}</div>}
      {notes.length > 0 && (
        <div className="mt-6 border border-moss/30 bg-moss-soft/40 p-4 text-sm text-ink-soft">
          <span className="eyebrow mr-2 !text-moss">Minor notes</span>
          {notes.map((n) => n.title).join(" · ")}
        </div>
      )}
    </section>
  );
}
