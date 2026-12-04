"use client";
import { fmt } from "@/lib/money";
import type { Comparison } from "@/lib/compare";

const COLS: Record<number, string> = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

export function CompareSection({ c }: { c: Comparison }) {
  const maxTotal = Math.max(...c.bids.map((b) => b.totalCents), 1);
  return (
    <section id="compare" className="min-w-0 scroll-mt-24">
      <div className="mb-4">
        <h1 className="text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]">Side by side</h1>
        <p className="mt-1 text-[13px] text-ink-mute">Sticker price is only half the story. What each bid leaves out is the rest.</p>
      </div>

      <div className="mb-4 overflow-hidden rounded-xl border border-line bg-card shadow-card">
        <div className={`px-5 py-4 ${c.trapIdx >= 0 ? "bg-risk" : "bg-shell"} text-white`}>
          <div className="label !text-white/60">Verdict</div>
          <h2 className="mt-1 text-[17px] font-semibold leading-snug sm:text-[19px]">{c.headline}</h2>
          {c.insights.map((t, i) => <p key={i} className="mt-1.5 max-w-3xl text-[12.5px] leading-relaxed text-white/85">{t}</p>)}
        </div>
        <div className={`grid divide-y divide-line sm:divide-x sm:divide-y-0 ${COLS[c.bids.length] ?? COLS[4]}`}>
          {c.bids.map((b) => {
            const best = b.index === c.bestValueIdx, low = b.index === c.lowestStickerIdx, trap = b.index === c.trapIdx;
            return (
              <div key={b.index} className="min-w-0 p-4">
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {low && <span className="pill bg-shell text-white">Lowest price</span>}
                  {best && <span className="pill bg-ok text-white">Best value</span>}
                  {trap && <span className="pill bg-risk text-white">Scope carved out</span>}
                </div>
                <div className="break-words text-[14px] font-semibold leading-snug text-ink">{b.name}</div>
                <div className="num mt-1 text-[22px] font-semibold tracking-tight text-ink">{fmt(b.totalCents)}</div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-page-deep">
                  <div className={`h-full rounded-full ${trap ? "bg-risk" : best ? "bg-ok" : "bg-brand"}`} style={{ width: `${(b.totalCents / maxTotal) * 100}%` }} />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-y-1 text-[12px]">
                  <dt className="text-ink-mute">Trust score</dt><dd className="num text-right font-semibold text-ink">{b.score} <span className="font-normal text-ink-mute">({b.grade})</span></dd>
                  <dt className="text-ink-mute">Critical flags</dt><dd className={`num text-right ${b.critical ? "font-semibold text-risk" : "text-ink"}`}>{b.critical}</dd>
                  <dt className="text-ink-mute">Exclusions</dt><dd className="num text-right text-ink">{b.exclusions}</dd>
                  <dt className="text-ink-mute">Topics not covered</dt><dd className="num text-right text-ink">{b.gaps}</dd>
                </dl>
              </div>
            );
          })}
        </div>
      </div>

      {c.rows.length > 0 && (
        <div className="w-full max-w-full overflow-x-auto rounded-xl border border-line bg-card" tabIndex={0} role="region" aria-label="Comparison table, scrolls sideways on small screens">
          <table className="w-full min-w-[560px] text-[12.5px]">
            <thead><tr className="border-b border-line bg-page text-left">
              <th className="label px-3.5 py-2.5 font-medium">Where the bids differ</th>
              {c.bids.map((b) => <th key={b.index} className="label px-3.5 py-2.5 text-center font-medium">{b.name}</th>)}
            </tr></thead>
            <tbody>{c.rows.map((r) => (
              <tr key={r.key} className="border-b border-line/70 last:border-0">
                <td className="px-3.5 py-2.5 font-medium text-ink">{r.label}</td>
                {r.cells.map((cell, i) => (
                  <td key={i} className="px-3.5 py-2.5 text-center">
                    {cell.state === "addressed"
                      ? <span className="inline-flex items-center gap-1 text-ok"><svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M4 10.5l4 4 8-9" /></svg><span className="sr-only">Addressed</span></span>
                      : <span className="inline-flex items-center gap-1 font-medium text-risk"><svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M5 5l10 10M15 5L5 15" /></svg>Silent</span>}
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
