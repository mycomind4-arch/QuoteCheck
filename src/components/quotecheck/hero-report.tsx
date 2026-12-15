import { Check, CheckCircle2, TriangleAlert } from "lucide-react";
import { LogoMark } from "@/components/quotecheck/report";

/**
 * Illustrative hero visual. The figures here are a fictional sample (the same
 * Apex Roofing sample used elsewhere), not real analysis output. It opens the
 * real sample report when clicked.
 */
export function HeroReport({ onOpen }: { onOpen: () => void }) {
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
                strokeDasharray="335 365"
                transform="rotate(-215 75 75)"
              />
            </svg>
            <div>
              <b>92%</b>
              <span>Trust Score</span>
            </div>
          </div>
          <ul>
            <li>
              <CheckCircle2 size={19} /> No Critical Issues
            </li>
            <li>
              <CheckCircle2 size={19} /> 3 Potential Concerns
            </li>
            <li>
              <CheckCircle2 size={19} /> 5 Opportunities
            </li>
          </ul>
        </div>
        <div className="hr-alert">
          <span>
            <TriangleAlert size={17} />
          </span>
          <div>
            <b>Hidden Fees Detected</b>
            <small>$1,250 in potential additional costs</small>
          </div>
        </div>
        <div className="hr-findings">
          <h4>Key Findings</h4>
          <ul>
            {["Pricing is competitive", "Terms are favorable", "Watch for additional charges"].map(
              (t) => (
                <li key={t}>
                  <span>
                    <Check size={10} strokeWidth={3.5} />
                  </span>
                  {t}
                </li>
              ),
            )}
          </ul>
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
