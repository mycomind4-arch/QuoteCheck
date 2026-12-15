import { describe, expect, it } from "vitest";
import { analyzePages } from "../analyze";
import { detectTrade } from "../findings";
import { scopeFor, TRADE_LABELS } from "../trades";
import type { TradeKey } from "../types";

const analyze = (lines: string[]) =>
  analyzePages("universal-estimate.txt", [{ page: 1, ocr: false, lines }]);

describe("universal industry profiles", () => {
  it.each([
    [
      "automotive",
      "AUTO REPAIR ESTIMATE",
      "Brake inspection and diagnostic results",
      "OEM replacement parts",
      "Labor hours and shop rate",
    ],
    [
      "commercial_services",
      "COMMERCIAL CLEANING SERVICE CONTRACT",
      "Weekly janitorial service frequency",
      "Facility service levels and areas covered",
      "Consumables and supplies provided",
    ],
    [
      "professional_services",
      "IT SERVICES STATEMENT OF WORK",
      "Software implementation consulting",
      "Project deliverables and milestones",
      "Client dependencies and acceptance criteria",
    ],
    [
      "equipment",
      "EQUIPMENT INSTALLATION PROPOSAL",
      "Industrial machinery model and configuration",
      "Delivery and commissioning",
      "Equipment warranty and maintenance support",
    ],
  ] as const)("detects %s documents and selects a matching profile", (expected, ...lines) => {
    expect(detectTrade(lines.join("\n"))).toBe(expected);
    const result = analyze([...lines, "Project Total $4,500.00"]);
    expect(result.meta.trade).toBe(expected);
    expect(result.meta.tradeLabel).toBe(TRADE_LABELS[expected]);
    expect(result.scopeAssessments.length).toBeGreaterThan(8);
  });

  it("adds profile-specific scope questions without dropping shared checks", () => {
    const auto = scopeFor("automotive");
    expect(auto.some((item) => item.key === "diagnostic_basis")).toBe(true);
    expect(auto.some((item) => item.key === "payment_terms")).toBe(true);

    const professional = scopeFor("professional_services");
    expect(professional.some((item) => item.key === "deliverables_acceptance")).toBe(true);
    expect(professional.some((item) => item.key === "change_orders")).toBe(true);
  });

  it("keeps ambiguous documents in the general profile instead of guessing", () => {
    expect(detectTrade("Estimate for work. Total $1,200.00.")).toBe("general");
    const result = analyze(["Estimate for work", "Total $1,200.00"]);
    expect(result.meta.trade).toBe("general" satisfies TradeKey);
  });

  it("does not claim that profile selection independently verifies a provider", () => {
    const result = analyze([
      "AUTO REPAIR ESTIMATE",
      "Brake diagnostic and OEM replacement parts",
      "Labor hours and shop rate",
      "Project Total $950.00",
    ]);
    expect(result.warnings.join(" ")).toMatch(/not independently verified/i);
  });
});
