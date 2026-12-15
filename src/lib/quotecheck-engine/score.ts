import type { Finding, LedgerResult, TrustScore } from "./types";

/**
 * Quote clarity score: a document-review signal, not a contractor rating.
 * Missing scope detail is uncertainty, not proof of bad work or bad intent, so
 * scope-gap findings carry a separate, deliberately smaller capped deduction.
 */
const RISK_PENALTY = { critical: 22, high: 10, medium: 4, low: 1, info: 0 } as const;
const RISK_CAP = { critical: 44, high: 30, medium: 20, low: 6, info: 0 } as const;
const SCOPE_PENALTY = { critical: 3, high: 2, medium: 1, low: 0.5, info: 0 } as const;
const SCOPE_CAP = 15;

export function computeScore(findings: Finding[], ledger: LedgerResult): TrustScore {
  const risk: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  const scope: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const finding of findings) {
    if (finding.severity === "info") continue;
    if (finding.kind === "scope_gap") scope[finding.severity] += SCOPE_PENALTY[finding.severity];
    else risk[finding.severity] += RISK_PENALTY[finding.severity];
  }

  const breakdown: { label: string; delta: number }[] = [];
  let value = 100;
  for (const severity of ["critical", "high", "medium", "low"] as const) {
    const count = findings.filter(
      (finding) => finding.kind !== "scope_gap" && finding.severity === severity,
    ).length;
    if (!count) continue;
    const delta = Math.min(risk[severity], RISK_CAP[severity]);
    value -= delta;
    breakdown.push({
      label: `${count} documented ${severity}-severity risk finding${count === 1 ? "" : "s"}`,
      delta: -delta,
    });
  }

  const scopeCount = findings.filter((finding) => finding.kind === "scope_gap").length;
  if (scopeCount) {
    const delta = Math.min(
      Object.values(scope).reduce((sum, points) => sum + points, 0),
      SCOPE_CAP,
    );
    value -= delta;
    breakdown.push({
      label: `${scopeCount} scope item${scopeCount === 1 ? "" : "s"} not stated (uncertainty, not proof of exclusion)`,
      delta: -delta,
    });
  }

  if (ledger.printedTotalCents === null) {
    value -= 6;
    breakdown.push({ label: "No clear project total found", delta: -6 });
  }
  if (ledger.included.length === 0) {
    value -= 20;
    breakdown.push({ label: "No itemized charges detected", delta: -20 });
  }
  const mismatches = ledger.reconciliations.filter(
    (reconciliation) => reconciliation.status === "mismatch",
  ).length;
  if (mismatches === 0 && ledger.reconciliations.length >= 2) {
    breakdown.push({ label: "All printed totals reconcile", delta: 0 });
  }

  value = Math.max(0, Math.min(100, Math.round(value)));
  const grade = value >= 90 ? "A" : value >= 82 ? "B" : value >= 68 ? "C" : value >= 52 ? "D" : "F";
  const verdict =
    grade === "A"
      ? "The quote is clearly documented, with few material issues detected. Confirm the remaining details before signing."
      : grade === "B"
        ? "The quote is reasonably clear. A few details still need written confirmation."
        : grade === "C"
          ? "The quote has meaningful risks or unanswered scope questions. Resolve them in writing before signing."
          : grade === "D"
            ? "The quote has substantial issues or uncertainty. Get clear written answers and a corrected quote before proceeding."
            : "The quote has serious documented problems or major information gaps. Pause and resolve them before paying or signing.";
  return { value, grade, verdict, breakdown };
}
