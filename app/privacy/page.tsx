import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy — QuoteCheck",
  description: "How QuoteCheck processes contractor quotes and optional AI review.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16 text-ink">
      <a href="/" className="text-sm underline underline-offset-4">← Back to QuoteCheck</a>
      <p className="eyebrow mt-10">Privacy</p>
      <h1 className="mt-3 font-display text-4xl font-semibold">Your quote, your choice.</h1>
      <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-ink-soft">
        <section><h2 className="font-semibold text-ink">Local analysis</h2><p>QuoteCheck reads uploaded PDFs and performs its standard arithmetic, scope, and document checks in your browser. The original PDF is not uploaded by the standard analysis flow.</p></section>
        <section><h2 className="font-semibold text-ink">Optional AI review</h2><p>AI review is off by default. If you choose “Run optional AI review,” QuoteCheck sends the extracted text and page text from your quote to Cloudflare Workers AI to generate an additional second opinion. Do not use that option for a quote you do not want shared with that service. The original PDF file is not sent by this feature.</p></section>
        <section><h2 className="font-semibold text-ink">OCR and document processing</h2><p>For scanned PDFs, OCR runs in your browser using locally hosted Tesseract.js code and English language data. PDF and OCR processing assets are served by this site.</p></section>
        <section><h2 className="font-semibold text-ink">Storage and logs</h2><p>QuoteCheck does not intentionally save quote contents to an account or database. The AI endpoint is configured not to log document text. Cloudflare may process request data as part of providing its infrastructure and AI service; review Cloudflare’s privacy terms before enabling AI review.</p></section>
        <section><h2 className="font-semibold text-ink">Limitations</h2><p>QuoteCheck is an informational analysis aid, not legal, financial, engineering, or construction advice. Always verify findings against the original quote and your contractor.</p></section>
      </div>
    </main>
  );
}
