import { describe, expect, it } from "vitest";
import { buildRows } from "../classify";
import { buildLedger } from "../ledger";
import type { PageText } from "../types";

const pages: PageText[] = [
  {
    page: 2,
    ocr: false,
    lines: [
      "Roofing work  $16,212.65",
      "Sales Tax (8.25%)  $1,337.54",
      "PROJECT TOTAL  $17,550.19",
      "Deposit upon signed contract 30%  $5,265.06 Upon signing",
      "Materials delivery / job start 40%  $7,020.08",
      "Final payment upon completion 30%  $5,265.06",
      "This proposal and the required deposit constitute a binding contract. Apex Roofing Solutions carries general liability insurance of  $2,000,000.00",
    ],
  },
];

describe("legacy Apex classification regressions", () => {
  const rows = buildRows(pages);
  const ledger = buildLedger(rows);
  it("does not count an insurance policy limit as a payment", () => {
    const insurance = rows.find((row) => row.evidence.text.includes("general liability insurance"));
    expect(insurance?.type).toBe("informational");
    expect(ledger.payments.some((row) => row.cents === 200000000)).toBe(false);
  });
  it("recognizes materials delivery / job start as a staged payment", () => {
    const milestone = rows.find((row) =>
      row.evidence.text.includes("Materials delivery / job start"),
    );
    expect(milestone?.type).toBe("payment");
    expect(ledger.payments.some((row) => row.cents === 702008)).toBe(true);
  });
  it("reconciles the Apex total and one-cent schedule difference", () => {
    expect(ledger.pretaxCents).toBe(1621265);
    expect(ledger.taxCents).toBe(133754);
    expect(ledger.calculatedTotalCents).toBe(1755019);
    expect(ledger.printedTotalCents).toBe(1755019);
    expect(ledger.paymentScheduleCents).toBe(1755020);
    expect(ledger.reconciliations.find((row) => row.id === "payment-schedule")?.status).toBe(
      "rounding",
    );
  });
});
