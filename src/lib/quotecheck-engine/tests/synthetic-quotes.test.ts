import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { analyzePages } from "../analyze";
import { compareQuotes } from "../compare";
import type { Analysis, PageText } from "../types";

const fixtureNames = [
  "01-clean-hvac",
  "02-duplicate-roofing",
  "03-math-mismatch-plumbing",
  "04-vague-remodel",
  "05-frontloaded-electrical",
  "06-exclusions-painting",
  "07-quantity-unit-flooring",
  "08-change-order-landscape",
  "09-warranty-window",
  "10-missing-total-general",
];

async function analyzePdfFixture(name: string): Promise<Analysis> {
  const bytes = new Uint8Array(await readFile(`qa/synthetic-quotes/${name}.pdf`));
  const document = await pdfjs.getDocument({
    data: bytes,
    disableFontFace: true,
    useSystemFonts: true,
  }).promise;
  try {
    const pages: PageText[] = [];
    for (let pageNo = 1; pageNo <= document.numPages; pageNo++) {
      const page = await document.getPage(pageNo);
      const content = await page.getTextContent();
      const lines = content.items
        .filter((item): item is typeof item & { str: string } => "str" in item)
        .map((item) => item.str.trim())
        .filter(Boolean);
      pages.push({ page: pageNo, lines, ocr: false });
    }
    return analyzePages(`${name}.pdf`, pages);
  } finally {
    await document.destroy();
  }
}

describe("10 synthetic PDF quote QA", () => {
  it("extracts all ten generated PDFs with PDF.js and analyzes them with the production engine", async () => {
    const analyses: Analysis[] = [];
    for (const name of fixtureNames) analyses.push(await analyzePdfFixture(name));

    expect(analyses).toHaveLength(10);
    expect(analyses.every((result) => result.pages.length > 0)).toBe(true);
    // A clean, reconciled quote should not be graded like one with a critical
    // front-loaded payment merely because routine scope details are unstated.
    expect(analyses[0]!.score.value).toBeGreaterThanOrEqual(82);
    expect(analyses[4]!.score.value).toBeLessThan(analyses[0]!.score.value - 10);
    expect(
      analyses[4]!.score.breakdown.some((item) => item.label.includes("critical-severity")),
    ).toBe(true);
    expect(analyses.every((result) => result.rows.length > 0)).toBe(true);
    expect(
      analyses[1]?.findings.some((finding) => finding.title.includes("Possible duplicate charge")),
    ).toBe(true);
    expect(
      analyses[2]?.findings.some((finding) => finding.title.includes("does not reconcile")),
    ).toBe(true);
    expect(
      analyses[4]?.findings.some((finding) =>
        finding.title.includes("80% of the project price is due at signing"),
      ),
    ).toBe(true);
    expect(
      analyses[7]?.findings.some(
        (finding) => finding.title === "Uncontrolled change-order pricing",
      ),
    ).toBe(true);
    expect(
      analyses[7]?.findings.some((finding) =>
        finding.title.includes("Final plant selection by owner"),
      ),
    ).toBe(false);
    expect(
      analyses[9]?.findings.some((finding) => finding.title === "No printed project total"),
    ).toBe(true);

    const report = analyses.map((result) => ({
      quote: result.fileName,
      vendor: result.meta.vendor,
      total: (result.ledger.printedTotalCents ?? result.ledger.calculatedTotalCents) / 100,
      score: result.score.value,
      grade: result.score.grade,
      rows: result.rows.length,
      findings: result.findings.map((finding) => `${finding.severity}: ${finding.title}`),
      reconciliation: result.ledger.reconciliations.map((item) => `${item.label}: ${item.status}`),
    }));
    console.log("SYNTHETIC_QUOTE_QA_REPORT", JSON.stringify(report, null, 2));

    // The live UI accepts at most four PDFs per run. Exercise the same comparison path in batches.
    const batches = [analyses.slice(0, 4), analyses.slice(4, 8), analyses.slice(8, 10)];
    const comparisons = batches.map((batch) => compareQuotes(batch));
    expect(comparisons.map((comparison) => comparison.bids.length)).toEqual([4, 4, 2]);
    expect(
      comparisons.every((comparison) => comparison.bids.every((bid) => bid.totalCents > 0)),
    ).toBe(true);
    console.log(
      "SYNTHETIC_QUOTE_BATCH_COMPARISONS",
      JSON.stringify(
        comparisons.map((c) => ({
          headline: c.headline,
          bids: c.bids.map((bid) => ({
            name: bid.name,
            total: bid.totalCents / 100,
            score: bid.score,
            grade: bid.grade,
          })),
          insights: c.insights,
        })),
        null,
        2,
      ),
    );
  }, 60_000);
});
