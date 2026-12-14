import { describe, expect, it } from "vitest";
import {
  assessMarketPrice,
  type MarketBenchmark,
  type MarketPriceRequest,
} from "../market-pricing";

const now = new Date("2026-12-13T12:00:00.000Z");
const request: MarketPriceRequest = {
  trade: "roofing",
  category: "architectural_shingles",
  unit: "square",
  postalCode: "95501",
  scopeKey: "30-year-architectural-standard-install",
  unitPriceCents: 18_000,
};
const benchmark: MarketBenchmark = {
  trade: "roofing",
  category: "architectural_shingles",
  unit: "square",
  postalCode: "95501",
  scopeKey: "30-year-architectural-standard-install",
  observedAt: "2026-11-01T00:00:00.000Z",
  sourceName: "Verified sample source",
  sourceUrl: "https://example.org/methodology",
  sampleSize: 18,
  lowCents: 14_000,
  medianCents: 17_000,
  highCents: 21_000,
};

describe("guarded market-price context", () => {
  it("does not manufacture a benchmark when none is available", () => {
    expect(assessMarketPrice(request, undefined, now)).toEqual({
      status: "unavailable",
      reason: "missing_benchmark",
    });
  });
  it("compares a like-for-like, recent, sourced, sufficiently sized benchmark", () => {
    expect(assessMarketPrice(request, benchmark, now)).toMatchObject({
      status: "comparable",
      position: "within_range",
      sampleSize: 18,
      sourceName: benchmark.sourceName,
    });
  });
  it.each([
    ["trade_mismatch", { trade: "hvac" }],
    ["category_mismatch", { category: "metal_roofing" }],
    ["unit_mismatch", { unit: "sqft" }],
    ["scope_mismatch", { scopeKey: "premium-impact-resistant-install" }],
    ["geography_mismatch", { postalCode: "90210" }],
    ["weak_sample", { sampleSize: 4 }],
    ["stale", { observedAt: "2025-01-01T00:00:00.000Z" }],
    ["invalid_source", { sourceUrl: "javascript:alert(1)" }],
  ] as const)("refuses an incomparable benchmark (%s)", (reason, patch) => {
    expect(assessMarketPrice(request, { ...benchmark, ...patch }, now)).toEqual({
      status: "unavailable",
      reason,
    });
  });
  it("labels below and above the observed range without calling either fair or unfair", () => {
    expect(assessMarketPrice({ ...request, unitPriceCents: 13_000 }, benchmark, now)).toMatchObject(
      { position: "below_range" },
    );
    expect(assessMarketPrice({ ...request, unitPriceCents: 22_000 }, benchmark, now)).toMatchObject(
      { position: "above_range" },
    );
  });
});
