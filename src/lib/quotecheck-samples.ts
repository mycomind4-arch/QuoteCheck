import { analyzePages } from "./quotecheck-engine/analyze";
import { SAMPLES } from "./quotecheck-engine/samples";
import type { Analysis } from "./quotecheck-engine/types";

export type Sample = {
  id: string;
  trade: string;
  name: string;
  total: number;
  scope: string;
  findingCount: number;
  analysis: Analysis;
};

export const MAX_QUOTES = 4;

export function validateFiles(files: readonly { name: string }[]): string | null {
  if (files.length > MAX_QUOTES) return "Add up to four quotes at a time.";
  if (files.some((file) => !file.name.toLowerCase().endsWith(".pdf")))
    return "Please choose PDF files only.";
  return null;
}

/**
 * Every public sample runs through the same deterministic analysis pipeline as
 * an uploaded quote. Sample figures and contractor names are fictional, but
 * report scores, ledger rows, findings, and page references are engine output.
 */
export const samples: Sample[] = SAMPLES.map((fixture) => {
  const analysis = analyzePages(`${fixture.name} — sample quote.pdf`, fixture.pages);
  const totalCents = analysis.ledger.printedTotalCents ?? analysis.ledger.calculatedTotalCents;

  return {
    id: fixture.id === "lowball" ? "quickfix" : fixture.id === "thorough" ? "summit" : fixture.id,
    trade: fixture.id === "kitchen" ? "Kitchen remodel" : analysis.meta.tradeLabel,
    name: fixture.name,
    total: totalCents / 100,
    scope: analysis.meta.project ?? fixture.blurb,
    findingCount: analysis.findings.filter((finding) => finding.severity !== "info").length,
    analysis,
  };
});

export const sampleFlagCount = samples.reduce((sum, sample) => sum + sample.findingCount, 0);
export const trades = [...new Set(samples.map((sample) => sample.trade))];
