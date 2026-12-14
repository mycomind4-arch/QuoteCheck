import { describe, it, expect } from "vitest";
import { analyzePages } from "../analyze";
const A = (lines: string[]) => analyzePages("t.pdf", [{ page: 1, ocr: false, lines }]);

describe("legacy real-world messiness regressions", () => {
  it("does not treat HVAC specifications and model numbers as money", () => {
    const a = A([
      "COOL AIR HVAC",
      "Carrier 3-ton 16 SEER2 heat pump, model 25HCE436A003  $6,850.00",
      "Install, 2,400 sq ft home, 14 SEER  $2,200.00",
      "Refrigerant line set 25 ft  $450.00",
      "Total  $9,500.00",
    ]);
    expect(a.ledger.pretaxCents).toBe(950000);
    expect(a.meta.trade).toBe("hvac");
  });
  it("flags a lump-sum quote without crashing", () => {
    const a = A(["Joe's Remodeling", "Complete kitchen remodel", "Total: $48,000.00"]);
    expect(a.ledger.printedTotalCents).toBe(4800000);
    expect(a.warnings.join(" ")).toMatch(/itemized/i);
  });
  it("handles no amounts and empty input", () => {
    const a = A(["We will repaint your house.", "Call us anytime."]);
    expect(a.ledger.included).toHaveLength(0);
    expect(a.score.value).toBeLessThan(80);
    expect(() => analyzePages("e.pdf", [{ page: 1, ocr: false, lines: [] }])).not.toThrow();
  });
  it("parses amount-first columns", () => {
    const a = A(["$875.00  Dumpster rental", "$312.00  Permit fee", "Total  $1,187.00"]);
    expect(a.ledger.pretaxCents).toBe(118700);
  });
  it("parses dot leaders and OCR-like spacing", () => {
    const a = A([
      "Demolition ........................ $3,200.00",
      "Framing . . . . . . . . . . . $5,100.00",
      "Total ............ $8,300.00",
    ]);
    expect(a.ledger.pretaxCents).toBe(830000);
  });
  it("counts two identical legitimate charges rather than deduplicating by amount", () => {
    const a = A([
      "Bathroom exhaust fan  $350.00",
      "Bathroom exhaust fan  $350.00",
      "Total  $700.00",
    ]);
    expect(a.ledger.pretaxCents).toBe(70000);
  });
  it("does not double count a repeated page footer subtotal", () => {
    const a = analyzePages("m.pdf", [
      {
        page: 1,
        ocr: false,
        lines: ["Siding  $6,000.00", "Trim  $2,000.00", "Subtotal  $8,000.00"],
      },
      {
        page: 2,
        ocr: false,
        lines: ["Paint  $3,000.00", "Subtotal  $3,000.00", "Total  $11,000.00"],
      },
    ]);
    expect(a.ledger.pretaxCents).toBe(1100000);
  });
  it("does not treat tax-credit text as sales tax", () => {
    const a = A([
      "Windows  $9,000.00",
      "Federal tax credit may apply up to $600.00",
      "Total  $9,000.00",
    ]);
    expect(a.ledger.taxCents).toBe(0);
    expect(a.ledger.pretaxCents).toBe(900000);
  });
  it("treats a negative parenthetical amount as a credit", () => {
    const a = A(["Cabinets  $10,000.00", "Trade credit  ($1,000.00)", "Total  $9,000.00"]);
    expect(a.ledger.pretaxCents).toBe(900000);
  });
  it("allows a complete, clean quote to earn a strong score", () => {
    const a = A([
      "Reliable Plumbing, licensed and insured, license # 12345",
      "Water heater 50 gal  $1,200.00",
      "Installation labor  $450.00",
      "Permit and inspection  $85.00",
      "Haul away and disposal of old unit included.",
      "Total  $1,735.00",
      "Workmanship warranty: 2 years. Start within 1 week, complete in 1 day. Payment due on completion. Change orders in writing. Valid for 30 days. Code upgrades, expansion tank and seismic straps included. Drywall access patch included. PEX and copper fittings.",
    ]);
    expect(a.score.value).toBeGreaterThanOrEqual(85);
    expect(a.findings.filter((f) => f.severity === "critical" || f.kind === "math")).toEqual([]);
  });
});
