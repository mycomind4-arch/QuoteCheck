"use client";
import { useMemo } from "react";
import { fmt, fmtSigned } from "@/lib/money";
import type { Analysis } from "@/lib/types";
import { RecCard } from "./Ledger";

/** Price insights: where the money actually goes, and whether the printed total holds up. */
export function PriceInsights({ a }: { a: Analysis }) {
  const groups = useMemo(() => {
    const charged = a.rows.filter((r) => r.type === "line_item" || r.type === "fee" || r.type === "adjustment");
    const map = new Map<string, number>();
    for (const r of charged) {
      const key = (r.category && r.category.trim()) || "Uncategorized charges";
      map.set(key, (map.get(key) ?? 0) + r.cents);
    }
    const total = Array.from(map.values()).reduce((n, v) => n + v, 0) || 1;
    return Array.from(map.entries())
      .map(([label, cents]) => ({ label, cents, share: Math.round((cents / total) * 100) }))
      .sort((x, y) => y.cents - x.cents);
  }, [a.rows]);

  const L = a.ledger;
  const delta = L.printedTotalCents === null ? null : L.printedTotalCents - L.calculatedTotalCents;
  const biggest = useMemo(() => [...a.rows]
    .filter((r) => r.type === "line_item" || r.type === "fee")
    .sort((x, y) => y.cents - x.cents)
    .slice(0, 5), [a.rows]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[15px] font-semibold tracking-tight text-ink">Price insights</h2>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-mute">Built only from the amounts printed on the quote. No market averages, no estimates of our own.</p>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <Stat label="Printed total" value={L.printedTotalCents === null ? "—" : fmt(L.printedTotalCents)} />
        <Stat label="Calculated total" value={fmt(L.calculatedTotalCents)} />
        <Stat label="Difference" value={delta === null ? "—" : delta === 0 ? "$0.00" : fmtSigned(delta)}
          tone={delta === null || delta === 0 ? "ok" : Math.abs(delta) <= 100 ? "warn" : "risk"} />
      </div>

      <div className="rounded-xl border border-line bg-card p-4">
        <div className="label mb-3">Where the money goes</div>
        {groups.length === 0 ? (
          <p className="text-[12px] text-ink-mute">No itemized charges were detected, so there is nothing to break down.</p>
        ) : (
          <ul className="space-y-2.5">
            {groups.map((g) => (
              <li key={g.label}>
                <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
                  <span className="min-w-0 truncate text-ink">{g.label}</span>
                  <span className="num shrink-0 font-medium text-ink">{fmt(g.cents)}<span className="ml-1.5 text-[11px] font-normal text-ink-mute">{g.share}%</span></span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-page-deep">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(2, g.share)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {biggest.length > 0 && (
        <div className="rounded-xl border border-line bg-card p-4">
          <div className="label mb-2">Largest single charges</div>
          <ul className="divide-y divide-line/70">
            {biggest.map((r) => (
              <li key={r.evidence.id} className="flex items-baseline justify-between gap-3 py-2 text-[12.5px]">
                <span className="min-w-0 truncate text-ink-soft">{r.description}</span>
                <span className="num shrink-0 text-ink">{fmt(r.cents)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <div className="label mb-2">Reconciliation checks</div>
        {L.reconciliations.length === 0
          ? <p className="rounded-lg border border-line bg-page/60 px-3.5 py-3 text-[12px] text-ink-soft">This quote prints no subtotals to cross-check.</p>
          : <div className="space-y-2">{L.reconciliations.map((r) => <RecCard key={r.id} r={r} />)}</div>}
      </div>
    </div>
  );
}

function Stat({ label, value, tone = "brand" }: { label: string; value: string; tone?: "brand" | "ok" | "warn" | "risk" }) {
  const color = tone === "ok" ? "text-ok" : tone === "warn" ? "text-warn" : tone === "risk" ? "text-risk" : "text-ink";
  return (
    <div className="rounded-lg border border-line bg-page/60 px-3.5 py-3">
      <div className="label">{label}</div>
      <div className={`num mt-1 text-[17px] font-semibold ${color}`}>{value}</div>
    </div>
  );
}
