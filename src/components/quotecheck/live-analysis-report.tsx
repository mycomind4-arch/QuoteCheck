import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, Download, FileText, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  Analysis,
  Finding,
  LedgerRow,
  ScopeAssessment,
  ScopeStatus,
} from "@/lib/quotecheck-engine/types";
import { LectorPdfViewer } from "@/components/quotecheck/lector-pdf-viewer";

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

const severityStyles: Record<string, string> = {
  critical: "border-rose-200 bg-rose-50 text-rose-800",
  high: "border-rose-200 bg-rose-50 text-rose-800",
  medium: "border-amber-200 bg-amber-50 text-amber-900",
  low: "border-slate-200 bg-slate-50 text-slate-700",
  info: "border-sky-200 bg-sky-50 text-sky-800",
};

const severityLabels: Record<string, string> = {
  critical: "Critical review",
  high: "High priority",
  medium: "Worth clarifying",
  low: "Low priority",
  info: "Information",
};

const kindLabels: Record<string, string> = {
  math: "Price discrepancy",
  exclusion: "Excluded work",
  scope_gap: "Scope not specified",
  red_flag: "Red flag",
  assumption: "Assumption",
  allowance: "Allowance",
  payment_term: "Payment term",
};

const scopeStatusLabels: Record<ScopeStatus, string> = {
  not_stated: "Not stated",
  explicitly_excluded: "Explicitly excluded",
  mentioned_unconfirmed: "Mentioned · inclusion unconfirmed",
  confirmed_included: "Confirmed included",
};
const scopeStatusStyles: Record<ScopeStatus, string> = {
  not_stated: "border-slate-200 bg-slate-50 text-slate-700",
  explicitly_excluded: "border-rose-200 bg-rose-50 text-rose-800",
  mentioned_unconfirmed: "border-amber-200 bg-amber-50 text-amber-900",
  confirmed_included: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

function ScoreMark({ value, grade }: { value: number; grade: string }) {
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);
  const tone = value >= 78 ? "text-emerald-700" : value >= 62 ? "text-amber-700" : "text-rose-700";

  return (
    <div className="relative grid h-44 w-44 shrink-0 place-items-center text-[#147b78] sm:h-48 sm:w-48">
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r={radius}
          stroke="currentColor"
          strokeOpacity=".13"
          strokeWidth="7"
          fill="none"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          stroke="currentColor"
          strokeWidth="7"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="relative text-center text-[#17212b]">
        <div
          className={`font-mono text-6xl font-bold leading-none tracking-tight sm:text-7xl ${tone}`}
        >
          {value}
        </div>
        <div className="mt-2 text-[10px] font-extrabold uppercase tracking-[.18em] text-slate-500">
          Grade {grade}
        </div>
      </div>
    </div>
  );
}

