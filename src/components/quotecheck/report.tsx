import { ArrowUpRight, Check, FileText, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { type Sample } from "@/lib/quotecheck-samples";
import { compareQuotes } from "@/lib/quotecheck-engine/compare";
import { LiveAnalysisReport } from "@/components/quotecheck/live-analysis-report";

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className="logo-mark"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="qc-logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#52a8ff" />
          <stop offset="1" stopColor="#2f5cff" />
        </linearGradient>
      </defs>
      <path
        d="M38 9.5A20 20 0 1 0 43 24"
        fill="none"
        stroke="url(#qc-logo-grad)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M14 23l9 9L42 9"
        fill="none"
        stroke="#fff"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Brand() {
  return (
    <span className="brand">
      <LogoMark size={40} />
      QuoteCheck
    </span>
  );
}
export function ReportPreview({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="preview-wrap">
      <div className="preview-caption">
        <span className="eyebrow">A SECOND PAIR OF EYES</span>
        <span className="handwritten">
          Here’s what you get <ArrowUpRight size={25} />
        </span>
      </div>
      <Button
        variant="ghost"
        className="report-preview"
        onClick={onOpen}
        aria-label="Open the full Apex Roofing sample report"
      >
        <div className="report-top">
          <span className="mini-brand">
            <FileText size={15} /> QuoteCheck
          </span>
          <span className="report-stamp">SAMPLE REPORT</span>
        </div>
        <div className="report-heading">
          <div>
            <span className="eyebrow">QUOTE REVIEW · ROOFING</span>
            <h3>Apex Roofing</h3>
            <p>Residential roof replacement</p>
          </div>
          <span className="quote-total">
            $12,840<span>QUOTED TOTAL</span>
          </span>
        </div>
        <div className="quote-table">
          <div className="table-label">
            <span>DESCRIPTION</span>
            <span>AMOUNT</span>
          </div>
          <div>
            <span>Shingles & materials</span>
            <span>$1,840.00</span>
          </div>
          <div>
            <span>Installation & labor</span>
            <span>$7,320.00</span>
          </div>
          <div>
            <span>Flashing & underlayment</span>
            <span>$1,840.00</span>
          </div>
          <div className="flagged-row">
            <span>Materials subtotal</span>
            <span>$1,840.00</span>
          </div>
        </div>
        <div className="pencil-note">
          <Pencil size={17} />
          <div>
            Subtotal counted twice <strong>+$1,840</strong>
            <small>Already included in the line items above.</small>
          </div>
        </div>
        <div className="excerpt">
          <span className="eyebrow">FROM THE FINE PRINT · PAGE 2</span>
          <p>
            “<span>Tear-off and disposal billed separately.</span>”
          </p>
        </div>
        <div className="pencil-note">
          <Pencil size={17} />
          <div>
            Not in your price.<small>Ask for tear-off & disposal costs before signing.</small>
          </div>
        </div>
        <div className="question-note">
          <span className="eyebrow">
            <Pencil size={13} /> A QUESTION WORTH ASKING
          </span>
          <p>“Does this price include replacing damaged decking?”</p>
        </div>
        <div className="report-bottom">
          <span>
            <span className="small-dot" /> 3 findings. Every one cited.
          </span>
          <span>
            Open full report <ArrowUpRight size={15} />
          </span>
        </div>
      </Button>
      <span className="preview-footnote">A fictional quote. Real things to look out for.</span>
    </div>
  );
}
export function ReportDialog({ selected, onClose }: { selected: Sample[]; onClose: () => void }) {
  const comparison =
    selected.length > 1 ? compareQuotes(selected.map((sample) => sample.analysis)) : null;
  const ranked = comparison?.sameTrade
    ? [...comparison.bids].sort(
        (a, b) => b.score - a.score || a.critical - b.critical || a.totalCents - b.totalCents,
      )
    : [];

  return (
    <Dialog
      open={selected.length > 0}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="report-dialog max-w-6xl p-0">
        <div className="border-b border-[rgba(120,150,255,.16)] px-5 pb-5 pt-6 sm:px-7">
          <DialogTitle className="font-display text-3xl text-white">
            {selected.length > 1
              ? "Compare the sample quotes"
              : `${selected[0]?.name ?? "Sample"} · quote review`}
          </DialogTitle>
          <DialogDescription className="mt-2 text-[#aeb9d4]">
            Fictional sample documents, analyzed by the same QuoteCheck engine used for uploaded
            quotes.
          </DialogDescription>
          <p className="mt-2 text-[10px] leading-relaxed text-[#7888ad]">
            These are reconstructed example quotes, not actual contractor documents. Findings,
            totals, scores, line-item reconciliation, and scope checks below are generated from
            their sample text. Page references refer to the sample document text; no original PDF is
            attached.
          </p>
        </div>

        <div className="space-y-8 px-3 py-4 sm:px-6 sm:py-6">
          {comparison ? (
            comparison.sameTrade ? (
              <section className="rounded-2xl border border-sky-400/30 bg-[#0b1628] p-5 sm:p-6">
                <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-sky-300">
                  Comparison summary
                </p>
                <h3 className="mt-2 font-display text-2xl text-white">
                  {comparison.bids[comparison.bestValueIdx]?.name ?? "Quote comparison"}
                </h3>
                <p className="mt-2 text-[12px] leading-relaxed text-slate-300">
                  {comparison.headline} This identifies the clearest written quote in these
                  examples, not the best contractor or guaranteed project value.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {ranked.map((bid, index) => (
                    <div
                      key={bid.index}
                      className="rounded-xl border border-slate-700/70 bg-[#080f1d] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                          Rank #{index + 1}
                        </span>
                        {bid.index === comparison.lowestStickerIdx ? (
                          <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-[8px] font-bold uppercase text-emerald-300">
                            Lowest price
                          </span>
                        ) : null}
                      </div>
                      <h4 className="mt-2 text-sm font-semibold text-white">{bid.name}</h4>
                      <p className="mt-2 font-mono text-xl text-slate-100">
                        {(bid.totalCents / 100).toLocaleString("en-US", {
                          style: "currency",
                          currency: "USD",
                        })}
                      </p>
                      <p className="mt-2 text-[10px] text-slate-400">
                        Quote clarity <strong className="text-sky-200">{bid.score}/100</strong>
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {bid.critical} critical · {bid.high} high-priority · {bid.gaps} scope gaps
                      </p>
                    </div>
                  ))}
                </div>
                {comparison.insights.map((insight) => (
                  <p
                    key={insight}
                    className="mt-3 rounded-lg border border-amber-400/20 bg-amber-950/20 px-3 py-2 text-[11px] leading-relaxed text-amber-100"
                  >
                    {insight}
                  </p>
                ))}
              </section>
            ) : (
              <p className="rounded-xl border border-amber-400/30 bg-amber-950/20 p-4 text-sm text-amber-100">
                {comparison.headline}
              </p>
            )
          ) : null}

          {selected.map((sample, index) => (
            <section
              key={sample.id}
              className="border-t border-[rgba(120,150,255,.18)] pt-5 first:border-0 first:pt-0"
            >
              {selected.length > 1 ? (
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-[9px] font-extrabold uppercase tracking-[.16em] text-sky-300">
                    Full quote review · {sample.trade} · {index + 1} of {selected.length}
                  </p>
                  <span className="text-[10px] font-mono text-slate-500">
                    {sample.total.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                  </span>
                </div>
              ) : null}
              <LiveAnalysisReport analysis={sample.analysis} sampleMode />
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
