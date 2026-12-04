export type Finding = { label: string; amount: number; kind: "charge" | "subtotal" | "tax" | "total" | "payment" | "other"; line: string };
export type QuoteReview = {
  findings: Finding[];
  printedTotal: number | null;
  subtotal: number | null;
  tax: number | null;
  paymentTotal: number | null;
  text: string;
};

const money = /(?:\$\s*)?(-?\d{1,3}(?:,\d{3})*(?:\.\d{2})|-?\d+\.\d{2})/g;
const amountOf = (line: string): number | null => {
  const matches = [...line.matchAll(money)];
  if (!matches.length) return null;
  const raw = matches[matches.length - 1][0].replace(/[$,\s]/g, "");
  const value = Number(raw);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : null;
};

export function analyzeQuoteText(text: string): QuoteReview {
  const findings: Finding[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().replace(/\s+/g, " ");
    if (!line) continue;
    const amount = amountOf(line);
    if (amount === null) continue;
    const label = line.replace(money, "").replace(/[|:–—-]+$/g, "").trim() || "Unlabeled amount";
    const normalized = label.toLowerCase();
    let kind: Finding["kind"] = "charge";
    if (/payment schedule|deposit|draw|due upon|due at|balance due|installment/.test(normalized)) kind = "payment";
    else if (/project total|grand total|total contract|total price|amount due|total due/.test(normalized)) kind = "total";
    else if (/tax|sales tax/.test(normalized)) kind = "tax";
    else if (/subtotal|sub-total|materials total|labor total|labour total/.test(normalized)) kind = "subtotal";
    else if (/phone|license|licence|estimate #|quote #|page \d/.test(normalized)) kind = "other";
    findings.push({ label, amount, kind, line });
  }
  const last = (kind: Finding["kind"]) => findings.filter(x => x.kind === kind).at(-1)?.amount ?? null;
  return { findings, printedTotal: last("total"), subtotal: last("subtotal"), tax: last("tax"), paymentTotal: last("payment"), text };
}

export function dollars(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}
