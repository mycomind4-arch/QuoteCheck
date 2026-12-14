/**
 * Guarded market-price comparison contract.
 *
 * A price comparison is only emitted when the benchmark matches trade, item,
 * unit, scope, and postal geography; has enough observations; is recent; and
 * carries a traceable source. This module deliberately does not fetch or invent
 * benchmark data. Until a vetted data source is connected, the UI must say that
 * market reasonableness was not assessed.
 */
export interface MarketBenchmark {
  trade: string;
  category: string;
  unit: string;
  postalCode: string;
  scopeKey: string;
  observedAt: string;
  sourceName: string;
  sourceUrl: string;
  sampleSize: number;
  lowCents: number;
  medianCents: number;
  highCents: number;
}

export interface MarketPriceRequest {
  trade: string;
  category: string;
  unit: string;
  postalCode: string;
  scopeKey: string;
  unitPriceCents: number;
}

export type MarketPriceAssessment =
  | {
      status: "unavailable";
      reason:
        | "missing_benchmark"
        | "invalid_source"
        | "stale"
        | "weak_sample"
        | "trade_mismatch"
        | "category_mismatch"
        | "unit_mismatch"
        | "scope_mismatch"
        | "geography_mismatch"
        | "invalid_range";
    }
  | {
      status: "comparable";
      position: "below_range" | "within_range" | "above_range";
      unitPriceCents: number;
      lowCents: number;
      medianCents: number;
      highCents: number;
      sampleSize: number;
      observedAt: string;
      sourceName: string;
      sourceUrl: string;
    };

export const MARKET_BENCHMARK_MIN_SAMPLE = 5;
export const MARKET_BENCHMARK_MAX_AGE_DAYS = 180;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Compare only like-for-like prices. This is context, not a fair/unfair verdict. */
export function assessMarketPrice(
  request: MarketPriceRequest,
  benchmark?: MarketBenchmark,
  now = new Date(),
): MarketPriceAssessment {
  if (!benchmark) return { status: "unavailable", reason: "missing_benchmark" };
  if (!benchmark.sourceName.trim() || !/^https:\/\//i.test(benchmark.sourceUrl)) {
    return { status: "unavailable", reason: "invalid_source" };
  }
  const observed = Date.parse(benchmark.observedAt);
  if (
    !Number.isFinite(observed) ||
    observed > now.getTime() ||
    now.getTime() - observed > MARKET_BENCHMARK_MAX_AGE_DAYS * DAY_MS
  ) {
    return { status: "unavailable", reason: "stale" };
  }
  if (
    !Number.isInteger(benchmark.sampleSize) ||
    benchmark.sampleSize < MARKET_BENCHMARK_MIN_SAMPLE
  ) {
    return { status: "unavailable", reason: "weak_sample" };
  }
  if (request.trade.toLowerCase() !== benchmark.trade.toLowerCase())
    return { status: "unavailable", reason: "trade_mismatch" };
  if (request.category.toLowerCase() !== benchmark.category.toLowerCase())
    return { status: "unavailable", reason: "category_mismatch" };
  if (request.unit.toLowerCase() !== benchmark.unit.toLowerCase())
    return { status: "unavailable", reason: "unit_mismatch" };
  if (request.scopeKey !== benchmark.scopeKey)
    return { status: "unavailable", reason: "scope_mismatch" };
  if (!/^\d{5}$/.test(request.postalCode) || request.postalCode !== benchmark.postalCode) {
    return { status: "unavailable", reason: "geography_mismatch" };
  }
  if (
    ![benchmark.lowCents, benchmark.medianCents, benchmark.highCents, request.unitPriceCents].every(
      Number.isSafeInteger,
    ) ||
    benchmark.lowCents < 0 ||
    benchmark.lowCents > benchmark.medianCents ||
    benchmark.medianCents > benchmark.highCents ||
    request.unitPriceCents < 0
  ) {
    return { status: "unavailable", reason: "invalid_range" };
  }
  return {
    status: "comparable",
    position:
      request.unitPriceCents < benchmark.lowCents
        ? "below_range"
        : request.unitPriceCents > benchmark.highCents
          ? "above_range"
          : "within_range",
    unitPriceCents: request.unitPriceCents,
    lowCents: benchmark.lowCents,
    medianCents: benchmark.medianCents,
    highCents: benchmark.highCents,
    sampleSize: benchmark.sampleSize,
    observedAt: benchmark.observedAt,
    sourceName: benchmark.sourceName,
    sourceUrl: benchmark.sourceUrl,
  };
}
