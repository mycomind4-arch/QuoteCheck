import { describe, expect, it } from "vitest";
import { analyzePages } from "../analyze";
import { compareQuotes } from "../compare";

const pages = (lines: string[]) => [{ page: 1, ocr: false, lines }];

describe("bid comparison exclusion parity", () => {
  it("distinguishes an explicit exclusion from a quote where it was not flagged", () => {
    const excluded = analyzePages(
      "Low Roofing.pdf",
      pages([
        "LOW ROOFING",
        "Roof replacement shingles flashing",
        "Roof replacement  $6,500.00",
        "Total  $6,500.00",
        "Not included: debris removal and dumpster.",
      ]),
    );
    const other = analyzePages(
      "Clear Roofing.pdf",
      pages([
        "CLEAR ROOFING",
        "Roof replacement shingles flashing",
        "Roof replacement  $8,000.00",
        "Total  $8,000.00",
        "Debris removal and dumpster included in this price.",
      ]),
    );

    const comparison = compareQuotes([excluded, other]);
    expect(comparison.sameTrade).toBe(true);
    expect(
      comparison.rows.some(
        (row) =>
          row.cells[0]?.state === "explicitly_excluded" &&
          row.cells[1]?.state === "confirmed_included",
      ),
    ).toBe(true);
    expect(comparison.insights.join(" ")).toMatch(/scope topic|scope item/i);
  });

  it("does not rank quotes from different trades", () => {
    const roof = analyzePages(
      "Roof.pdf",
      pages(["Roof replacement shingles flashing", "Roofing  $8,000.00", "Total  $8,000.00"]),
    );
    const hvac = analyzePages(
      "HVAC.pdf",
      pages([
        "HVAC furnace air conditioning heat pump",
        "New HVAC system  $9,000.00",
        "Total  $9,000.00",
      ]),
    );
    const comparison = compareQuotes([roof, hvac]);
    expect(comparison.sameTrade).toBe(false);
    expect(comparison.lowestStickerIdx).toBe(-1);
    expect(comparison.bestValueIdx).toBe(-1);
    expect(comparison.rows).toHaveLength(0);
  });
});
