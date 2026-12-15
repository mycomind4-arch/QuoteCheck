import { Check, CheckCircle2, TriangleAlert } from "lucide-react";
import { LogoMark } from "@/components/quotecheck/report";
import type { Analysis } from "@/lib/quotecheck-engine/types";

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

/** Compact preview driven by the exact same analysis object as the full sample report. */
export function HeroReport({ onOpen, analysis }: { onOpen: () => void; analysis: Analysis }) {
  const total = analysis.ledger.printedTotalCents ?? analysis.ledger.calculatedTotalCents;
  const findings = analysis.findings.filter((finding) => finding.severity !== "info");
  const critical = findings.filter((finding) => finding.severity === "critical").length;
  const high = findings.filter((finding) => finding.severity === "high").length;
  const exposure = findings.reduce(
    (sum, finding) =>
      sum + (finding.exposureCents && finding.exposureCents > 0 ? finding.exposureCents : 0),
    0,
  );
  const topFindings = findings.slice(0, 3);

  return (
    <div className="hero-stage">
      <svg className="hero-orbit" viewBox="0 0 640 560" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="hero-orbit-grad" x1="0" x2="1">
            <stop offset="0" stopColor="#3b6bff" stopOpacity="0" />
            <stop offset=".5" stopColor="#5b9bff" />
            <stop offset="1" stopColor="#8aa8ff" stopOpacity=".1" />
          </linearGradient>
          <filter id="hero-orbit-blur">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <ellipse
          cx="330"
          cy="300"
          rx="320"
          ry="120"
          transform="rotate(-24 330 300)"
          stroke="url(#hero-orbit-grad)"
          strokeWidth="3"
          filter="url(#hero-orbit-blur)"
        />
        <ellipse
          cx="330"
          cy="300"
          rx="320"
          ry="120"
          transform="rotate(-24 330 300)"
          stroke="url(#hero-orbit-grad)"
          strokeWidth="1.6"
        />
      </svg>
      <button
        type="button"
        className="hero-report"
        onClick={onOpen}
        aria-label="Open the full Apex Roofing sample report"
      >
        <div className="hr-head">
          <span className="hr-logo">
            <LogoMark size={22} /> QuoteCheck
          </span>
          <b>Analysis Report</b>
        </div>
        <div className="hr-top">
          <div className="hr-gauge">
            <svg viewBox="0 0 150 150" aria-hidden="true">
              <defs>
                <linearGradient id="hr-gauge-grad" x1="0" x2="1">
                  <stop offset="0" stopColor="#16a34a" />
                  <stop offset="1" stopColor="#4ade80" />
                </linearGradient>
              </defs>
              <circle cx="75" cy="75" r="58" fill="none" stroke="#d4dbee" strokeWidth="12" />
              <circle
                cx="75"
                cy="75"
                r="58"
                fill="none"
                stroke="url(#hr-gauge-grad)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${(analysis.score.value / 100) * 335} 365`}
                transform="rotate(-215 75 75)"
              />
            </svg>
            <div>
              <b>{analysis.score.value}%</b>
              <span>Quote Clarity Score</span>
            </div>
          </div>
          <ul>
            <li>
              {critical > 0 ? <TriangleAlert size={19} /> : <CheckCircle2 size={19} />}
              {critical > 0 ? `${critical} Critical Issues` : "No Critical Issues"}
            </li>
            <li>
              <TriangleAlert size={19} /> {findings.length} Items to Review
            </li>
            <li>
              <CheckCircle2 size={19} /> {analysis.rows.length} Amounts Classified
            </li>
          </ul>
        </div>
        <div className="hr-alert">
          <span>
            <TriangleAlert size={17} />
          </span>
          <div>
            <b>{topFindings[0]?.title ?? "No major issues detected"}</b>
            <small>
              {exposure > 0
                ? `${money(exposure)} in quantified potential exposure`
                : topFindings[0]?.page
                  ? `Source passage identified on page ${topFindings[0].page}`
                  : "Review the findings and source wording"}
            </small>
          </div>
        </div>
        <div className="hr-findings">
          <h4>Key Findings</h4>
          <ul>
            {topFindings.map((finding) => (
              <li key={finding.id}>
                <span
                  className={
                    finding.severity === "critical" || finding.severity === "high"
                      ? "hr-finding-alert"
                      : "hr-finding-neutral"
                  }
                >
                  {finding.severity === "critical" || finding.severity === "high" ? (
                    <TriangleAlert size={10} />
                  ) : (
                    <Check size={10} strokeWidth={3.5} />
                  )}
                </span>
                {finding.title}
              </li>
            ))}
          </ul>
        </div>
        <div className="hr-foot">
          <span>{analysis.meta.vendor ?? analysis.fileName}</span>
          <strong>{money(total)}</strong>
        </div>
      </button>
      <div className="hero-callout">
        <span>
          <Check size={26} strokeWidth={3} />
        </span>
        <p>
          Get the full picture.
          <br />
          Make a smarter decision.
        </p>
      </div>
      <span className="hero-footnote">Sample report. A fictional quote.</span>
    </div>
  );
}
