"use client";
import { useState } from "react";
import type { Analysis } from "@/lib/types";
import { suggestedQuestion } from "./metrics";

/** The one question worth sending first, lifted from the highest-confidence finding. */
export function SuggestedQuestion({ a }: { a: Analysis }) {
  const [copied, setCopied] = useState(false);
  const q = suggestedQuestion(a);
  if (!q) return null;
  return (
    <div className="rounded-xl border border-sand-line bg-sand px-4 py-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="label mb-1 text-sand-ink">Suggested question for the contractor</div>
          <p className="text-[13px] leading-relaxed text-ink">{q}</p>
        </div>
        <button type="button" onClick={() => { navigator.clipboard?.writeText(q); setCopied(true); setTimeout(() => setCopied(false), 1600); }}
          className="focus-ring shrink-0 rounded-md border border-sand-line bg-white/70 px-2.5 py-1.5 text-[11px] font-medium text-sand-ink transition hover:bg-white">
          {copied ? "Copied" : "Copy question"}
        </button>
      </div>
    </div>
  );
}

export function QuestionsSection({ a }: { a: Analysis }) {
  const [copied, setCopied] = useState(false);
  const text = `Questions about your quote${a.meta.quoteNumber ? " " + a.meta.quoteNumber : ""}:\n\n` + a.questions.map((q, i) => `${i + 1}. ${q}`).join("\n");
  if (!a.questions.length) {
    return (
      <div className="rounded-xl border border-ok-line bg-ok-soft/50 px-4 py-5 text-center">
        <p className="text-[13px] font-semibold text-ink">No questions were generated.</p>
        <p className="mt-1 text-[12px] text-ink-soft">The engine found nothing worth asking about. Read the contract anyway.</p>
      </div>
    );
  }
  return (
    <section id="questions" className="scroll-mt-24">
      <div className="mb-3">
        <h2 className="text-[15px] font-semibold tracking-tight text-ink">Recommendations</h2>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-mute">Every question traces back to a finding. Send them as a list before you sign.</p>
      </div>
      <div className="rounded-xl border border-line bg-card">
        <ol className="divide-y divide-line/70">
          {a.questions.map((q, i) => (
            <li key={q} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2 px-4 py-3">
              <span className="num text-[11px] font-semibold text-brand">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[13px] leading-relaxed text-ink-soft">{q}</span>
            </li>
          ))}
        </ol>
        <div className="no-print flex flex-wrap gap-2 border-t border-line bg-page/50 px-4 py-3">
          <button type="button" onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); }} className="focus-ring btn-primary !py-2 !text-[12px]">
            {copied ? "Copied to clipboard" : "Copy all questions"}
          </button>
          <a className="focus-ring btn-quiet !py-2 !text-[12px]" href={`mailto:?subject=${encodeURIComponent("Questions about your quote")}&body=${encodeURIComponent(text)}`}>Open in email</a>
          <button type="button" onClick={() => window.print()} className="focus-ring btn-quiet !py-2 !text-[12px]">Print / save PDF</button>
        </div>
      </div>
    </section>
  );
}
