import { describe, it, expect } from "vitest";
import { extractJson, locateQuote, norm, summaryIsGrounded, verifyAi } from "../ai-verify";
import type { PageText } from "../types";

const pages: PageText[] = [
  { page: 1, ocr: false, lines: ["ACME ROOFING", "Tear-off  $2,000.00", "Total  $10,000.00"] },
  {
    page: 2,
    ocr: false,
    lines: [
      "Contractor is not responsible for pre-existing",
      "water damage discovered during the work.",
      "Homeowner to provide access to attic and electrical panel.",
    ],
  },
];

describe("AI evidence verification gate", () => {
  it("verifies a source quote and returns its page", () => {
    expect(locateQuote("Homeowner to provide access to attic and electrical panel.", pages)).toBe(
      2,
    );
  });
  it("tolerates case, punctuation, and line breaks", () => {
    expect(
      locateQuote(
        "CONTRACTOR IS NOT RESPONSIBLE for pre-existing water damage discovered during the work",
        pages,
      ),
    ).toBe(2);
  });
  it("rejects paraphrases, invented quotations, and short strings", () => {
    expect(
      locateQuote(
        "The contractor disclaims liability for any pre-existing moisture problems",
        pages,
      ),
    ).toBeNull();
    expect(
      locateQuote("All work includes a lifetime transferable warranty on labor", pages),
    ).toBeNull();
    expect(locateQuote("the", pages)).toBeNull();
    expect(locateQuote("Total", pages)).toBeNull();
  });
  it("never stitches evidence across different pages", () => {
    expect(locateQuote("Total $10,000.00 Contractor is not responsible", pages)).toBeNull();
  });
});

describe("verifyAi", () => {
  const good = {
    title: "Pre-existing damage carved out",
    kind: "exclusion",
    severity: "high",
    quote:
      "Contractor is not responsible for pre-existing water damage discovered during the work.",
    why: "You would pay to fix rot found mid-job.",
    ask: "What is the price per sheet?",
  };
  it("keeps verified findings and attaches the verified page", () => {
    const result = verifyAi(
      { findings: [good], questions: ["Q1?"], summary: "ok" },
      pages,
      "m",
      [],
    );
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0].page).toBe(2);
    expect(result.rejected).toBe(0);
  });
  it("drops fabricated findings and counts them", () => {
    const fake = {
      ...good,
      title: "Fake",
      quote: "Customer waives all rights to a refund under any circumstance whatsoever",
    };
    const result = verifyAi({ findings: [good, fake] }, pages, "m", []);
    expect(result.findings).toHaveLength(1);
    expect(result.rejected).toBe(1);
  });
  it("drops findings missing required fields", () => {
    const result = verifyAi(
      { findings: [{ title: "x" }, { quote: "abc" }, null, 5, "str"] },
      pages,
      "m",
      [],
    );
    expect(result.findings).toHaveLength(0);
    expect(result.rejected).toBe(5);
  });
  it("does not duplicate a finding already caught by deterministic rules", () => {
    const existing = [
      {
        id: "e",
        kind: "exclusion",
        severity: "high",
        title: "t",
        why: "w",
        quote: "Homeowner to provide access to attic and electrical panel.",
      },
    ] as never;
    const duplicate = {
      ...good,
      quote: "Homeowner to provide access to attic and electrical panel.",
    };
    expect(verifyAi({ findings: [duplicate] }, pages, "m", existing).findings).toHaveLength(0);
  });
  it("defaults unknown kind and severity safely", () => {
    const result = verifyAi(
      { findings: [{ ...good, kind: "DROP TABLE", severity: "apocalyptic" }] },
      pages,
      "m",
      [],
    );
    expect(result.findings[0]).toMatchObject({ kind: "red_flag", severity: "medium" });
  });
  it("tolerates malformed input and caps model output", () => {
    expect(() => verifyAi({} as never, pages, "m", [])).not.toThrow();
    expect(() =>
      verifyAi({ findings: "nope", questions: 7 } as never, pages, "m", []),
    ).not.toThrow();
    expect(
      verifyAi({ findings: Array.from({ length: 200 }, () => good) }, pages, "m", []).findings
        .length,
    ).toBeLessThanOrEqual(25);
  });
});

describe("summary grounding", () => {
  const allowed = new Set([1_000_000, 200_000]);
  it("accepts amounts from the ledger or source document", () => {
    expect(summaryIsGrounded("The total is $10,000.00 and tear-off $2,000.", allowed, pages)).toBe(
      true,
    );
    expect(summaryIsGrounded("Tear-off is $2,000.00.", new Set(), pages)).toBe(true);
  });
  it("rejects invented dollar figures", () => {
    expect(summaryIsGrounded("You could save about $3,500 by negotiating.", allowed, pages)).toBe(
      false,
    );
  });
  it("accepts summaries without dollar figures", () => {
    expect(summaryIsGrounded("This quote is silent on warranty.", allowed, pages)).toBe(true);
  });
});

describe("extractJson", () => {
  it("parses clean, fenced, and prose-wrapped JSON", () => {
    expect(extractJson('{"a":1}')).toEqual({ a: 1 });
    expect(extractJson('Sure!\n```json\n{"a":2}\n```\nHope that helps')).toEqual({ a: 2 });
    expect(extractJson('Here you go: {"a":3} done')).toEqual({ a: 3 });
  });
  it("returns null for malformed input and keeps normalization stable", () => {
    expect(extractJson("no json here")).toBeNull();
    expect(extractJson("{broken")).toBeNull();
    expect(extractJson("")).toBeNull();
    expect(norm("  Hello,   WORLD! ")).toBe("hello world");
  });
});
