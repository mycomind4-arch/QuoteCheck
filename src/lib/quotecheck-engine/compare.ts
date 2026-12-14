/**
 * Multi-quote comparison. The lowest sticker price is not automatically the best value:
 * compare explicit exclusions and topics that the document does not mention, without
 * pretending that an unflagged topic is confirmed as included.
 */
import type { Analysis, Finding } from "./types";

export interface CompareRow {
  key: string;
  label: string;
  /** Per-quote document status. "addressed" means no matching gap/exclusion was detected,
   * not that the work is proven to be included. The UI must label it "Not flagged". */
  cells: { state: "addressed" | "missing" | "excluded"; finding?: Finding }[];
}

export interface BidSummary {
  index: number;
  name: string;
  totalCents: number;
  grade: string;
  score: number;
  critical: number;
  high: number;
  exclusions: number;
  gaps: number;
}

export interface Comparison {
  bids: BidSummary[];
  /** False when uploaded quotes cover different trades and must not be ranked. */
  sameTrade: boolean;
  rows: CompareRow[];
  headline: string;
  lowestStickerIdx: number;
  bestValueIdx: number;
  /** Index of a low-priced bid with materially more scope uncertainty, else -1. */
  trapIdx: number;
  insights: string[];
}

const totalOf = (a: Analysis) => a.ledger.printedTotalCents ?? a.ledger.calculatedTotalCents;
const nameOf = (a: Analysis, i: number) =>
  a.meta.vendor ?? a.fileName.replace(/\.pdf$/i, "") ?? `Quote ${i + 1}`;

function topicFromFinding(finding: Finding): string | null {
  if (finding.kind === "scope_gap") return finding.title.replace(/^Not mentioned:\s*/i, "").trim();
  if (finding.kind === "exclusion") {
    const topic = finding.title.replace(/^(?:Excluded|Carve-out):\s*/i, "").trim();
    return topic || finding.quote?.trim() || null;
  }
  return null;
}

function topicKey(topic: string): string {
  return topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function compareQuotes(analyses: Analysis[]): Comparison {
  const bids: BidSummary[] = analyses.map((a, i) => ({
    index: i,
    name: nameOf(a, i),
    totalCents: totalOf(a),
    grade: a.score.grade,
    score: a.score.value,
    critical: a.findings.filter((f) => f.severity === "critical").length,
    high: a.findings.filter((f) => f.severity === "high").length,
    exclusions: a.findings.filter((f) => f.kind === "exclusion").length,
    gaps: a.findings.filter((f) => f.kind === "scope_gap").length,
  }));

  const trades = new Set(analyses.map((analysis) => analysis.meta.trade));
  if (trades.size > 1) {
    const labels = [...new Set(analyses.map((analysis) => analysis.meta.tradeLabel))];
    return {
      bids,
      sameTrade: false,
      rows: [],
      headline: `These quotes cover different trades (${labels.join(", ")}). They cannot be meaningfully ranked against one another.`,
      lowestStickerIdx: -1,
      bestValueIdx: -1,
      trapIdx: -1,
      insights: [
        "Upload quotes for the same type of work before comparing totals or scope coverage.",
      ],
    };
  }

  // Preserve the actual finding behind each topic so the matrix can show its source/page.
  const topics = new Map<string, string>();
  for (const analysis of analyses) {
    for (const finding of analysis.findings) {
      const topic = topicFromFinding(finding);
      if (!topic) continue;
      const key = topicKey(topic);
      if (key) topics.set(key, topic);
    }
  }

  const rows: CompareRow[] = [];
  for (const [key, label] of topics) {
    const cells = analyses.map((analysis) => {
      const finding = analysis.findings.find((candidate) => {
        const topic = topicFromFinding(candidate);
        return topic !== null && topicKey(topic) === key;
      });
      if (!finding) return { state: "addressed" as const };
      return {
        state: finding.kind === "exclusion" ? ("excluded" as const) : ("missing" as const),
        finding,
      };
    });
    // Show only differences; a "not flagged" cell is not proof of inclusion.
    if (new Set(cells.map((cell) => cell.state)).size > 1) rows.push({ key, label, cells });
  }

  const severityRank = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
  rows.sort((a, b) => {
    const rank = (row: CompareRow) =>
      Math.min(
        ...row.cells.map((cell) => (cell.finding ? severityRank[cell.finding.severity] : 5)),
      );
    return rank(a) - rank(b);
  });

  let lowestStickerIdx = bids.length ? 0 : -1;
  bids.forEach((bid, index) => {
    if (
      bid.totalCents > 0 &&
      (lowestStickerIdx < 0 ||
        bids[lowestStickerIdx].totalCents <= 0 ||
        bid.totalCents < bids[lowestStickerIdx].totalCents)
    )
      lowestStickerIdx = index;
  });

  let bestValueIdx = bids.length ? 0 : -1;
  bids.forEach((bid, index) => {
    if (bestValueIdx < 0) return;
    const best = bids[bestValueIdx];
    if (bid.score > best.score || (bid.score === best.score && bid.totalCents < best.totalCents))
      bestValueIdx = index;
  });

  const insights: string[] = [];
  let trapIdx = -1;
  if (bids.length > 1 && lowestStickerIdx >= 0) {
    const low = bids[lowestStickerIdx];
    const otherBids = bids.filter((_, index) => index !== lowestStickerIdx);
    const lowUnclear = rows.filter((row) =>
      ["missing", "excluded"].includes(row.cells[lowestStickerIdx]?.state ?? ""),
    );
    const lowHasExplicitExclusion = rows.some(
      (row) => row.cells[lowestStickerIdx]?.state === "excluded",
    );
    if (
      lowHasExplicitExclusion ||
      lowUnclear.length >= 2 ||
      low.score + 12 < Math.max(...otherBids.map((bid) => bid.score))
    ) {
      trapIdx = lowestStickerIdx;
      insights.push(
        `${low.name} has the lowest listed total, but its quote has ${lowUnclear.length} scope item${lowUnclear.length === 1 ? "" : "s"} flagged as missing or explicitly excluded. These are clarification points, not proof of extra cost; ask for written confirmation before comparing totals.`,
      );
    }
    if (low.critical > 0)
      insights.push(
        `${low.name} also has ${low.critical} critical red flag${low.critical === 1 ? "" : "s"}.`,
      );
    const positiveTotals = bids.map((bid) => bid.totalCents).filter((amount) => amount > 0);
    if (positiveTotals.length > 1) {
      const spread = Math.max(...positiveTotals) - Math.min(...positiveTotals);
      const highest = Math.max(...positiveTotals);
      if (highest > 0 && spread / highest > 0.35)
        insights.push(
          "Listed totals differ by more than 35%. Confirm that quantities, materials, exclusions, access, and finish levels match before interpreting the price gap.",
        );
    }
  }

  const headline =
    bids.length < 2
      ? "Add a second quote to compare."
      : trapIdx >= 0
        ? `The lowest-priced quote (${bids[trapIdx].name}) leaves more scope questions unanswered.`
        : bestValueIdx === lowestStickerIdx
          ? `${bids[bestValueIdx].name} has the clearest documented scope and the lowest listed total.`
          : `${bids[bestValueIdx].name} has the strongest documented scope, though it is not the lowest-priced.`;

  return {
    bids,
    sameTrade: true,
    rows,
    headline,
    lowestStickerIdx,
    bestValueIdx,
    trapIdx,
    insights,
  };
}
