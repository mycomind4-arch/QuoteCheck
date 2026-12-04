import { describe, it, expect } from "vitest";
import { extractJson, locateQuote, norm, summaryIsGrounded, verifyAi } from "../lib/ai-verify";
import type { PageText } from "../lib/types";

const pages: PageText[] = [
  { page: 1, ocr: false, lines: ["ACME ROOFING", "Tear-off  $2,000.00", "Total  $10,000.00"] },
  { page: 2, ocr: false, lines: ["Contractor is not responsible for pre-existing", "water damage discovered during the work.", "Homeowner to provide access to attic and electrical panel."] },
];

describe("quote verification (the anti-hallucination gate)", () => {
  it("verifies an exact quote and reports the right page", () => {
    expect(locateQuote("Homeowner to provide access to attic and electrical panel.", pages)).toBe(2);
  });
  it("is robust to case, punctuation and line breaks", () => {
    expect(locateQuote("CONTRACTOR IS NOT RESPONSIBLE for pre-existing water damage discovered during the work", pages)).toBe(2);
  });
  it("REJECTS a paraphrase that never appears in the document", () => {
    expect(locateQuote("The contractor disclaims liability for any pre-existing moisture problems", pages)).toBeNull();
  });
  it("REJECTS an invented quote", () => {
    expect(locateQuote("All work includes a lifetime transferable warranty on labor", pages)).toBeNull();
  });
  it("REJECTS quotes too short to be meaningful", () => {
    expect(locateQuote("the", pages)).toBeNull();
    expect(locateQuote("Total", pages)).toBeNull();
  });
  it("does not stitch words across pages into a fake quote", () => {
    expect(locateQuote("Total $10,000.00 Contractor is not responsible", pages)).toBeNull();
  });
});

describe("verifyAi", () => {
  const good = { title: "Pre-existing damage carved out", kind: "exclusion", severity: "high", quote: "Contractor is not responsible for pre-existing water damage discovered during the work.", why: "You would pay to fix rot found mid-job.", ask: "What is the price per sheet?" };
  it("keeps verified findings and attaches the verified page", () => {
    const r = verifyAi({ findings: [good], questions: ["Q1?"], summary: "ok" }, pages, "m", []);
    expect(r.findings).toHaveLength(1);
    expect(r.findings[0].page).toBe(2);
    expect(r.rejected).toBe(0);
  });
  it("drops fabricated findings and counts them", () => {
    const fake = { ...good, title: "Fake", quote: "Customer waives all rights to a refund under any circumstance whatsoever" };
    const r = verifyAi({ findings: [good, fake] }, pages, "m", []);
    expect(r.findings).toHaveLength(1);
    expect(r.rejected).toBe(1);
  });
  it("drops findings missing required fields", () => {
    const r = verifyAi({ findings: [{ title: "x" }, { quote: "abc" }, null, 5, "str"] }, pages, "m", []);
    expect(r.findings).toHaveLength(0);
    expect(r.rejected).toBe(5);
  });
  it("does not duplicate a finding the rule engine already produced", () => {
    const existing = [{ id: "e", kind: "exclusion", severity: "high", title: "t", why: "w", quote: "Homeowner to provide access to attic and electrical panel." }] as never;
    const dup = { ...good, quote: "Homeowner to provide access to attic and electrical panel." };
    const r = verifyAi({ findings: [dup] }, pages, "m", existing);
    expect(r.findings).toHaveLength(0);
  });
  it("coerces unknown kind/severity to safe defaults instead of trusting them", () => {
    const r = verifyAi({ findings: [{ ...good, kind: "DROP TABLE", severity: "apocalyptic" }] }, pages, "m", []);
    expect(r.findings[0].kind).toBe("red_flag");
    expect(r.findings[0].severity).toBe("medium");
  });
  it("tolerates garbage input without throwing", () => {
    expect(() => verifyAi({} as never, pages, "m", [])).not.toThrow();
    expect(() => verifyAi({ findings: "nope", questions: 7 } as never, pages, "m", [])).not.toThrow();
  });
  it("caps runaway output", () => {
    const many = Array.from({ length: 200 }, () => good);
    expect(verifyAi({ findings: many }, pages, "m", []).findings.length).toBeLessThanOrEqual(25);
  });
});

describe("summary grounding (no invented dollar figures)", () => {
  const allowed = new Set([1000000, 200000]);
  it("accepts amounts from the ledger", () => expect(summaryIsGrounded("The total is $10,000.00 and tear-off $2,000.", allowed, pages)).toBe(true));
  it("accepts amounts that appear in the document", () => expect(summaryIsGrounded("Tear-off is $2,000.00.", new Set(), pages)).toBe(true));
  it("REJECTS a summary containing a made-up amount", () => expect(summaryIsGrounded("You could save about $3,500 by negotiating.", allowed, pages)).toBe(false));
  it("accepts a summary with no amounts", () => expect(summaryIsGrounded("This quote is thorough but silent on warranty.", allowed, pages)).toBe(true));
});

describe("extractJson", () => {
  it("parses clean JSON", () => expect(extractJson('{"a":1}')).toEqual({ a: 1 }));
  it("parses fenced JSON with prose around it", () => expect(extractJson('Sure!\n```json\n{"a":2}\n```\nHope that helps')).toEqual({ a: 2 }));
  it("parses JSON embedded in prose", () => expect(extractJson('Here you go: {"a":3} done')).toEqual({ a: 3 }));
  it("returns null for garbage", () => { expect(extractJson("no json here")).toBeNull(); expect(extractJson("{broken")).toBeNull(); expect(extractJson("")).toBeNull(); });
  it("norm is stable", () => expect(norm("  Hello,   WORLD! ")).toBe("hello world"));
});
