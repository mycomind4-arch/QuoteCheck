"use client";
import { fmt, fmtSigned } from "@/lib/money";
import type { Analysis, LedgerRow, Reconciliation } from "@/lib/types";
import { SectionTitle } from "./ui";

const TYPE_STYLE: Record<string, string> = {
  line_item: "text-ink", fee: "text-ink", adjustment: "text-ink",
  discount: "text-moss", credit: "text-moss",
  category_subtotal: "text-ink-mute italic", document_subtotal: "text-ink-mute italic",
  tax: "text-ink-soft", project_total: "font-semibold", deposit: "text-ink-mute", payment: "text-ink-mute",
};
const TYPE_LABEL: Record<string, string> = {
  line_item: "charge", fee: "fee", adjustment: "adj.", discount: "discount", credit: "credit",
  category_subtotal: "subtotal ✓", document_subtotal: "subtotal ✓", tax: "tax", project_total: "total ✓",
  deposit: "payment sched.", payment: "payment sched.",
};

function RecCard({ r }: { r: Reconciliation }) {
  const ok = r.status === "match";
  const round = r.status === "rounding";
  return (
    <div className={`relative overflow-hidden border p-4 ${ok ? "border-moss/30 bg-moss-soft/50" : round ? "border-amber/40 bg-amber-soft/60" : "border-pencil/50 bg-pencil-soft/60"}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[15px] font-medium leading-snug">{r.label}</div>
          <div className="mt-0.5 text-xs text-ink-mute">{r.detail}</div>
        </div>
        <span className={`shrink-0 rounded-sm px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest ${ok ? "bg-moss text-paper-card" : round ? "bg-amber text-paper-card" : "bg-pencil text-paper-card"}`}>
          {ok ? "Reconciles" : round ? "Rounding" : "Off"}
        </span>
      </div>
      <div className="num mt-3 grid grid-cols-3 gap-2 text-sm">
        <div><div className="eyebrow !text-[9px]">Printed</div>{fmt(r.expectedCents)}</div>
        <div><div className="eyebrow !text-[9px]">Actual</div>{fmt(r.actualCents)}</div>
        <div><div className="eyebrow !text-[9px]">Delta</div><span className={ok ? "text-moss" : round ? "text-amber" : "font-semibold text-pencil"}>{ok ? "—" : fmtSigned(r.deltaCents)}</span></div>
      </div>
    </div>
  );
}

export function LedgerSection({ a }: { a: Analysis }) {
  const L = a.ledger;
  const shown: LedgerRow[] = a.rows;
  return (
    <section id="ledger" className="scroll-mt-24">
      <SectionTitle n="02" title="The math, line by line" sub="Every dollar amount is classified before anything is added, so subtotals are never counted twice." />
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="sheet overflow-hidden">
            <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 border-b border-ink bg-paper-deep/60 px-4 py-2.5">
              <span className="eyebrow">Description</span><span className="eyebrow text-right">Type</span><span className="eyebrow w-24 text-right">Amount</span>
            </div>
            <div className="max-h-[520px] overflow-y-auto">
              {shown.map((r) => {
                const counted = r.type === "line_item" || r.type === "fee" || r.type === "adjustment";
                const reduces = r.type === "discount" || r.type === "credit";
                return (
                  <div key={r.evidence.id} title={r.reason}
                    className={`grid grid-cols-[1fr_auto_auto] items-baseline gap-x-4 border-b border-paper-line/60 px-4 py-2 text-[14px] ${counted || reduces ? "" : "hatch"} ${TYPE_STYLE[r.type]}`}>
                    <span className="min-w-0 truncate">{r.description}<span className="ml-2 font-mono text-[10px] text-ink-mute not-italic">p{r.evidence.page}</span></span>
                    <span className={`font-mono text-[10px] uppercase tracking-wider ${counted ? "text-ink-soft" : "text-ink-mute"}`}>{TYPE_LABEL[r.type]}</span>
                    <span className={`num w-24 text-right ${counted || reduces ? "" : "text-ink-mute"}`}>{reduces ? "−" : ""}{fmt(r.cents)}</span>
                  </div>
                );
              })}
            </div>
            <div className="space-y-1.5 border-t-2 border-ink bg-paper-deep/40 px-4 py-4">
              <Row k="Sum of charges (subtotals excluded)" v={fmt(L.chargesCents)} />
              {L.reductionsCents > 0 && <Row k="Discounts & credits" v={"−" + fmt(L.reductionsCents)} />}
              <Row k="Pre-tax" v={fmt(L.pretaxCents)} />
              {L.taxCents > 0 && <Row k="Tax" v={fmt(L.taxCents)} />}
              <div className="rule my-1" />
              <Row k="Calculated total" v={fmt(L.calculatedTotalCents)} big />
              {L.printedTotalCents !== null && <Row k="Printed total" v={fmt(L.printedTotalCents)} big muted />}
            </div>
          </div>
          <p className="mt-3 text-xs text-ink-mute">Hatched rows are checkpoints (subtotals, totals, payment schedule). They are verified against the charges but never added to them. Hover any row to see why it was classified that way.</p>
        </div>
        <div className="space-y-3 lg:col-span-2">
          <div className="eyebrow mb-1">Reconciliation checks</div>
          {L.reconciliations.length === 0 && <div className="sheet p-4 text-sm text-ink-soft">Not enough printed subtotals or totals to cross-check.</div>}
          {L.reconciliations.map((r) => <RecCard key={r.id} r={r} />)}
        </div>
      </div>
    </section>
  );
}

function Row({ k, v, big, muted }: { k: string; v: string; big?: boolean; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className={`${big ? "font-display text-lg" : "text-sm"} ${muted ? "text-ink-mute" : "text-ink-soft"}`}>{k}</span>
      <span className={`num ${big ? "text-xl font-semibold" : "text-sm"} ${muted ? "text-ink-mute" : ""}`}>{v}</span>
    </div>
  );
}
