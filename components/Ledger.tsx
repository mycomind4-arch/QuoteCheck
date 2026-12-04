"use client";
import { fmt, fmtSigned } from "@/lib/money";
import type { Analysis, LedgerRow, Reconciliation } from "@/lib/types";

const TYPE_STYLE: Record<string, string> = {
  line_item: "text-ink", fee: "text-ink", adjustment: "text-ink",
  discount: "text-ok", credit: "text-ok",
  category_subtotal: "text-ink-mute italic", document_subtotal: "text-ink-mute italic",
  tax: "text-ink-soft", project_total: "font-semibold", deposit: "text-ink-mute", payment: "text-ink-mute",
};
const TYPE_LABEL: Record<string, string> = {
  line_item: "charge", fee: "fee", adjustment: "adj.", discount: "discount", credit: "credit",
  category_subtotal: "subtotal ✓", document_subtotal: "subtotal ✓", tax: "tax", project_total: "total ✓",
  deposit: "payment", payment: "payment",
};

export function RecCard({ r }: { r: Reconciliation }) {
  const ok = r.status === "match";
  const round = r.status === "rounding";
  return (
    <div className={`rounded-lg border px-3.5 py-3 ${ok ? "border-ok-line bg-ok-soft/60" : round ? "border-warn-line bg-warn-soft/70" : "border-risk-line bg-risk-soft/70"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[13px] font-medium leading-snug text-ink">{r.label}</div>
          <div className="mt-0.5 text-[11px] leading-relaxed text-ink-mute">{r.detail}</div>
        </div>
        <span className={`pill shrink-0 ${ok ? "bg-ok text-white" : round ? "bg-warn text-white" : "bg-risk text-white"}`}>
          {ok ? "Reconciles" : round ? "Rounding" : "Off"}
        </span>
      </div>
      <div className="num mt-2.5 grid grid-cols-3 gap-2 text-[12px]">
        <div><div className="label !text-[9px]">Printed</div>{fmt(r.expectedCents)}</div>
        <div><div className="label !text-[9px]">Actual</div>{fmt(r.actualCents)}</div>
        <div><div className="label !text-[9px]">Delta</div><span className={ok ? "text-ok" : round ? "text-warn" : "font-semibold text-risk"}>{ok ? "—" : fmtSigned(r.deltaCents)}</span></div>
      </div>
    </div>
  );
}

export function LedgerSection({ a }: { a: Analysis }) {
  const L = a.ledger;
  const shown: LedgerRow[] = a.rows;
  return (
    <section id="ledger" className="scroll-mt-24">
      <div className="mb-3">
        <h2 className="text-[15px] font-semibold tracking-tight text-ink">Line-item analysis</h2>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-mute">Every amount is typed before anything is added, so subtotals are checkpoints, never charges.</p>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
        <div className="overflow-hidden rounded-xl border border-line bg-card">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-3 border-b border-line bg-page px-3.5 py-2">
            <span className="label">Description</span><span className="label text-right">Type</span><span className="label w-20 text-right">Amount</span>
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            {shown.map((r) => {
              const counted = r.type === "line_item" || r.type === "fee" || r.type === "adjustment";
              const reduces = r.type === "discount" || r.type === "credit";
              return (
                <div key={r.evidence.id} title={r.reason}
                  className={`grid grid-cols-[minmax(0,1fr)_auto_auto] items-baseline gap-x-3 border-b border-line/60 px-3.5 py-2 text-[12.5px] ${counted || reduces ? "" : "hatch"} ${TYPE_STYLE[r.type]}`}>
                  <span className="min-w-0 truncate">{r.description}<span className="num ml-1.5 text-[9px] text-ink-mute">p{r.evidence.page}</span></span>
                  <span className={`font-mono text-[9px] uppercase tracking-wider ${counted ? "text-ink-soft" : "text-ink-mute"}`}>{TYPE_LABEL[r.type]}</span>
                  <span className={`num w-20 text-right ${counted || reduces ? "" : "text-ink-mute"}`}>{reduces ? "−" : ""}{fmt(r.cents)}</span>
                </div>
              );
            })}
          </div>
          <div className="space-y-1.5 border-t border-line bg-page/70 px-3.5 py-3">
            <Row k="Sum of charges" v={fmt(L.chargesCents)} />
            {L.reductionsCents > 0 && <Row k="Discounts & credits" v={"−" + fmt(L.reductionsCents)} />}
            <Row k="Pre-tax" v={fmt(L.pretaxCents)} />
            {L.taxCents > 0 && <Row k="Tax" v={fmt(L.taxCents)} />}
            <div className="rule my-1.5" />
            <Row k="Calculated total" v={fmt(L.calculatedTotalCents)} big />
            {L.printedTotalCents !== null && <Row k="Printed total" v={fmt(L.printedTotalCents)} big muted />}
          </div>
        </div>
        <div className="space-y-2">
          <div className="label">Reconciliation checks</div>
          {L.reconciliations.length === 0 && <div className="rounded-lg border border-line bg-page/60 px-3.5 py-3 text-[12px] text-ink-soft">Not enough printed subtotals or totals to cross-check.</div>}
          {L.reconciliations.map((r) => <RecCard key={r.id} r={r} />)}
          <p className="pt-1 text-[11px] leading-relaxed text-ink-mute">Hatched rows are checkpoints (subtotals, totals, payment schedule). They are verified against the charges but never added to them. Hover a row to see why it was classified that way.</p>
        </div>
      </div>
    </section>
  );
}

function Row({ k, v, big, muted }: { k: string; v: string; big?: boolean; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className={`${big ? "text-[13px] font-semibold" : "text-[12px]"} ${muted ? "text-ink-mute" : "text-ink-soft"}`}>{k}</span>
      <span className={`num ${big ? "text-[15px] font-semibold" : "text-[12px]"} ${muted ? "text-ink-mute" : "text-ink"}`}>{v}</span>
    </div>
  );
}
