"use client";

import { ChangeEvent, useMemo, useState } from "react";
import { analyzeQuoteText, dollars, QuoteReview } from "@/lib/quote-parser";

export default function Home() {
  const [review, setReview] = useState<QuoteReview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [manualText, setManualText] = useState("");

  async function extractPdf(file: File) {
    setBusy(true); setError(""); setFileName(file.name);
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
      const data = new Uint8Array(await file.arrayBuffer());
      const pdf = await pdfjs.getDocument({ data }).promise;
      const pages: string[] = [];
      for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
        const page = await pdf.getPage(pageNo);
        const content = await page.getTextContent();
        const rows = new Map<number, { x: number; text: string }[]>();
        for (const raw of content.items) {
          if (typeof raw !== "object" || raw === null || !("str" in raw)) continue;
          const item = raw as { str: string; transform?: number[] };
          const value = item.str.trim();
          if (!value) continue;
          const x = item.transform?.[4] ?? 0;
          const y = Math.round((item.transform?.[5] ?? 0) / 2) * 2;
          const row = rows.get(y) ?? [];
          row.push({ x, text: value });
          rows.set(y, row);
        }
        const pageLines = [...rows.entries()]
          .sort((a, b) => b[0] - a[0])
          .map(([, row]) => row.sort((a, b) => a.x - b.x).map(part => part.text).join(" "));
        pages.push(pageLines.join("\\n"));
      }
      const extracted = pages.map((p, i) => `PAGE ${i + 1}\n${p}`).join("\n\n");
      setManualText(extracted);
      setReview(analyzeQuoteText(extracted));
      if (!extracted.trim()) setError("This PDF appears to contain scanned images rather than selectable text. OCR support is the next extraction step; you can paste the quote text below for now.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read this PDF.");
    } finally { setBusy(false); }
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") { setError("Please choose a PDF file."); return; }
      void extractPdf(file);
    }
  }

  const totals = useMemo(() => {
    if (!review) return null;
    const charges = review.findings.filter(x => x.kind === "charge").reduce((sum, x) => sum + x.amount, 0);
    const subtotals = review.findings.filter(x => x.kind === "subtotal");
    const taxes = review.findings.filter(x => x.kind === "tax");
    const payment = review.findings.filter(x => x.kind === "payment").reduce((sum, x) => sum + x.amount, 0);
    return { charges, subtotalRows: subtotals, taxes, payment };
  }, [review]);

  function runReview() { const next = analyzeQuoteText(manualText); setReview(next); setError(""); }
  const fmtDiff = review?.printedTotal !== null && review?.printedTotal !== undefined && totals
    ? Math.round((review.printedTotal - (totals.charges + totals.taxes.reduce((s, x) => s + x.amount, 0))) * 100) / 100
    : null;

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark">Q</span> quotecheck</a><span className="top-note">Independent quote review</span></header>
    <section className="hero">
      <div className="eyebrow"><span className="dot"/> KNOW WHAT YOU’RE SIGNING</div>
      <h1>A second set of eyes<br/><em>on every estimate.</em></h1>
      <p className="hero-copy">Upload a contractor quote. QuoteCheck organizes the numbers, highlights inconsistencies, and helps you understand what deserves a closer look.</p>
    </section>
    <section className="workspace">
      <div className="upload-card">
        <div className="section-kicker">01 / ADD YOUR ESTIMATE</div>
        <label className="dropzone">
          <input type="file" accept="application/pdf,.pdf" onChange={onFile} />
          <span className="upload-icon">↑</span>
          <strong>{busy ? "Reading your PDF…" : fileName || "Drop your PDF here"}</strong>
          <span className="muted">{busy ? "Extracting selectable text" : "or click to browse · PDF files"}</span>
        </label>
        <div className="or-line"><span>OR PASTE QUOTE TEXT</span></div>
        <textarea value={manualText} onChange={e => setManualText(e.target.value)} placeholder={"Paste estimate text here…\n\nExample:\nMaterials subtotal $7,975.45\nLabor subtotal $6,875.20\nProject total $17,550.19"} />
        <button className="primary" onClick={runReview} disabled={!manualText.trim() || busy}>{busy ? "Working…" : "Review this estimate"} <span>→</span></button>
        {error && <p className="error">{error}</p>}
        <p className="privacy">Your review runs in this browser. This starter version does not upload documents to a server.</p>
      </div>
      <div className="results">
        <div className="section-kicker">02 / REVIEW SUMMARY</div>
        {!review ? <div className="empty-state"><div className="document-icon">▤</div><h2>Your review will appear here.</h2><p>Start with a PDF or paste the estimate text. We’ll pull out the visible amounts and flag possible reconciliation issues.</p><div className="empty-rule"/></div> :
        <div className="review-content">
          <div className="result-heading"><div><span className="status-label">DOCUMENT READ</span><h2>Numbers at a glance</h2></div><span className="count">{review.findings.length} amounts found</span></div>
          <div className="metrics">
            <div className="metric"><span>Printed project total</span><strong>{dollars(review.printedTotal)}</strong></div>
            <div className="metric"><span>Last detected subtotal</span><strong>{dollars(review.subtotal)}</strong></div>
            <div className="metric"><span>Detected tax</span><strong>{dollars(review.tax)}</strong></div>
          </div>
          {fmtDiff !== null && <div className={Math.abs(fmtDiff) <= 0.01 ? "notice good" : "notice warning"}><strong>{Math.abs(fmtDiff) <= 0.01 ? "Initial arithmetic check" : "Needs reconciliation"}</strong><span>{Math.abs(fmtDiff) <= 0.01 ? "The detected charge lines plus tax match the printed total within one cent." : `Detected charge lines plus tax differ from the printed total by ${dollars(fmtDiff)}. This is a screening result, not a final verdict.`}</span></div>}
          <h3>Extracted amounts</h3>
          <div className="amount-list">{review.findings.map((item, i) => <div className="amount-row" key={i}><span><b>{item.label}</b><small>{item.kind.replace("-", " ")} · {item.line.slice(0, 100)}</small></span><strong>{dollars(item.amount)}</strong></div>)}</div>
          {totals && totals.payment > 0 && <div className="notice info"><strong>Payment schedule detected</strong><span>{dollars(totals.payment)} in payment/deposit rows are shown separately and are not added to project cost.</span></div>}
          <p className="disclaimer">Automated extraction can misread tables, columns, and scanned documents. Verify every amount against the original quote. This first build does not yet provide OCR or AI-generated contract interpretation.</p>
        </div>}
      </div>
    </section>
    <footer><span>QUOTEcheck</span><span>Clear numbers. Better decisions.</span><span>Early build · Free to use</span></footer>
  </main>;
}
