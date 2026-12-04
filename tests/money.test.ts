import { describe, it, expect } from "vitest";
import { findMoney, parseCents, fmt } from "../lib/money";

const one = (s: string) => findMoney(s).map((m) => m.cents);

describe("money parsing (a 1000x error here would be catastrophic)", () => {
  const cases: [string, number[]][] = [
    ["$6,000", [600000]], ["$12,500", [1250000]], ["$850", [85000]], ["$1,234.56", [123456]],
    ["$1234.56", [123456]], ["$5", [500]], ["$0.99", [99]], ["$1,000,000", [100000000]],
    ["$1,234,567.89", [123456789]], ["1,200.00", [120000]], ["875.00", [87500]],
    ["Deposit of $6,000 due at signing", [600000]], ["Pay $12,500 now", [1250000]],
    ["30 x $145.00  $4,350.00", [14500, 435000]], ["Cost 3 x $45.50 = $136.50", [4550, 13650]],
    ["Discount  -$600.00", [-60000]], ["Credit (1,250.00)", [-125000]], ["$ 1,200", [120000]],
  ];
  for (const [input, want] of cases) it(`${JSON.stringify(input)} -> ${JSON.stringify(want)}`, () => expect(one(input)).toEqual(want));

  const notMoney = ["2,400 sq ft", "30 squares", "License 998877", "Quote # RQ-2026-88421", "Call 555-123-4567", "Year 2026", "10 year warranty", "8.25%", "ZIP 94110", "Page 2 of 3"];
  for (const input of notMoney) it(`ignores ${JSON.stringify(input)}`, () => expect(one(input)).toEqual([]));

  it("fmt round-trips", () => { expect(fmt(600000)).toBe("$6,000.00"); expect(parseCents("$6,000")).toBe(600000); });
});