function FindingCard({
  finding,
  index,
  onViewEvidence,
}: {
  finding: Finding;
  index: number;
  onViewEvidence?: () => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [copied, setCopied] = useState(false);
  const severity = severityStyles[finding.severity] ?? severityStyles.low;

  async function copyQuestion() {
    if (!finding.ask) return;
    try {
      await navigator.clipboard.writeText(finding.ask);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#d9dfdc] bg-white shadow-[0_12px_32px_rgba(24,39,43,.055)] transition-shadow hover:shadow-[0_16px_38px_rgba(24,39,43,.09)]">
      <button
        type="button"
        className="flex w-full items-start gap-3 p-4 text-left sm:p-5"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-bold ${severity}`}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[.12em] ${severity}`}
          >
            {severityLabels[finding.severity] ?? finding.severity}
          </span>
          <span className="mt-2 block text-[10px] font-bold uppercase tracking-[.12em] text-slate-400">
            {kindLabels[finding.kind] ?? finding.kind.replaceAll("_", " ")}
            {finding.page ? ` · Page ${finding.page}` : ""}
          </span>
          <span className="mt-1 block text-[14px] font-semibold leading-snug text-[#1c2a33]">
            {finding.title}
          </span>
        </span>
        {expanded ? (
          <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
        ) : (
          <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
        )}
      </button>
      {expanded ? (
        <div className="space-y-4 border-t border-[#edf0f0] px-4 py-4 sm:px-5">
          {finding.quote ? (
            <blockquote className="rounded-r-lg border-l-[3px] border-[#b68d4d] bg-[#f7f4ec] px-4 py-4 text-[13px] leading-[1.75] text-[#394650]">
              <span className="mb-1 block text-[9px] font-extrabold uppercase tracking-[.14em] text-slate-400">
                Quoted from your document
              </span>
              “
              <span className="font-extrabold text-rose-700 underline decoration-rose-500 decoration-2 underline-offset-4">
                {finding.quote}
              </span>
              ”
            </blockquote>
          ) : null}
          {onViewEvidence && finding.quote ? (
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-md text-[11px]"
              onClick={onViewEvidence}
            >
              <FileText className="mr-1.5 h-3.5 w-3.5" /> View source passage
            </Button>
          ) : null}
          <p className="text-[13px] leading-[1.7] text-[#596771]">
            <strong className="mr-1 text-[#263640]">Why it matters.</strong>
            {finding.why}
          </p>
          {finding.kind === "scope_gap" ? (
            <p className="rounded-md border border-sky-100 bg-sky-50 px-3 py-2 text-[11px] leading-relaxed text-sky-950">
              <strong>What this does—and does not—mean:</strong> this topic was not found in the
              text QuoteCheck read. It is not proof the work is excluded; it may appear in an
              attachment, another page, or a separate agreement. Ask the contractor to point to it
              in writing.
            </p>
          ) : null}
          {finding.kind === "math" ? (
            <p className="text-[11px] leading-relaxed text-slate-500">
              This is an arithmetic or document-reconciliation check. It does not tell you whether
              the underlying price is high, low, or typical for your area.
            </p>
          ) : null}
          {finding.ask ? (
            <div className="flex flex-wrap items-start gap-3 rounded-xl border border-[#d9e5de] bg-[#edf3ee] p-4">
              <div className="min-w-0 flex-1">
                <span className="mb-1 block text-[9px] font-extrabold uppercase tracking-[.14em] text-[#28776d]">
                  Ask the contractor
                </span>
                <p className="text-[12px] leading-relaxed text-[#31434a]">{finding.ask}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-8 shrink-0 bg-white text-[10px]"
                onClick={copyQuestion}
              >
                <Copy className="mr-1 h-3 w-3" /> {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function LedgerTable({ rows }: { rows: LedgerRow[] }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? rows : rows.slice(0, 12);

  return (
    <div className="overflow-hidden rounded-xl border border-[#e2e8e8] bg-white">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 bg-[#f6f8f8] px-4 py-3 text-[9px] font-extrabold uppercase tracking-[.13em] text-slate-500 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <span>Description / source</span>
        <span className="hidden sm:block">Type</span>
        <span className="text-right">Amount</span>
      </div>
      {shown.map((row) => (
        <div
          key={row.evidence.id}
          title={row.reason}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-[#edf0f0] px-4 py-3 text-[11px] sm:grid-cols-[minmax(0,1fr)_auto_auto]"
        >
          <span className="min-w-0">
            <span className="block truncate font-semibold text-[#263640]">{row.description}</span>
            <span className="font-mono text-[10px] text-slate-400">Page {row.evidence.page}</span>
          </span>
          <span className="hidden text-[9px] uppercase tracking-wide text-slate-500 sm:block">
            {row.type.replaceAll("_", " ")}
          </span>
          <span className="whitespace-nowrap text-right font-mono tabular-nums text-[#263640]">
            {money(row.cents)}
          </span>
        </div>
      ))}
      {rows.length > 12 ? (
        <Button
          variant="ghost"
          size="sm"
          className="w-full rounded-none border-t border-[#edf0f0] text-xs"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show fewer rows" : `Show all ${rows.length} rows`}
        </Button>
      ) : null}
    </div>
  );
}

function PriceBreakdown({ analysis }: { analysis: Analysis }) {
  const chargeRows = analysis.rows.filter(
    (row) => row.type === "line_item" || row.type === "fee" || row.type === "adjustment",
  );
  const categoryTotals = new Map<string, number>();
  for (const row of chargeRows) {
    const category = row.category?.trim() || "Uncategorized charges";
    categoryTotals.set(category, (categoryTotals.get(category) ?? 0) + row.cents);
  }
  const categories = [...categoryTotals.entries()]
    .filter(([, cents]) => cents > 0)
    .map(([label, cents]) => ({ label, cents }))
    .sort((a, b) => b.cents - a.cents);
  const categoryTotal = categories.reduce((sum, item) => sum + item.cents, 0);
  const largest = [...chargeRows]
    .filter((row) => row.cents > 0)
    .sort((a, b) => b.cents - a.cents)
    .slice(0, 5);
  const printed = analysis.ledger.printedTotalCents;
  const delta = printed === null ? null : printed - analysis.ledger.calculatedTotalCents;
  const signed =
    delta === null
      ? "—"
      : delta === 0
        ? money(0)
        : `${delta > 0 ? "+" : "−"}${money(Math.abs(delta))}`;

  return (
    <section
      className="space-y-5 rounded-2xl border border-[#d9dfdc] bg-white p-5 shadow-[0_10px_28px_rgba(24,39,43,.045)] sm:p-6"
      aria-label="Price breakdown"
    >
      <div>
        <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#147b78]">
          Price insights
        </p>
        <h3 className="mt-1 font-serif text-[25px] text-[#1a303b]">Where the quoted money goes</h3>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
          This is a breakdown of amounts printed in the quote, not an assessment of whether market
          pricing is fair.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Printed total", value: printed === null ? "Not stated" : money(printed) },
          { label: "Calculated total", value: money(analysis.ledger.calculatedTotalCents) },
          { label: "Difference", value: signed },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-[#e4ebea] bg-[#f8faf9] px-3.5 py-3"
          >
            <p className="text-[9px] font-bold uppercase tracking-[.12em] text-slate-400">
              {item.label}
            </p>
            <p className="mt-1 font-mono text-[17px] font-semibold tabular-nums text-[#263640]">
              {item.value}
            </p>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <h4 className="mb-3 text-[11px] font-extrabold uppercase tracking-[.13em] text-slate-500">
            Charges by category
          </h4>
          {categories.length ? (
            <ul className="space-y-3">
              {categories.map((item) => {
                const share = categoryTotal ? (item.cents / categoryTotal) * 100 : 0;
                return (
                  <li key={item.label}>
                    <div className="flex items-baseline justify-between gap-3 text-[12px]">
                      <span className="min-w-0 truncate text-[#34464c]">{item.label}</span>
                      <span className="shrink-0 font-mono tabular-nums text-[#263640]">
                        {money(item.cents)}{" "}
                        <span className="text-[10px] text-slate-400">{Math.round(share)}%</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#edf2f0]">
                      <div
                        className="h-full rounded-full bg-[#147b78]"
                        style={{ width: `${Math.max(2, share)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-[12px] text-slate-500">
              No itemized charges were detected, so there is no category breakdown.
            </p>
          )}
        </div>
        <div>
          <h4 className="mb-3 text-[11px] font-extrabold uppercase tracking-[.13em] text-slate-500">
            Largest individual charges
          </h4>
          {largest.length ? (
            <ul className="divide-y divide-[#edf0f0]">
              {largest.map((row) => (
                <li
                  key={row.evidence.id}
                  className="flex items-baseline justify-between gap-3 py-2 text-[12px]"
                >
                  <span className="min-w-0 truncate text-[#596771]">{row.description}</span>
                  <span className="shrink-0 font-mono tabular-nums text-[#263640]">
                    {money(row.cents)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[12px] text-slate-500">
              No individual charges were available to rank.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function LiveAnalysisReport({
  analysis,
  sourceFile,
}: {
  analysis: Analysis;
  sourceFile?: File;
}) {
  const [pdfOpen, setPdfOpen] = useState(false);
  const [focusFinding, setFocusFinding] = useState<Finding | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportError, setExportError] = useState("");
  const [scoreDetailsOpen, setScoreDetailsOpen] = useState(false);
  const total = analysis.ledger.printedTotalCents ?? analysis.ledger.calculatedTotalCents;
  const attentionCount = analysis.findings.filter((finding) => finding.severity !== "info").length;
  const evidenceCount = analysis.findings.filter(
    (finding) => finding.severity !== "info" && finding.quote && finding.page,
  ).length;
  const boundedExposureCents = analysis.findings.reduce(
    (sum, finding) =>
      sum + (finding.exposureCents && finding.exposureCents > 0 ? finding.exposureCents : 0),
    0,
  );
  const severityCounts = {
    critical: analysis.findings.filter((finding) => finding.severity === "critical").length,
    high: analysis.findings.filter((finding) => finding.severity === "high").length,
    medium: analysis.findings.filter((finding) => finding.severity === "medium").length,
    low: analysis.findings.filter((finding) => finding.severity === "low").length,
  };
  const mismatches = analysis.ledger.reconciliations.filter(
    (item) => item.status === "mismatch",
  ).length;
  const vendor = analysis.meta.vendor ?? analysis.fileName;
  const orderedFindings = [...analysis.findings].sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    return (
      (order[a.severity as keyof typeof order] ?? 5) -
      (order[b.severity as keyof typeof order] ?? 5)
    );
  });

  async function downloadReport() {
    setExportingPdf(true);
    setExportError("");
    try {
      const { downloadAnalysisPdf } = await import("@/components/quotecheck/report-pdf");
      await downloadAnalysisPdf(analysis);
    } catch (error) {
      console.error("QuoteCheck report export failed", error);
      setExportError(
        "The PDF report could not be generated. Try your browser's Print / Save as PDF option.",
      );
    } finally {
      setExportingPdf(false);
    }
  }

  function showEvidence(finding: Finding) {
    setFocusFinding(finding);
    setPdfOpen(true);
  }

  function showScopeEvidence(item: ScopeAssessment) {
    if (!item.quote) return;
    setFocusFinding({
      id: `scope-${item.key}`,
      kind: "scope_gap",
      severity: item.severity,
      title: item.label,
      why: item.why,
      ask: item.ask,
      quote: item.quote,
      page: item.page,
    });
    setPdfOpen(true);
  }

  return (
    <section
      className="mt-8 w-full space-y-8 rounded-[28px] bg-[#f3f1eb] p-3 text-[#17212b] sm:p-6 lg:p-8"
      aria-label={`QuoteCheck report for ${vendor}`}
    >
      <header className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-2xl bg-[#142b36] px-5 py-6 text-white shadow-[0_18px_42px_rgba(20,43,54,.16)] sm:flex-row sm:items-end sm:px-8 sm:py-7">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[.24em] text-[#d5b879]">
            INDEPENDENT QUOTE REVIEW / REPORT
          </p>
          <h2 className="mt-3 break-words font-serif text-3xl tracking-tight text-white sm:text-[42px]">
            {analysis.meta.project ?? `${analysis.meta.tradeLabel} estimate`}
          </h2>
          <p className="mt-2 text-[12px] tracking-wide text-[#b8c6c8]">
            {vendor}
            {analysis.meta.quoteNumber ? ` · Quote ${analysis.meta.quoteNumber}` : ""}
            {analysis.meta.date ? ` · ${analysis.meta.date}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.1em] text-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Review recommended
          </span>
          <Button
            variant="outline"
            size="sm"
            className="h-9 bg-white text-xs"
            onClick={() => setPdfOpen((open) => !open)}
            disabled={!sourceFile}
          >
            <FileText className="mr-1.5 h-3.5 w-3.5" />{" "}
            {pdfOpen ? "Hide original PDF" : "Open original PDF"}
          </Button>
          <Button
            size="sm"
            className="h-9 bg-[#173342] text-xs hover:bg-[#234b5a]"
            onClick={downloadReport}
            disabled={exportingPdf}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" />{" "}
            {exportingPdf ? "Preparing…" : "Download report PDF"}
          </Button>
        </div>
      </header>

      <section className="grid gap-6 overflow-hidden rounded-2xl border border-[#d9e1dc] bg-white p-5 shadow-[0_14px_38px_rgba(24,39,43,.06)] sm:grid-cols-[240px_minmax(0,1fr)] sm:items-center sm:p-8">
        <div className="flex items-center gap-4 sm:flex-col sm:items-center sm:justify-center">
          <ScoreMark value={analysis.score.value} grade={analysis.score.grade} />
          <div className="sm:text-center">
            <p className="text-[9px] font-extrabold uppercase tracking-[.16em] text-slate-500">
              Quote clarity score
            </p>
            <p className="mt-1 text-[12px] font-semibold text-[#34464c]">
              Document clarity and detected risk — not a contractor rating
            </p>
          </div>
        </div>
        <div>
          <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#147b78]">
            The second opinion
          </p>
          <h3 className="mt-2 max-w-3xl font-serif text-[25px] leading-[1.16] tracking-tight text-[#172d38] sm:text-[32px]">
            {analysis.score.verdict}
          </h3>
          <p className="mt-3 max-w-3xl text-[13px] leading-[1.8] text-[#596a70]">
            This score weighs documented risks more heavily than missing details. A scope item
            marked “not mentioned” is an unanswered question, not proof that the work is excluded.
            Open each finding to review its source wording, understand why it matters, and ask for
            written confirmation.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-[#e5e9e5] pt-5 sm:grid-cols-3 lg:grid-cols-6">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-slate-400">
                Quoted total
              </p>
              <p className="mt-1 font-mono text-[19px] font-semibold tracking-tight">
                {total ? money(total) : "—"}
              </p>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-slate-400">
                Pre-tax charges
              </p>
              <p className="mt-1 font-mono text-[19px] font-semibold tracking-tight">
                {money(analysis.ledger.pretaxCents)}
              </p>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-slate-400">
                Items to review
              </p>
              <p className="mt-1 font-mono text-[19px] font-semibold tracking-tight">
                {attentionCount}
              </p>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-slate-400">
                Math mismatches
              </p>
              <p className="mt-1 font-mono text-[19px] font-semibold tracking-tight">
                {mismatches}
              </p>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-slate-400">
                Findings with page evidence
              </p>
              <p className="mt-1 font-mono text-[19px] font-semibold tracking-tight">
                {attentionCount > 0 ? `${evidenceCount}/${attentionCount}` : "—"}
              </p>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-slate-400">
                Estimated exposure noted
              </p>
              <p className="mt-1 font-mono text-[19px] font-semibold tracking-tight">
                {boundedExposureCents > 0 ? money(boundedExposureCents) : "Not quantified"}
              </p>
              {boundedExposureCents > 0 ? (
                <p className="mt-1 max-w-[180px] text-[8px] leading-relaxed text-slate-400">
                  Sum of finding estimates; amounts may overlap and are not confirmed losses.
                </p>
              ) : null}
            </div>
          </div>
          {analysis.score.breakdown.length > 0 ? (
            <div className="mt-5 border-t border-[#e5e9e5] pt-4">
              <button
                type="button"
                className="text-[11px] font-bold text-[#176b65] underline decoration-[#9bc4bb] underline-offset-4"
                onClick={() => setScoreDetailsOpen((open) => !open)}
                aria-expanded={scoreDetailsOpen}
              >
                {scoreDetailsOpen ? "Hide score calculation" : "How this score was calculated"}
              </button>
              {scoreDetailsOpen ? (
                <div className="mt-3 space-y-2 rounded-lg bg-[#f7f9f7] p-3">
                  <div className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    <span>Starting score</span>
                    <span className="font-mono">100</span>
                  </div>
                  {analysis.score.breakdown.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-start justify-between gap-4 text-[11px]"
                    >
                      <span className="text-[#52616a]">{item.label}</span>
                      <span
                        className={`shrink-0 font-mono font-bold ${item.delta < 0 ? "text-rose-700" : "text-emerald-700"}`}
                      >
                        {item.delta < 0 ? `${item.delta} pts` : "No deduction"}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-3 border-t border-[#e1e8e3] pt-2 text-[11px] font-extrabold text-[#263640]">
                    <span>Final quote clarity score</span>
                    <span className="font-mono">{analysis.score.value}/100</span>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {exportError ? (
        <p className="text-xs text-destructive" role="alert">
          {exportError}
        </p>
      ) : null}

      {analysis.warnings.length > 0 ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] leading-relaxed text-amber-950">
          {analysis.warnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </div>
      ) : null}

      <section
        className="rounded-2xl border border-[#d9dfdc] bg-white p-5 shadow-[0_10px_28px_rgba(24,39,43,.045)] sm:p-6"
        aria-label="Scope coverage assessment"
      >
        <div className="border-b border-[#e5e9e5] pb-4">
          <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#147b78]">
            Scope coverage
          </p>
          <h3 className="mt-1 font-serif text-2xl text-[#1a303b]">What the quote actually says</h3>
          <p className="mt-2 max-w-4xl text-[12px] leading-[1.7] text-[#596771]">
            Each checklist topic is classified from matching document wording. A mention is not a
            commitment: only explicit inclusion language is marked confirmed, and exclusions are
            shown separately. These are text matches, so check the cited passage and any attachments
            before relying on them.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(Object.keys(scopeStatusLabels) as ScopeStatus[]).map((status) => {
              const count = analysis.scopeAssessments.filter(
                (item) => item.status === status,
              ).length;
              return (
                <span
                  key={status}
                  className={`rounded-full border px-2.5 py-1 text-[9px] font-bold ${scopeStatusStyles[status]}`}
                >
                  {count} {scopeStatusLabels[status]}
                </span>
              );
            })}
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {analysis.scopeAssessments.map((item) => (
            <article key={item.key} className="rounded-xl border border-[#e5e9e5] p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h4 className="text-[12px] font-semibold text-[#263640]">{item.label}</h4>
                <span
                  className={`rounded-full border px-2 py-1 text-[8px] font-extrabold uppercase tracking-wide ${scopeStatusStyles[item.status]}`}
                >
                  {scopeStatusLabels[item.status]}
                </span>
              </div>
              {item.quote ? (
                <p className="mt-2 text-[11px] leading-relaxed text-[#596771]">
                  “{item.quote}”{item.page ? ` · p.${item.page}` : ""}
                </p>
              ) : (
                <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                  No matching wording was found in the extracted text.
                </p>
              )}
              {item.quote && sourceFile ? (
                <button
                  type="button"
                  onClick={() => showScopeEvidence(item)}
                  className="mt-2 text-[10px] font-bold text-[#176b65] underline underline-offset-4"
                >
                  View source passage
                </button>
              ) : null}
              {item.status !== "confirmed_included" ? (
                <p className="mt-2 text-[10px] leading-relaxed text-[#596771]">{item.ask}</p>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section
        className="rounded-2xl border border-[#d9dfdc] bg-white p-5 shadow-[0_10px_28px_rgba(24,39,43,.045)] sm:p-6"
        aria-label="Market price context"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#147b78]">
              Market-price context
            </p>
            <h3 className="mt-1 font-serif text-xl text-[#1a303b]">
              Price reasonableness not yet assessed
            </h3>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-amber-800">
            No verified local benchmark
          </span>
        </div>
        <p className="mt-2 max-w-4xl text-[12px] leading-[1.7] text-[#596771]">
          QuoteCheck can check arithmetic, quantities, and stated unit prices. It does not yet have
          a verified, current benchmark matched to this project's location, trade, exact materials,
          unit, and scope. We will not guess whether this price is fair or inflated. A valid
          comparison needs comparable local jobs, a disclosed source, sample size, and collection
          date.
        </p>
      </section>

      {pdfOpen && sourceFile ? (
        <section className="space-y-3 rounded-xl border border-[#e2e8e8] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#147b78]">
                Source evidence
              </p>
              <h3 className="mt-1 font-serif text-2xl text-[#1a303b]">Read the original quote</h3>
              <p className="mt-1 text-[11px] text-slate-500">
                Select a finding to jump to its quoted passage and highlight it on the page.
              </p>
            </div>
            {focusFinding ? (
              <Button size="sm" variant="ghost" onClick={() => setFocusFinding(null)}>
                Clear selected finding
              </Button>
            ) : null}
          </div>
          <LectorPdfViewer
            file={sourceFile}
            focus={focusFinding}
            onClearFocus={() => setFocusFinding(null)}
          />
        </section>
      ) : null}

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-3 border-b border-[#cfd7d2] pb-4">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#147b78]">
              Ranked by potential impact
            </p>
            <h3 className="mt-1 font-serif text-[25px] text-[#1a303b]">
              What deserves your attention
            </h3>
          </div>
          <div className="flex flex-wrap justify-end gap-1.5">
            {(
              [
                ["Critical", severityCounts.critical, "border-rose-200 bg-rose-50 text-rose-800"],
                ["High", severityCounts.high, "border-orange-200 bg-orange-50 text-orange-800"],
                ["Medium", severityCounts.medium, "border-amber-200 bg-amber-50 text-amber-800"],
                ["Low", severityCounts.low, "border-slate-200 bg-slate-50 text-slate-700"],
              ] as const
            )
              .filter(([, count]) => count > 0)
              .map(([label, count, tone]) => (
                <span
                  key={label}
                  className={`rounded-full border px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide ${tone}`}
                >
                  {count} {label}
                </span>
              ))}
          </div>
        </div>
        {orderedFindings.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {orderedFindings.map((finding, index) => (
              <FindingCard
                key={finding.id}
                finding={finding}
                index={index}
                onViewEvidence={
                  sourceFile && finding.quote ? () => showEvidence(finding) : undefined
                }
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-[13px] text-emerald-900">
            <Check className="mb-2 h-5 w-5" />
            No findings were flagged by the current checks. This is not a guarantee that the quote
            is complete or correct.
          </div>
        )}
      </section>

      <PriceBreakdown analysis={analysis} />

      <section className="space-y-4">
        <div className="border-b border-[#dfe6e6] pb-3">
          <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#147b78]">
            Show your work
          </p>
          <h3 className="mt-1 font-serif text-[25px] text-[#1a303b]">Line-item review</h3>
          <p className="mt-1 max-w-3xl text-[11px] leading-relaxed text-slate-500">
            Every amount is classified before reconciliation. Subtotals, taxes, totals, and payment
            checkpoints are checked separately—not counted as new charges.
          </p>
        </div>
        <LedgerTable rows={analysis.rows} />
        <div className="grid gap-3 sm:grid-cols-2">
          {analysis.ledger.reconciliations.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-4 ${item.status === "mismatch" ? "border-rose-200 bg-rose-50" : item.status === "rounding" ? "border-amber-200 bg-amber-50" : "border-[#dce9e4] bg-[#f3f8f5]"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <h4 className="text-[12px] font-semibold text-[#263640]">{item.label}</h4>
                <span className="text-[9px] font-extrabold uppercase tracking-wide">
                  {item.status === "match" ? "Matches" : item.status}
                </span>
              </div>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{item.detail}</p>
              <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[10px] tabular-nums">
                <div>
                  <p className="font-sans text-[8px] uppercase tracking-wide text-slate-400">
                    Expected
                  </p>
                  {money(item.expectedCents)}
                </div>
                <div>
                  <p className="font-sans text-[8px] uppercase tracking-wide text-slate-400">
                    Observed
                  </p>
                  {money(item.actualCents)}
                </div>
                <div>
                  <p className="font-sans text-[8px] uppercase tracking-wide text-slate-400">
                    Difference
                  </p>
                  {money(item.deltaCents)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-5 rounded-2xl border border-[#d6dfd9] bg-[#e8eee9] p-5 sm:grid-cols-[minmax(0,1fr)_240px] sm:p-7">
        <div>
          <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#147b78]">
            Your next move
          </p>
          <h3 className="mt-1 font-serif text-[25px] text-[#1a303b]">
            Questions to ask before you sign
          </h3>
          {analysis.ai?.status === "done" && analysis.ai.summary ? (
            <p className="mt-3 rounded-lg border border-violet-100 bg-violet-50 px-3 py-3 text-[11px] leading-relaxed text-violet-950">
              {analysis.ai.summary}
            </p>
          ) : null}
          {analysis.ai?.status === "unavailable" ? (
            <p className="mt-3 text-[10px] text-slate-500">{analysis.ai.message}</p>
          ) : null}
          {analysis.questions.length ? (
            <ol className="mt-4 space-y-3">
              {analysis.questions.map((question, index) => (
                <li
                  key={question}
                  className="flex gap-3 text-[12px] leading-relaxed text-[#394a51]"
                >
                  <span className="font-mono text-[10px] font-bold text-[#147b78]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{question}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-[11px] text-slate-500">
              No follow-up questions were generated from the current findings.
            </p>
          )}
        </div>
        <aside className="border-t border-[#dce5e1] pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <span className="inline-flex rounded-full border border-[#d7e4df] bg-white px-3 py-1 text-[9px] font-bold uppercase tracking-[.12em] text-[#55736b]">
            Private · browser-local
          </span>
          <p className="mt-3 text-[10px] leading-relaxed text-slate-500">
            QuoteCheck is a document-reading aid, not legal, financial, construction, or
            professional inspection advice. Verify important findings against the original signed
            document.
          </p>
          <p className="mt-3 border-t border-[#dce5e1] pt-3 text-[10px] leading-relaxed text-slate-500">
            <ShieldAlert className="mr-1 inline h-3.5 w-3.5" />
            AI review is not enabled in this free release. Standard analysis, OCR, and report
            generation stay on this device.
          </p>
        </aside>
      </section>
    </section>
  );
}
