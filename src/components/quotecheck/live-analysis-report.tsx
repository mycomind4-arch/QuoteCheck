import { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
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
  critical: "border-rose-400/50 bg-rose-500/15 text-rose-300",
  high: "border-rose-400/50 bg-rose-500/15 text-rose-300",
  medium: "border-amber-400/50 bg-amber-400/15 text-amber-300",
  low: "border-slate-400/30 bg-slate-500/15 text-slate-300",
  info: "border-sky-400/50 bg-sky-500/15 text-sky-300",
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
  not_stated: "border-slate-400/30 bg-slate-500/15 text-slate-300",
  explicitly_excluded: "border-rose-400/50 bg-rose-500/15 text-rose-300",
  mentioned_unconfirmed: "border-amber-400/50 bg-amber-400/15 text-amber-300",
  confirmed_included: "border-emerald-400/50 bg-emerald-500/15 text-emerald-300",
};

function scoreTone(value: number) {
  return value >= 78
    ? {
        label: "Excellent",
        text: "text-emerald-400",
        pill: "from-[#1aa551] to-[#0e7a3b] border-emerald-400",
      }
    : value >= 62
      ? {
          label: "Fair",
          text: "text-amber-300",
          pill: "from-[#b7791f] to-[#8a5a12] border-amber-400",
        }
      : {
          label: "Needs review",
          text: "text-rose-400",
          pill: "from-[#c2263c] to-[#8f1a2c] border-rose-400",
        };
}

