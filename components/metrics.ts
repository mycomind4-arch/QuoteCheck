import type { Analysis, Finding } from "@/lib/types";

/**
 * Presentation-level readings of the deterministic engine output.
 * Nothing here changes a finding, a total, or the trust score: it only decides
 * how the four headline metrics are worded.
 */

/**
 * How strongly a finding is anchored in the document itself.
 * Verbatim quote and a page citation raise it; arithmetic is provable; AI-sourced
 * findings are verified against the text but start lower than a rule.
 */
export function confidenceOf(f: Finding): number {
  let n = 70;
  if (f.quote) n += 14;
  if (f.page) n += 8;
  if (f.kind === "math") n += 4;
  if (f.ai) n -= 6;
  return Math.max(62, Math.min(97, n));
}

export interface Reading {
  label: string;
  value: string;
  sub?: string;
  meter?: number;
  tone: "brand" | "ok" | "warn" | "risk";
}

export function itemsToReview(a: Analysis): Finding[] {
  return a.findings.filter((f) => f.severity !== "info");
}

/** Total priced exposure of the items worth acting on, and how many carry an amount. */
export function flaggedExposure(a: Analysis): { cents: number; count: number } {
  const withAmount = itemsToReview(a).filter((f) => (f.exposureCents ?? 0) > 0);
  return {
    cents: withAmount.reduce((n, f) => n + (f.exposureCents ?? 0), 0),
    count: withAmount.length,
  };
}

export function headlineMetrics(a: Analysis): Reading[] {
  const review = itemsToReview(a);
  const gaps = review.filter((f) => f.kind === "scope_gap").length;
  const pricing = review.filter((f) => f.kind === "allowance" || f.kind === "exclusion" || f.kind === "math" || f.kind === "red_flag").length;
  const worst = review.some((f) => f.severity === "critical" || f.severity === "high")
    ? "High"
    : review.some((f) => f.severity === "medium")
      ? "Medium"
      : "Low";
  const score = a.score.value;

  return [
    {
      label: "Quote confidence",
      value: `${score}%`,
      sub: `grade ${a.score.grade}`,
      meter: score,
      tone: score >= 78 ? "ok" : score >= 62 ? "warn" : "risk",
    },
    {
      label: "Scope coverage",
      value: gaps === 0 ? "Complete" : gaps <= 2 ? "Mostly complete" : `${gaps} gaps`,
      sub: gaps === 0 ? "no silent topics" : `${gaps} topic${gaps === 1 ? "" : "s"} silent`,
      meter: gaps === 0 ? 100 : gaps <= 2 ? 72 : 42,
      tone: gaps === 0 ? "ok" : gaps <= 2 ? "warn" : "risk",
    },
    {
      label: "Pricing clarity",
      value: pricing === 0 ? "Clear" : pricing <= 2 ? "Needs detail" : "Unclear",
      sub: pricing === 0 ? "no open items" : `${pricing} open item${pricing === 1 ? "" : "s"}`,
      meter: pricing === 0 ? 100 : pricing <= 2 ? 55 : 32,
      tone: pricing === 0 ? "ok" : pricing <= 2 ? "warn" : "risk",
    },
    {
      label: "Risk level",
      value: worst,
      sub: worst === "High" ? "read before signing" : worst === "Medium" ? "worth asking about" : "nothing pressing",
      meter: worst === "High" ? 86 : worst === "Medium" ? 55 : 20,
      tone: worst === "High" ? "risk" : worst === "Medium" ? "warn" : "ok",
    },
  ];
}

/** The single question that best opens the conversation with the contractor. */
export function suggestedQuestion(a: Analysis): string | null {
  const ranked = [...itemsToReview(a)].sort((x, y) => confidenceOf(y) - confidenceOf(x));
  return ranked.find((f) => f.ask)?.ask ?? a.questions[0] ?? null;
}

/** What the document pane should highlight for a finding. */
export function evidenceAnchor(f: Finding): { page: number; text: string } | null {
  if (!f.quote) return null;
  return { page: f.page ?? 1, text: f.quote };
}

export function normalizeLine(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9$.]+/g, " ").replace(/\s+/g, " ").trim();
}

/** True when a document line is part of the quoted evidence. */
export function lineMatchesQuote(line: string, quote: string): boolean {
  const l = normalizeLine(line);
  const q = normalizeLine(quote);
  if (!l || !q) return false;
  if (l.includes(q) || q.includes(l)) return true;
  const head = q.slice(0, Math.min(28, q.length));
  return head.length >= 12 && l.includes(head);
}
