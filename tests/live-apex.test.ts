import { describe, expect, it } from "vitest";
import { buildRows } from "../lib/classify";
import { buildLedger } from "../lib/ledger";
import type { PageText } from "../lib/types";

/**
 * Regression from the live Apex Roofing PDF review:
 * - "Materials delivery / job start 40%" is a payment milestone, not a delivery fee.
 * - "$2,000,000 general liability insurance" is a policy limit, not a deposit.
 */
const pages: PageText[] = [{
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
}];

describe("live Apex Roofing classification regression", () => {
  const rows = buildRows(pages);
  const ledger = buildLedger(rows);

  it("does not count an insurance policy limit as a deposit or payment", () => {
    const insurance = rows.find((r) => r.evidence.text.includes("general liability insurance"));
    expect(insurance?.type).toBe("informational");
    expect(ledger.payments.some((r) => r.cents === 200000000)).toBe(false);
  });

  it("recognizes materials delivery / job start 40% as a staged payment", () => {
    const milestone = rows.find((r) => r.evidence.text.includes("Materials delivery / job start"));
    expect(milestone?.type).toBe("payment");
    expect(ledger.payments.some((r) => r.cents === 702008)).toBe(true);
  });

  it("reconciles the quote to $17,550.19 and the schedule to one cent", () => {
    expect(ledger.pretaxCents).toBe(1621265);
    expect(ledger.taxCents).toBe(133754);
    expect(ledger.calculatedTotalCents).toBe(1755019);
    expect(ledger.printedTotalCents).toBe(1755019);
    expect(ledger.paymentScheduleCents).toBe(1755020);
    expect(ledger.reconciliations.find((r) => r.id === "payment-schedule")?.status).toBe("rounding");
  });
});
