"use client";
import { useState } from "react";
import { fmt } from "@/lib/money";
import type { Analysis } from "@/lib/types";
import { FindingsSection } from "./Findings";
import { LedgerSection } from "./Ledger";
import { AiPanel } from "./AiPanel";
import { Gauge, SectionTitle } from "./ui";

export function ReportHeader({ a }: { a: Analysis }) {
  const total = a.ledger.printedTotalCents ?? a.ledger.calculatedTotalCents;
  const crit = a.findings.filter((f) => f.severity === "critical").length;
  const high = a.findings.filter((f) => f.severity === "high").length;
  const exposure = a.findings.reduce((n, f) => n + (f.kind === "math" ? f.exposureCents ?? 0 : 0), 0);
  return (
    <header className="sheet relative overflow-hidden">
      <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_auto]">
        <div>
          <div className="eyebrow mb-3">{a.meta.tradeLabel} quote{a.meta.quoteNumber ? ` · ${a.meta.quoteNumber}` : ""}{a.meta.date ? ` · ${a.meta.date}` : ""}</div>
          <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{a.meta.vendor ?? a.fileName}</h1>
          {a.meta.project && <p className="mt-2 max-w-xl text-ink-soft">{a.meta.project}</p>}
          <p className="mt-6 max-w-xl font-display text-2xl italic leading-snug text-ink">{a.score.verdict}</p>
          <dl className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
            <Stat k="Quoted total" v={total ? fmt(total) : "—"} />
            <Stat k="Critical" v={String(crit)} hot={crit > 0} />
            <Stat k="High" v={String(high)} hot={high > 2} />
            <Stat k="Math at stake" v={exposure ? fmt(exposure) : "$0.00"} hot={exposure > 0} />
          </dl>
        </div>
        <div className="flex flex-col items-center justify-center gap-4">
          <Gauge value={a.score.value} grade={a.score.grade} />
          <details className="w-56 text-sm"><summary className="focus-ring cursor-pointer text-center text-ink-mute underline decoration-dotted underline-offset-4">How is this scored?</summary>
            <ul className="mt-2 space-y-1">{a.score.breakdown.map((b) => (<li key={b.label} className="flex justify-between gap-2"><span className="text-ink-soft">{b.label}</span><span className="num">{b.delta === 0 ? "✓" : b.delta}</span></li>))}</ul>
          </details>
        </div>
      </div>
      {a.warnings.length > 0 && <div className="border-t border-amber/40 bg-amber-soft/60 px-6 py-3 text-sm text-ink-soft sm:px-10">{a.warnings.map((w) => <p key={w}>⚠ {w}</p>)}</div>}
    </header>
  );
}
function Stat({ k, v, hot }: { k: string; v: string; hot?: boolean }) {
  return <div><dt className="eyebrow">{k}</dt><dd className={`num mt-1 text-2xl font-semibold ${hot ? "text-pencil" : ""}`}>{v}</dd></div>;
}

export function QuestionsSection({ a }: { a: Analysis }) {
  const [copied, setCopied] = useState(false);
  const text = `Questions about your quote${a.meta.quoteNumber ? " " + a.meta.quoteNumber : ""}:\n\n` + a.questions.map((q, i) => `${i + 1}. ${q}`).join("\n");
  if (!a.questions.length) return null;
  return (
    <section id="questions" className="scroll-mt-24">
      <SectionTitle n="04" title="Your list of questions" sub="Ready to send. Every item traces back to a finding above." />
      <div className="sheet p-6 sm:p-8">
        <ol className="space-y-3">{a.questions.map((q, i) => (
          <li key={q} className="grid grid-cols-[2rem_1fr] gap-2 border-b border-paper-line/60 pb-3 last:border-0"><span className="num text-pencil">{String(i + 1).padStart(2, "0")}</span><span className="text-[15px] leading-relaxed">{q}</span></li>
        ))}</ol>
        <div className="no-print mt-6 flex flex-wrap gap-3">
          <button onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); }} className="focus-ring rounded-sm bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:bg-pencil">{copied ? "Copied to clipboard" : "Copy all questions"}</button>
          <a className="focus-ring rounded-sm border border-ink px-5 py-2.5 text-sm font-medium transition hover:bg-ink hover:text-paper" href={`mailto:?subject=${encodeURIComponent("Questions about your quote")}&body=${encodeURIComponent(text)}`}>Open in email</a>
          <button onClick={() => window.print()} className="focus-ring rounded-sm border border-paper-line px-5 py-2.5 text-sm font-medium transition hover:border-ink">Print / save PDF</button>
        </div>
      </div>
    </section>
  );
}

export function SingleReport({ a, onRetryAi }: { a: Analysis; onRetryAi?: () => void }) {
  return (<div className="space-y-16"><ReportHeader a={a} /><AiPanel a={a} onRun={onRetryAi} onRetry={onRetryAi} /><LedgerSection a={a} /><FindingsSection a={a} /><QuestionsSection a={a} /></div>);
}
