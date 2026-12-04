import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy — QuoteCheck AI",
  description: "How QuoteCheck processes contractor quotes and optional AI review.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-page">
      <header className="bg-shell text-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <a href="/" className="flex items-center gap-2.5 rounded-lg focus-ring" aria-label="QuoteCheck AI home">
            <img src="/brand/quotecheck-mark.png" width="28" height="28" alt="" aria-hidden="true" className="h-7 w-7 object-contain" />
            <span className="flex items-baseline gap-1.5">
              <span className="text-[17px] font-semibold tracking-tight">QuoteCheck</span>
              <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-[.08em]">AI</span>
            </span>
          </a>
          <a href="/" className="rounded-lg border border-white/20 px-3 py-1.5 text-[12px] font-medium text-white/80 transition hover:bg-white/10 hover:text-white">Back to the app</a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="label">Privacy</p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-ink sm:text-[34px]">Your quote, your choice.</h1>
        <div className="mt-6 space-y-4 rounded-xl border border-line bg-card p-5 shadow-card sm:p-7">
          {[
            ["Local analysis", "QuoteCheck reads uploaded PDFs and performs its standard arithmetic, scope, and document checks in your browser. The original PDF is not uploaded by the standard analysis flow."],
            ["Optional AI review", "AI review is off by default. If you choose “Run optional AI review,” QuoteCheck sends the extracted text and page text from your quote to Cloudflare Workers AI to generate an additional second opinion. Do not use that option for a quote you do not want shared with that service. The original PDF file is not sent by this feature."],
            ["OCR and document processing", "For scanned PDFs, OCR runs in your browser using locally hosted Tesseract.js code and English language data. PDF and OCR processing assets are served by this site."],
            ["Storage and logs", "QuoteCheck does not intentionally save quote contents to an account or database. The AI endpoint is configured not to log document text. Cloudflare may process request data as part of providing its infrastructure and AI service; review Cloudflare’s privacy terms before enabling AI review."],
            ["Limitations", "QuoteCheck is an informational analysis aid, not legal, financial, engineering, or construction advice. Always verify findings against the original quote and your contractor."],
          ].map(([h, body]) => (
            <section key={h}>
              <h2 className="text-[14px] font-semibold text-ink">{h}</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{body}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
