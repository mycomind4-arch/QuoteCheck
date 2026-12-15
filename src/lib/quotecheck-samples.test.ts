import { describe, expect, it } from "vitest";
import { MAX_QUOTES, samples, validateFiles } from "./quotecheck-samples";
describe("Quote limits and sample arithmetic", () => {
  it("accepts four quotes for comparison", () => {
    expect(MAX_QUOTES).toBe(4);
    expect(validateFiles(Array.from({ length: 4 }, () => ({ name: "quote.pdf" })))).toBeNull();
  });
  it("rejects more than four quotes", () => {
    expect(validateFiles(Array.from({ length: 5 }, () => ({ name: "quote.pdf" })))).toBe(
      "Add up to four quotes at a time.",
    );
  });
  it("accepts PDFs and rejects photos", () => {
    expect(validateFiles([{ name: "quote.PDF" }])).toBeNull();
    expect(validateFiles([{ name: "quote.jpg" }])).toBe("Please choose PDF files only.");
  });
  it("shows the same reconciled Apex total produced by the analysis engine", () => {
    const apex = samples.find((sample) => sample.id === "apex");
    expect(apex?.total).toBe(17550.19);
    expect(apex?.analysis.ledger.reconciliations.every((item) => item.status !== "mismatch")).toBe(
      true,
    );
    expect(apex?.findingCount).toBeGreaterThan(0);
  });

  it("builds every sample report from the real quote analysis pipeline", () => {
    expect(samples).toHaveLength(6);
    for (const sample of samples) {
      expect(sample.analysis.meta.vendor).toBeTruthy();
      expect(sample.analysis.rows.length).toBeGreaterThan(0);
      expect(sample.analysis.score.value).toBeGreaterThanOrEqual(0);
      expect(sample.analysis.score.value).toBeLessThanOrEqual(100);
      expect(sample.total).toBeGreaterThan(0);
    }
  });
});