function ScoreMark({ value, grade }: { value: number; grade: string }) {
  const tone = scoreTone(value);
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative h-[190px] w-[230px]">
        <svg viewBox="0 0 230 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="qc-gauge" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#16a34a" />
              <stop offset=".55" stopColor="#2ee17a" />
              <stop offset="1" stopColor="#3b82f6" />
            </linearGradient>
            <filter id="qc-gauge-glow">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          <path
            d="M42 160 A88 88 0 1 1 188 160"
            fill="none"
            stroke="rgba(255,255,255,.1)"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M42 160 A88 88 0 1 1 188 160"
            fill="none"
            stroke="url(#qc-gauge)"
            strokeWidth="16"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={`${pct} 100`}
            filter="url(#qc-gauge-glow)"
            opacity=".8"
          />
          <path
            d="M42 160 A88 88 0 1 1 188 160"
            fill="none"
            stroke="url(#qc-gauge)"
            strokeWidth="14"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={`${pct} 100`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
          <div className="font-display text-[62px] font-extrabold leading-none tracking-tight text-white">
            {value}
            <span className="text-[34px]">%</span>
          </div>
          <div className="mt-1 font-display text-[19px] font-semibold text-white">
            Quote Clarity Score
          </div>
        </div>
      </div>
      <span
        className={`-mt-3 inline-flex items-center gap-2 rounded-full border bg-gradient-to-b px-7 py-1.5 text-[14px] font-semibold text-white shadow-[0_0_20px_rgba(34,197,94,.35)] ${tone.pill}`}
      >
        <Check className="h-4 w-4" /> {tone.label}
      </span>
      <span className="mt-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#9aa5c2]">
        Grade {grade}
      </span>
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
    <article className="group overflow-hidden rounded-2xl border border-[rgba(120,150,255,.22)] bg-[#0a1226] shadow-[0_0_30px_rgba(50,80,255,.14)] transition-shadow hover:shadow-[0_0_40px_rgba(70,100,255,.28)]">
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
          <span className="mt-2 block text-[10px] font-bold uppercase tracking-[.12em] text-[#7f8bab]">
            {kindLabels[finding.kind] ?? finding.kind.replaceAll("_", " ")}
            {finding.page ? ` · Page ${finding.page}` : ""}
          </span>
          <span className="mt-1 block text-[14px] font-semibold leading-snug text-[#f4f6fc]">
            {finding.title}
          </span>
        </span>
        {expanded ? (
          <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-[#7f8bab]" />
        ) : (
          <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-[#7f8bab]" />
        )}
      </button>
      {expanded ? (
        <div className="space-y-4 border-t border-[rgba(255,255,255,.07)] px-4 py-4 sm:px-5">
          {finding.quote ? (
            <blockquote className="rounded-r-lg border-l-[3px] border-[#5b8bff] bg-[#0f1838] px-4 py-4 text-[13px] leading-[1.75] text-[#dfe5f7]">
              <span className="mb-1 block text-[9px] font-extrabold uppercase tracking-[.14em] text-[#7f8bab]">
                Quoted from your document
              </span>
              “
              <span className="font-extrabold text-rose-400 underline decoration-rose-400 decoration-2 underline-offset-4">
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
          <p className="text-[13px] leading-[1.7] text-[#b9c2da]">
            <strong className="mr-1 text-[#eef1fb]">Why it matters.</strong>
            {finding.why}
          </p>
          {finding.kind === "scope_gap" ? (
            <p className="rounded-md border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-[11px] leading-relaxed text-sky-200">
              <strong>What this does—and does not—mean:</strong> this topic was not found in the
              text QuoteCheck read. It is not proof the work is excluded; it may appear in an
              attachment, another page, or a separate agreement. Ask the contractor to point to it
              in writing.
            </p>
          ) : null}
          {finding.kind === "math" ? (
            <p className="text-[11px] leading-relaxed text-[#9aa5c2]">
              This is an arithmetic or document-reconciliation check. It does not tell you whether
              the underlying price is high, low, or typical for your area.
            </p>
          ) : null}
          {finding.ask ? (
            <div className="flex flex-wrap items-start gap-3 rounded-xl border border-[rgba(52,211,153,.3)] bg-[#0c1a2e] p-4">
              <div className="min-w-0 flex-1">
                <span className="mb-1 block text-[9px] font-extrabold uppercase tracking-[.14em] text-[#4ade80]">
                  Ask the contractor
                </span>
                <p className="text-[12px] leading-relaxed text-[#dfe5f7]">{finding.ask}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-8 shrink-0 rounded-full border-[rgba(120,150,255,.4)] bg-transparent text-[10px] text-white"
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
    <div className="overflow-hidden rounded-xl border border-[rgba(120,150,255,.18)] bg-[#0a1226]">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 bg-[#0d1530] px-4 py-3 text-[9px] font-extrabold uppercase tracking-[.13em] text-[#9aa5c2] sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <span>Description / source</span>
        <span className="hidden sm:block">Type</span>
        <span className="text-right">Amount</span>
      </div>
      {shown.map((row) => (
        <div
          key={row.evidence.id}
          title={row.reason}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-[rgba(255,255,255,.07)] px-4 py-3 text-[11px] sm:grid-cols-[minmax(0,1fr)_auto_auto]"
        >
          <span className="min-w-0">
            <span className="block truncate font-semibold text-[#eef1fb]">{row.description}</span>
            <span className="font-mono text-[10px] text-[#7f8bab]">Page {row.evidence.page}</span>
          </span>
          <span className="hidden text-[9px] uppercase tracking-wide text-[#9aa5c2] sm:block">
            {row.type.replaceAll("_", " ")}
          </span>
          <span className="whitespace-nowrap text-right font-mono tabular-nums text-[#eef1fb]">
            {money(row.cents)}
          </span>
        </div>
      ))}
      {rows.length > 12 ? (
        <Button
          variant="ghost"
          size="sm"
          className="w-full rounded-none border-t border-[rgba(255,255,255,.07)] text-xs"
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
      className="space-y-5 rounded-2xl border border-[rgba(120,150,255,.22)] bg-[#0a1226] p-5 shadow-[0_0_30px_rgba(50,80,255,.14)] sm:p-6"
      aria-label="Price breakdown"
    >
      <div>
        <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#4f8bff]">
          Price insights
        </p>
        <h3 className="mt-1 font-display text-[25px] text-[#f4f6fc]">
          Where the quoted money goes
        </h3>
        <p className="mt-1 text-[11px] leading-relaxed text-[#9aa5c2]">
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
            className="rounded-lg border border-[rgba(120,150,255,.16)] bg-[#0d1530] px-3.5 py-3"
          >
            <p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#7f8bab]">
              {item.label}
            </p>
            <p className="mt-1 font-mono text-[17px] font-semibold tabular-nums text-[#eef1fb]">
              {item.value}
            </p>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <h4 className="mb-3 text-[11px] font-extrabold uppercase tracking-[.13em] text-[#9aa5c2]">
            Charges by category
          </h4>
          {categories.length ? (
            <ul className="space-y-3">
              {categories.map((item) => {
                const share = categoryTotal ? (item.cents / categoryTotal) * 100 : 0;
                return (
                  <li key={item.label}>
                    <div className="flex items-baseline justify-between gap-3 text-[12px]">
                      <span className="min-w-0 truncate text-[#dfe5f7]">{item.label}</span>
                      <span className="shrink-0 font-mono tabular-nums text-[#eef1fb]">
                        {money(item.cents)}{" "}
                        <span className="text-[10px] text-[#7f8bab]">{Math.round(share)}%</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#16204a]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#4f8bff] to-[#8a3ffc]"
                        style={{ width: `${Math.max(2, share)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-[12px] text-[#9aa5c2]">
              No itemized charges were detected, so there is no category breakdown.
            </p>
          )}
        </div>
        <div>
          <h4 className="mb-3 text-[11px] font-extrabold uppercase tracking-[.13em] text-[#9aa5c2]">
            Largest individual charges
          </h4>
          {largest.length ? (
            <ul className="divide-y divide-[rgba(255,255,255,.07)]">
              {largest.map((row) => (
                <li
                  key={row.evidence.id}
                  className="flex items-baseline justify-between gap-3 py-2 text-[12px]"
                >
                  <span className="min-w-0 truncate text-[#b9c2da]">{row.description}</span>
                  <span className="shrink-0 font-mono tabular-nums text-[#eef1fb]">
                    {money(row.cents)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[12px] text-[#9aa5c2]">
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
  sampleMode = false,
}: {
  analysis: Analysis;
  sourceFile?: File;
  sampleMode?: boolean;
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

  // Key findings shown at the top come from the real analysis, never from sample copy.
  const topIssues = orderedFindings.filter((f) => f.severity !== "info").slice(0, 3);
  const keyFindings: { id: string; title: string; detail: string; bad: boolean }[] = [
    ...topIssues.map((f) => ({
      id: f.id,
      title: f.title,
      detail:
        f.exposureCents && f.exposureCents > 0
          ? `Up to ${money(f.exposureCents)} in potential extra cost.`
          : f.page
            ? `Cited on page ${f.page} of your quote.`
            : "Worth confirming in writing.",
      bad: f.severity === "critical" || f.severity === "high",
    })),
  ];
  if (mismatches === 0) {
    keyFindings.push({
      id: "math-ok",
      title: "Totals reconcile",
      detail: "Line items, subtotals and the printed total agree.",
      bad: false,
    });
  }
  if (severityCounts.critical + severityCounts.high === 0) {
    keyFindings.push({
      id: "no-red-flags",
      title: "No major red flags detected",
      detail: "No critical or high-priority findings in the text we read.",
      bad: false,
    });
  }
  const verdict =
    severityCounts.critical + severityCounts.high > 0
      ? { title: "Proceed with Caution", detail: "Resolve the flagged items before committing." }
      : attentionCount > 0
        ? { title: "Looks Reasonable", detail: "Clarify the open questions in writing first." }
        : { title: "Looks Solid", detail: "Nothing notable found. Still verify the original." };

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
      className="mt-8 w-full space-y-8 rounded-[26px] bg-transparent p-3 text-[#f4f6fc] sm:p-6 lg:p-8"
      aria-label={`QuoteCheck report for ${vendor}`}
    >
      {sampleMode ? (
        <div className="rounded-xl border border-sky-400/25 bg-sky-500/[.07] px-4 py-3 text-[11px] leading-relaxed text-sky-100">
          <strong className="mr-1">Fictional sample quote.</strong>
          This report is generated by the same analysis engine used for uploaded documents. Source
          passages and page numbers refer to the reconstructed sample text; no original PDF is
          attached.
        </div>
      ) : null}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-5">
          <div className="grid h-[76px] w-[76px] shrink-0 place-items-center rounded-[22px] bg-[radial-gradient(circle,rgba(60,110,255,.45),rgba(20,30,90,.2))] shadow-[0_0_40px_rgba(60,100,255,.45)]">
            <FileText className="h-9 w-9 text-[#7aa5ff]" strokeWidth={1.6} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[.24em] text-[#4f8bff]">
              {sampleMode ? "Sample quote review" : "Independent quote review"}
            </p>
            <h2 className="mt-1 break-words font-display text-3xl font-extrabold tracking-tight text-white sm:text-[36px]">
              {analysis.meta.project ?? `${analysis.meta.tradeLabel} estimate`}
            </h2>
            <p className="mt-1 text-[13px] text-[#b9c2da]">
              {vendor}
              {analysis.meta.quoteNumber ? ` · Quote ${analysis.meta.quoteNumber}` : ""}
              {analysis.meta.date ? ` · ${analysis.meta.date}` : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!sampleMode ? (
            <Button
              variant="outline"
              size="sm"
              className="h-10 rounded-full border-[rgba(120,150,255,.45)] bg-[rgba(255,255,255,.04)] px-4 text-xs text-white hover:bg-[rgba(80,110,255,.2)]"
              onClick={() => setPdfOpen((open) => !open)}
              disabled={!sourceFile}
            >
              <FileText className="mr-1.5 h-3.5 w-3.5" />{" "}
              {pdfOpen ? "Hide original PDF" : "Open original PDF"}
            </Button>
          ) : null}
          <Button
            size="sm"
            className="h-10 rounded-full bg-gradient-to-r from-[#6d3bff] to-[#4a63ff] px-5 text-xs text-white shadow-[0_4px_22px_rgba(90,70,255,.55)] hover:opacity-95"
            onClick={downloadReport}
            disabled={exportingPdf}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" />{" "}
            {exportingPdf ? "Preparing…" : "Download report PDF"}
          </Button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)]">
        <section
          className="flex flex-col items-center justify-center rounded-[20px] border border-[rgba(120,150,255,.28)] bg-[linear-gradient(180deg,rgba(14,22,52,.88),rgba(7,12,30,.9))] p-6 shadow-[0_0_36px_rgba(50,80,255,.18)]"
          aria-label="Quote clarity score"
        >
          <ScoreMark value={analysis.score.value} grade={analysis.score.grade} />
          <p className="mt-4 max-w-[240px] text-center text-[12.5px] leading-snug text-[#d5dbee]">
            {analysis.score.verdict}
          </p>
          <p className="mt-2 max-w-[240px] text-center text-[10px] leading-snug text-[#7f8bab]">
            Document clarity and detected risk. Not a contractor rating.
          </p>
        </section>

        <section
          className="rounded-[20px] border border-[rgba(120,150,255,.28)] bg-[linear-gradient(180deg,rgba(14,22,52,.88),rgba(7,12,30,.9))] p-6 shadow-[0_0_36px_rgba(50,80,255,.18)]"
          aria-label="Key findings"
        >
          <div className="mb-3 flex items-center gap-3">
            <Scale className="h-7 w-7 text-[#9c7bff]" strokeWidth={1.7} />
            <h3 className="font-display text-[19px] font-bold text-white">Key Findings</h3>
          </div>
          <ul className="space-y-1">
            {keyFindings.map((item) => (
              <li
                key={item.id}
                className={
                  item.bad
                    ? "flex items-center gap-3.5 rounded-[10px] border border-[rgba(239,68,88,.75)] bg-[linear-gradient(90deg,rgba(150,20,40,.55),rgba(90,10,25,.45))] px-3 py-2.5 shadow-[0_0_22px_rgba(239,68,88,.3)]"
                    : "flex items-center gap-3.5 px-1 py-2.5"
                }
              >
                <span
                  className={
                    item.bad
                      ? "grid h-7 w-7 shrink-0 place-items-center text-amber-300"
                      : "grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle,#2ad06a,#119a47)] shadow-[0_0_14px_rgba(34,197,94,.55)]"
                  }
                >
                  {item.bad ? (
                    <AlertTriangle className="h-6 w-6" fill="currentColor" stroke="#1a1200" />
                  ) : (
                    <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                  )}
                </span>
                <span className="min-w-0">
                  <b
                    className={`block text-[13.5px] font-semibold ${item.bad ? "text-[#ff6b7d]" : "text-white"}`}
                  >
                    {item.title}
                  </b>
                  <span
                    className={`block text-[11.5px] ${item.bad ? "text-[#ffc4cb]" : "text-[#aab3cc]"}`}
                  >
                    {item.detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="rounded-[20px] border border-[rgba(120,150,255,.28)] bg-[linear-gradient(180deg,rgba(14,22,52,.88),rgba(7,12,30,.9))] p-6 shadow-[0_0_36px_rgba(50,80,255,.18)]"
          aria-label="Quick summary"
        >
          <div className="mb-4 flex items-center gap-3">
            <BarChart3 className="h-7 w-7 text-[#3b82f6]" strokeWidth={2} />
            <h3 className="font-display text-[19px] font-bold text-white">Quick Summary</h3>
          </div>
          <dl className="space-y-3 text-[13.5px] text-[#e5e9f6]">
            <div className="flex justify-between">
              <dt>Quoted total</dt>
              <dd className="font-bold text-white">{total ? money(total) : "Not stated"}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Pre-tax charges</dt>
              <dd className="font-bold text-white">{money(analysis.ledger.pretaxCents)}</dd>
            </div>
            <div className="flex justify-between border-t border-[rgba(255,255,255,.12)] pt-3">
              <dt>Potential exposure</dt>
              <dd
                className={`font-bold ${boundedExposureCents > 0 ? "text-[#ff6b7d]" : "text-white"}`}
              >
                {boundedExposureCents > 0 ? money(boundedExposureCents) : "Not quantified"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Items to review</dt>
              <dd className="font-bold text-white">{attentionCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Math mismatches</dt>
              <dd className={`font-bold ${mismatches > 0 ? "text-[#ff6b7d]" : "text-[#34d27a]"}`}>
                {mismatches}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Cited findings</dt>
              <dd className="font-bold text-white">
                {attentionCount > 0 ? `${evidenceCount}/${attentionCount}` : "None"}
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex items-center gap-3 rounded-[14px] border border-[rgba(150,160,255,.6)] bg-[linear-gradient(135deg,#2a2fd6,#4a2fc9)] px-3.5 py-3 shadow-[0_0_24px_rgba(90,80,255,.5)]">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[rgba(255,255,255,.4)] bg-[rgba(255,255,255,.14)]">
              <ShieldCheck className="h-5 w-5 text-white" />
            </span>
            <div className="min-w-0">
              <p className="text-[9.5px] text-[#d7d9ff]">Final verdict</p>
              <p className="text-[14px] font-bold leading-tight text-[#ffd65a]">{verdict.title}</p>
              <p className="text-[10px] text-[#e0e2ff]">{verdict.detail}</p>
            </div>
          </div>
        </section>
      </div>

      <section
        className="rounded-[20px] border border-[rgba(120,150,255,.22)] bg-[#0a1226] p-5 shadow-[0_0_30px_rgba(50,80,255,.14)] sm:p-6"
        aria-label="Score details"
      >
        <p className="max-w-3xl text-[13px] leading-[1.8] text-[#b9c2da]">
          This score weighs documented risks more heavily than missing details. A scope item marked
          “not mentioned” is an unanswered question, not proof that the work is excluded. Open each
          finding to review its source wording, understand why it matters, and ask for written
          confirmation.
        </p>
        <div className="mt-4">
          {analysis.score.breakdown.length > 0 ? (
            <div>
              <button
                type="button"
                className="text-[11px] font-bold text-[#7aa5ff] underline decoration-[#4f8bff] underline-offset-4"
                onClick={() => setScoreDetailsOpen((open) => !open)}
                aria-expanded={scoreDetailsOpen}
              >
                {scoreDetailsOpen ? "Hide score calculation" : "How this score was calculated"}
              </button>
              {scoreDetailsOpen ? (
                <div className="mt-3 space-y-2 rounded-lg bg-[#0d1530] p-3">
                  <div className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-wide text-[#9aa5c2]">
                    <span>Starting score</span>
                    <span className="font-mono">100</span>
                  </div>
                  {analysis.score.breakdown.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-start justify-between gap-4 text-[11px]"
                    >
                      <span className="text-[#b9c2da]">{item.label}</span>
                      <span
                        className={`shrink-0 font-mono font-bold ${item.delta < 0 ? "text-rose-400" : "text-emerald-400"}`}
                      >
                        {item.delta < 0 ? `${item.delta} pts` : "No deduction"}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-3 border-t border-[rgba(255,255,255,.08)] pt-2 text-[11px] font-extrabold text-[#eef1fb]">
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
        <div className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-[12px] leading-relaxed text-amber-200">
          {analysis.warnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </div>
      ) : null}

      <section
        className="rounded-2xl border border-[rgba(120,150,255,.22)] bg-[#0a1226] p-5 shadow-[0_0_30px_rgba(50,80,255,.14)] sm:p-6"
        aria-label="Scope coverage assessment"
      >
        <div className="border-b border-[rgba(255,255,255,.08)] pb-4">
          <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#4f8bff]">
            Scope coverage
          </p>
          <h3 className="mt-1 font-display text-2xl text-[#f4f6fc]">
            What the quote actually says
          </h3>
          <p className="mt-2 max-w-4xl text-[12px] leading-[1.7] text-[#b9c2da]">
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
            <article
              key={item.key}
              className="rounded-xl border border-[rgba(255,255,255,.08)] p-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h4 className="text-[12px] font-semibold text-[#eef1fb]">{item.label}</h4>
                <span
                  className={`rounded-full border px-2 py-1 text-[8px] font-extrabold uppercase tracking-wide ${scopeStatusStyles[item.status]}`}
                >
                  {scopeStatusLabels[item.status]}
                </span>
              </div>
              {item.quote ? (
                <p className="mt-2 text-[11px] leading-relaxed text-[#b9c2da]">
                  “{item.quote}”{item.page ? ` · p.${item.page}` : ""}
                </p>
              ) : (
                <p className="mt-2 text-[11px] leading-relaxed text-[#9aa5c2]">
                  No matching wording was found in the extracted text.
                </p>
              )}
              {item.quote && sourceFile ? (
                <button
                  type="button"
                  onClick={() => showScopeEvidence(item)}
                  className="mt-2 text-[10px] font-bold text-[#7aa5ff] underline underline-offset-4"
                >
                  View source passage
                </button>
              ) : null}
              {item.status !== "confirmed_included" ? (
                <p className="mt-2 text-[10px] leading-relaxed text-[#b9c2da]">{item.ask}</p>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section
        className="rounded-2xl border border-[rgba(120,150,255,.22)] bg-[#0a1226] p-5 shadow-[0_0_30px_rgba(50,80,255,.14)] sm:p-6"
        aria-label="Market price context"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#4f8bff]">
              Market-price context
            </p>
            <h3 className="mt-1 font-display text-xl text-[#f4f6fc]">
              Price reasonableness not yet assessed
            </h3>
          </div>
          <span className="rounded-full border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-amber-300">
            No verified local benchmark
          </span>
        </div>
        <p className="mt-2 max-w-4xl text-[12px] leading-[1.7] text-[#b9c2da]">
          QuoteCheck can check arithmetic, quantities, and stated unit prices. It does not yet have
          a verified, current benchmark matched to this project's location, trade, exact materials,
          unit, and scope. We will not guess whether this price is fair or inflated. A valid
          comparison needs comparable local jobs, a disclosed source, sample size, and collection
          date.
        </p>
      </section>

      {pdfOpen && sourceFile ? (
        <section className="space-y-3 rounded-xl border border-[rgba(120,150,255,.18)] bg-[#0a1226] p-4 sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#4f8bff]">
                Source evidence
              </p>
              <h3 className="mt-1 font-display text-2xl text-[#f4f6fc]">Read the original quote</h3>
              <p className="mt-1 text-[11px] text-[#9aa5c2]">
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
        <div className="flex items-end justify-between gap-3 border-b border-[rgba(255,255,255,.1)] pb-4">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#4f8bff]">
              Ranked by potential impact
            </p>
            <h3 className="mt-1 font-display text-[25px] text-[#f4f6fc]">
              What deserves your attention
            </h3>
          </div>
          <div className="flex flex-wrap justify-end gap-1.5">
            {(
              [
                [
                  "Critical",
                  severityCounts.critical,
                  "border-rose-400/50 bg-rose-500/15 text-rose-300",
                ],
                ["High", severityCounts.high, "border-orange-200 bg-orange-50 text-orange-800"],
                [
                  "Medium",
                  severityCounts.medium,
                  "border-amber-400/50 bg-amber-400/15 text-amber-300",
                ],
                ["Low", severityCounts.low, "border-slate-400/30 bg-slate-500/15 text-slate-300"],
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
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-5 text-[13px] text-emerald-200">
            <Check className="mb-2 h-5 w-5" />
            No findings were flagged by the current checks. This is not a guarantee that the quote
            is complete or correct.
          </div>
        )}
      </section>

      <PriceBreakdown analysis={analysis} />

      <section className="space-y-4">
        <div className="border-b border-[rgba(255,255,255,.08)] pb-3">
          <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#4f8bff]">
            Show your work
          </p>
          <h3 className="mt-1 font-display text-[25px] text-[#f4f6fc]">Line-item review</h3>
          <p className="mt-1 max-w-3xl text-[11px] leading-relaxed text-[#9aa5c2]">
            Every amount is classified before reconciliation. Subtotals, taxes, totals, and payment
            checkpoints are checked separately—not counted as new charges.
          </p>
        </div>
        <LedgerTable rows={analysis.rows} />
        <div className="grid gap-3 sm:grid-cols-2">
          {analysis.ledger.reconciliations.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-4 ${item.status === "mismatch" ? "border-rose-400/50 bg-rose-500/10" : item.status === "rounding" ? "border-amber-400/50 bg-amber-500/10" : "border-emerald-400/25 bg-emerald-500/[.07]"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <h4 className="text-[12px] font-semibold text-[#eef1fb]">{item.label}</h4>
                <span className="text-[9px] font-extrabold uppercase tracking-wide">
                  {item.status === "match" ? "Matches" : item.status}
                </span>
              </div>
              <p className="mt-1 text-[10px] leading-relaxed text-[#9aa5c2]">{item.detail}</p>
              <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[10px] tabular-nums">
                <div>
                  <p className="font-sans text-[8px] uppercase tracking-wide text-[#7f8bab]">
                    Expected
                  </p>
                  {money(item.expectedCents)}
                </div>
                <div>
                  <p className="font-sans text-[8px] uppercase tracking-wide text-[#7f8bab]">
                    Observed
                  </p>
                  {money(item.actualCents)}
                </div>
                <div>
                  <p className="font-sans text-[8px] uppercase tracking-wide text-[#7f8bab]">
                    Difference
                  </p>
                  {money(item.deltaCents)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-5 rounded-2xl border border-[rgba(120,150,255,.3)] bg-[linear-gradient(135deg,rgba(30,40,110,.55),rgba(14,20,52,.9))] shadow-[0_0_36px_rgba(70,90,255,.18)] p-5 sm:grid-cols-[minmax(0,1fr)_240px] sm:p-7">
        <div>
          <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#4f8bff]">
            Your next move
          </p>
          <h3 className="mt-1 font-display text-[25px] text-[#f4f6fc]">
            Questions to ask before you sign
          </h3>
          {analysis.ai?.status === "done" && analysis.ai.summary ? (
            <p className="mt-3 rounded-lg border border-violet-100 bg-violet-50 px-3 py-3 text-[11px] leading-relaxed text-violet-950">
              {analysis.ai.summary}
            </p>
          ) : null}
          {analysis.ai?.status === "unavailable" ? (
            <p className="mt-3 text-[10px] text-[#9aa5c2]">{analysis.ai.message}</p>
          ) : null}
          {analysis.questions.length ? (
            <ol className="mt-4 space-y-3">
              {analysis.questions.map((question, index) => (
                <li
                  key={question}
                  className="flex gap-3 text-[12px] leading-relaxed text-[#dfe5f7]"
                >
                  <span className="font-mono text-[10px] font-bold text-[#4f8bff]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{question}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-[11px] text-[#9aa5c2]">
              No follow-up questions were generated from the current findings.
            </p>
          )}
        </div>
        <aside className="border-t border-[rgba(255,255,255,.08)] pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <span className="inline-flex rounded-full border border-[rgba(120,150,255,.3)] bg-[#0a1226] px-3 py-1 text-[9px] font-bold uppercase tracking-[.12em] text-[#9aa5c2]">
            Private · browser-local
          </span>
          <p className="mt-3 text-[10px] leading-relaxed text-[#9aa5c2]">
            QuoteCheck is a document-reading aid, not legal, financial, construction, or
            professional inspection advice. Verify important findings against the original signed
            document.
          </p>
          <p className="mt-3 border-t border-[rgba(255,255,255,.08)] pt-3 text-[10px] leading-relaxed text-[#9aa5c2]">
            <ShieldAlert className="mr-1 inline h-3.5 w-3.5" />
            AI review is not enabled in this free release. Standard analysis, OCR, and report
            generation stay on this device.
          </p>
        </aside>
      </section>
    </section>
  );
}
