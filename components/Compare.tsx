"use client";
import { fmt } from "@/lib/money";
import type { Comparison } from "@/lib/compare";
import { SectionTitle } from "./ui";

const COLS: Record<number, string> = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

export function CompareSection({ c }: { c: Comparison }) {
  const maxTotal = Math.max(...c.bids.map((b) => b.totalCents), 1);
  return (
    <section id="compare" className="min-w-0 scroll-mt-24">
      <SectionTitle n="01" title="Side by side" sub="Sticker price is only half the story. What each bid leaves out is the rest." />
      <div className="sheet mb-8 overflow-hidden">
        <div className={`px-6 py-5 ${c.trapIdx >= 0 ? "bg-pencil text-paper-card" : "bg-navy text-paper"}`}>
          <div className="eyebrow !text-current opacity-70">Verdict</div>
          <h3 className="font-display text-2xl font-semibold leading-tight sm:text-3xl">{c.headline}</h3>
          {c.insights.map((t, i) => <p key={i} className="mt-2 max-w-3xl text-[15px] opacity-90">{t}</p>)}
        </div>
        <div className={`grid divide-y divide-paper-line sm:divide-x sm:divide-y-0 ${COLS[c.bids.length] ?? COLS[4]}`}>
          {c.bids.map((b) => {
            const best = b.index === c.bestValueIdx, low = b.index === c.lowestStickerIdx, trap = b.index === c.trapIdx;
            return (
              <div key={b.index} className="relative p-6">
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {low && <span className="rounded-sm bg-ink px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-paper">Lowest price</span>}
                  {best && <span className="rounded-sm bg-moss px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-paper-card">Best value</span>}
                  {trap && <span className="rounded-sm bg-pencil px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-paper-card">Scope carved out</span>}
                </div>
                <div className="break-words font-display text-xl font-semibold leading-tight">{b.name}</div>
                <div className="num mt-2 text-3xl font-semibold">{fmt(b.totalCents)}</div>
                <div className="mt-3 h-2 bg-paper-deep"><div className={`h-full ${trap ? "bg-pencil" : best ? "bg-moss" : "bg-ink"}`} style={{ width: `${(b.totalCents / maxTotal) * 100}%` }} /></div>
                <dl className="mt-4 grid grid-cols-2 gap-y-1.5 text-sm">
                  <dt className="text-ink-mute">Trust score</dt><dd className="num text-right font-semibold">{b.score} <span className="text-ink-mute">({b.grade})</span></dd>
                  <dt className="text-ink-mute">Critical flags</dt><dd className={`num text-right ${b.critical ? "font-semibold text-pencil" : ""}`}>{b.critical}</dd>
                  <dt className="text-ink-mute">Exclusions</dt><dd className="num text-right">{b.exclusions}</dd>
                  <dt className="text-ink-mute">Topics not covered</dt><dd className="num text-right">{b.gaps}</dd>
                </dl>
              </div>
            );
          })}
        </div>
      </div>
      {c.rows.length > 0 && (
        <div className="sheet w-full max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table, scrolls sideways on small screens">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-ink bg-paper-deep/60 text-left">
              <th className="eyebrow px-4 py-2.5 font-normal">Where the bids differ</th>
              {c.bids.map((b) => <th key={b.index} className="eyebrow px-4 py-2.5 text-center font-normal">{b.name}</th>)}
            </tr></thead>
            <tbody>{c.rows.map((r) => (
              <tr key={r.key} className="border-b border-paper-line/60">
                <td className="px-4 py-2.5 font-medium">{r.label}</td>
                {r.cells.map((cell, i) => (
                  <td key={i} className="px-4 py-2.5 text-center">
                    {cell.state === "addressed"
                      ? <span className="inline-flex items-center gap-1 text-moss"><svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M4 10.5l4 4 8-9" /></svg><span className="sr-only">Addressed</span></span>
                      : <span className="inline-flex items-center gap-1 font-medium text-pencil"><svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 5l10 10M15 5L5 15" /></svg>Silent</span>}
                  </td>
                ))}
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
