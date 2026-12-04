"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { analyzePages } from "@/lib/analyze";
import { compareQuotes } from "@/lib/compare";
import { extractPdf, textToPages, type Progress } from "@/lib/extract";
import { SAMPLES } from "@/lib/samples";
import type { Analysis, Finding } from "@/lib/types";
import { fmt } from "@/lib/money";
import { AppShell, type View } from "@/components/AppShell";
import { AnalysisPanel, type PanelTab } from "@/components/AnalysisPanel";
import { CompareSection } from "@/components/Compare";
import { DocumentViewer, type DocFocus } from "@/components/DocumentViewer";
import { Uploader } from "@/components/Uploader";
import { itemsToReview } from "@/components/metrics";
import { mergeAi, requestAiReview } from "@/lib/use-ai-review";
import { SEV } from "@/components/ui";

export default function Home() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [timings, setTimings] = useState<number[]>([]);
  const [active, setActive] = useState(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ stage: string; pct: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>("analyze");
  const [tab, setTab] = useState<PanelTab>("report");
  const [focus, setFocus] = useState<DocFocus | null>(null);
  const [tradeFocus, setTradeFocus] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const runAi = useCallback(async (index: number, base: Analysis) => {
    setAnalyses((prev) => prev.map((x, i) => (i === index ? { ...x, ai: { status: "loading" } } : x)));
    const { state, payload } = await requestAiReview(base);
    // Merge into the analysis as it was BEFORE AI, so retries never double-add findings.
    setAnalyses((prev) => prev.map((x, i) => (i === index && x.fileName === base.fileName ? mergeAi({ ...base }, state, payload) : x)));
  }, []);

  const run = useCallback(async (jobs: { name: string; get: (p: Progress) => Promise<ReturnType<typeof textToPages>> }[], append = false, skipAi = false) => {
    setBusy(true); setError(null);
    try {
      const out: Analysis[] = [];
      const times: number[] = [];
      for (let i = 0; i < jobs.length; i++) {
        const started = typeof performance !== "undefined" ? performance.now() : Date.now();
        const pages = await jobs[i].get((p) => setProgress({ stage: jobs.length > 1 ? `Quote ${i + 1}/${jobs.length}: ${p.stage}` : p.stage, pct: (i + p.pct) / jobs.length }));
        out.push(analyzePages(jobs[i].name, pages));
        times.push((typeof performance !== "undefined" ? performance.now() : Date.now()) - started);
      }
      setAnalyses((prev) => (append ? [...prev, ...out].slice(0, 4) : out));
      setTimings((prev) => (append ? [...prev, ...times].slice(0, 4) : times));
      setActive(0);
      setTab("report");
      setFocus(null);
      setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      void skipAi;
    } catch (e) {
      console.error(e);
      setError("We could not read that file. It may be password-protected or damaged. Try pasting the text instead.");
    } finally { setBusy(false); setProgress(null); }
  }, []);

  const onFiles = useCallback((files: File[]) => run(files.map((f) => ({ name: f.name, get: (p) => extractPdf(f, p) }))), [run]);
  const onPaste = useCallback((t: string) => run([{ name: "Pasted quote", get: async () => textToPages(t) }]), [run]);
  const onSample = useCallback((ids: string[]) => {
    setView(ids.length > 1 ? "compare" : "analyze");
    return run(ids.map((id) => { const s = SAMPLES.find((x) => x.id === id)!; return { name: s.name, get: async () => s.pages }; }), false);
  }, [run]);
  const reset = () => { setAnalyses([]); setTimings([]); setError(null); setFocus(null); setView("analyze"); setTab("report"); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const comparison = useMemo(() => (analyses.length > 1 ? compareQuotes(analyses) : null), [analyses]);
  const cur = analyses[active];
  const retryAi = useCallback(() => { const a = analyses[active]; if (a) void runAi(active, { ...a, ai: undefined, findings: a.findings.filter((f) => !f.ai) }); }, [analyses, active, runAi]);
  const reviewCount = useMemo(() => analyses.reduce((n, a) => n + itemsToReview(a).length, 0), [analyses]);

  useEffect(() => { document.title = cur ? `${cur.meta.vendor ?? cur.fileName} — QuoteCheck` : "QuoteCheck AI — Contractor Quote & Estimate Investigator"; }, [cur]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [view]);

  const openEvidence = useCallback((f: Finding) => {
    if (!f.quote) return;
    setFocus({ page: f.page ?? 1, text: f.quote });
  }, []);

  return (
    <AppShell view={view} onView={setView} onIndustry={(n) => { setTradeFocus(n); setView("analyze"); }} tradeFocus={tradeFocus}
      counts={{ analyses: analyses.length, review: reviewCount }}>
      <div ref={top} />

      {view === "analyze" && (analyses.length === 0 ? (
        <AnalyzeLanding busy={busy} progress={progress} error={error} onFiles={onFiles} onPaste={onPaste} onSample={onSample} tradeFocus={tradeFocus} />
      ) : (
        <section>
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="label mb-1">Analyze quote</div>
              <h1 className="text-[21px] font-semibold leading-tight tracking-tight text-ink sm:text-[25px]">
                {cur ? `${cur.meta.tradeLabel} Estimate Analysis` : "Estimate Analysis"}
              </h1>
              <p className="mt-1 truncate text-[12.5px] text-ink-mute">{cur ? `${cur.meta.vendor ?? cur.fileName}${cur.meta.project ? ` · ${cur.meta.project}` : ""}` : ""}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {timings[active] ? (
                <span className="pill bg-ok-soft text-ok">
                  <span className="h-1.5 w-1.5 rounded-full bg-ok" />Report generated in {(timings[active] / 1000).toFixed(timings[active] < 10000 ? 1 : 0)}s
                </span>
              ) : null}
              <button type="button" onClick={reset} className="focus-ring btn-quiet !py-2 !text-[12px]">New check</button>
            </div>
          </div>

          {analyses.length > 1 && (
            <div className="no-print mb-3 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Quotes in this session">
              <span className="label mr-1">Detail for</span>
              {analyses.map((a, i) => (
                <button key={`${a.fileName}-${i}`} role="tab" aria-selected={active === i} onClick={() => { setActive(i); setFocus(null); }}
                  className={`focus-ring rounded-full border px-3 py-1.5 text-[12px] font-medium transition ${active === i ? "border-brand bg-brand-soft text-brand-deep" : "border-line bg-card text-ink-soft hover:border-line-strong"}`}>
                  {a.meta.vendor ?? a.fileName}
                </button>
              ))}
            </div>
          )}

          {cur && (
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
              <div className="lg:sticky lg:top-[4.5rem]">
                <DocumentViewer a={cur} focus={focus} onClearFocus={() => setFocus(null)} />
              </div>
              <AnalysisPanel a={cur} tab={tab} onTab={setTab} onEvidence={openEvidence}
                onCompare={() => setView(analyses.length > 1 ? "compare" : "analyze")} onRetryAi={retryAi} />
            </div>
          )}

          <p className="no-print mt-5 max-w-3xl text-[11.5px] leading-relaxed text-ink-mute">
            QuoteCheck flags items worth asking about. It isn&apos;t legal or financial advice, and a flag is not a verdict on any contractor.
            This report lives in this tab only: nothing is saved to an account.
          </p>
        </section>
      ))}

      {view === "compare" && (
        <div className="space-y-4">
          {comparison ? (
            <>
              <CompareSection c={comparison} />
              <div className="rounded-xl border border-line bg-card p-4">
                <div className="label mb-2">Open one quote in the workspace</div>
                <div className="flex flex-wrap gap-2">
                  {analyses.map((a, i) => (
                    <button key={`${a.fileName}-${i}`} type="button" onClick={() => { setActive(i); setView("analyze"); setTab("report"); }}
                      className="focus-ring btn-quiet !py-2 !text-[12px]">
                      {a.meta.vendor ?? a.fileName}<span className="num text-ink-mute">{fmt(a.ledger.printedTotalCents ?? a.ledger.calculatedTotalCents)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <section id="compare" className="scroll-mt-24">
              <h1 className="text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]">Compare quotes</h1>
              <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-mute">
                Add two or more quotes and QuoteCheck lines them up: sticker price, what each one leaves out, and which bid is cheap for the wrong reason.
                {analyses.length === 1 ? " You have one quote loaded. Add another to compare." : ""}
              </p>
              <div className="mt-4 max-w-xl">
                <Uploader onFiles={onFiles} onPaste={onPaste} busy={busy} progress={progress} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {SAMPLES.map((s) => (
                  <button key={s.id} onClick={() => onSample([s.id])} disabled={busy} className="focus-ring rounded-full border border-line bg-card px-3 py-1.5 text-[12px] text-ink-soft transition hover:border-line-strong disabled:opacity-50" title={s.blurb}>{s.name}</button>
                ))}
                <button onClick={() => onSample(SAMPLES.map((s) => s.id))} disabled={busy} className="focus-ring rounded-full bg-brand px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-brand-deep disabled:opacity-50">Compare all three →</button>
              </div>
            </section>
          )}
        </div>
      )}

      {view === "reports" && <ReportsView analyses={analyses} timings={timings} onOpen={(i) => { setActive(i); setView("analyze"); setTab("report"); }} onNew={reset} />}

      {view === "dashboard" && <DashboardView analyses={analyses} reviewCount={reviewCount} onOpen={(i) => { setActive(i); setView("analyze"); setTab("report"); }} onNew={() => { setView("analyze"); }} />}

      {view === "help" && <HelpView />}
    </AppShell>
  );
}

function AnalyzeLanding({ busy, progress, error, onFiles, onPaste, onSample, tradeFocus }: {
  busy: boolean; progress: { stage: string; pct: number } | null; error: string | null;
  onFiles: (f: File[]) => void; onPaste: (t: string) => void; onSample: (ids: string[]) => void; tradeFocus: string | null;
}) {
  const trades = ["Roofing", "HVAC", "Plumbing", "Electrical", "Painting", "Flooring", "Remodels", "Windows", "Landscaping"];
  return (
    <section className="qc-landing">
      <div className="qc-hero">
        <div className="qc-hero-copy">
          <div className="qc-kicker">Contractor quote &amp; estimate investigator</div>
          <h1>The number on the quote<br className="hidden xl:block" /> is <em>never</em> the whole story.</h1>
          <p className="qc-intro">Drop in a contractor quote. QuoteCheck reconciles the math, finds what was left out, flags red flags, and writes the questions to ask. Analyzed in your browser.</p>
          <ul className="qc-proof-list">
            <li><span>✓</span> Check for exclusions</li>
            <li><span>✓</span> Find red flags</li>
            <li><span>✓</span> Compare up to 4 bids</li>
          </ul>
          <div id="supported-trades" className="qc-trades" aria-label="Supported trades">
            <div className="qc-trade-icons" aria-hidden="true"><span>⌂</span><span>❄</span><span>♨</span><span>ϟ</span><span>▰</span><span>▦</span><span>⚒</span><span>▤</span><span>♧</span></div>
            <p>Works for {trades.join(", ").toLowerCase()}.</p>
          </div>
          {tradeFocus && <p className="qc-trade-focus">Trade checks for {tradeFocus} are applied automatically when you add a quote.</p>}
          <div className="qc-upload-wrap">
            <Uploader onFiles={onFiles} onPaste={onPaste} busy={busy} progress={progress} />
            {error && <p role="alert" className="mt-3 rounded-lg border border-risk-line bg-risk-soft px-3.5 py-2.5 text-[12px] text-risk">{error}</p>}
          </div>
          <p className="qc-privacy-note">Analyzed in your browser. Nothing is uploaded unless you turn on the optional AI review, which sends quote text to Cloudflare Workers AI. Nothing is stored.</p>
          <div className="qc-sample-row">
            <span>No quote handy?</span>
            {SAMPLES.map((s) => <button key={s.id} onClick={() => onSample([s.id])} disabled={busy} title={s.blurb}>{s.name}</button>)}
            <button className="qc-sample-all" onClick={() => onSample(SAMPLES.map((s) => s.id))} disabled={busy}>Compare all three →</button>
          </div>
        </div>
        <div className="qc-hero-art" aria-label="Illustration of a contractor quote being reviewed">
          <div className="qc-blueprint"></div>
          <div className="qc-paper">
            <div className="qc-paper-title">CONTRACTOR QUOTE</div>
            <div className="qc-paper-rule"></div>
            <div className="qc-paper-lines"><i></i><i></i><i></i><i></i></div>
            <div className="qc-paper-items"><span>Subtotal</span><b>$12,500</b><span>Tax</span><b>$1,000</b><strong>Total</strong><strong className="qc-circled">$13,500</strong></div>
            <div className="qc-paper-lines lower"><i></i><i></i><i></i><i></i><i></i></div>
          </div>
          <div className="qc-pencil"></div>
          <div className="qc-sticky-note"><b>✓</b> Check the math<br/><b>✓</b> Find exclusions<br/><b>✓</b> Ask questions</div>
        </div>
      </div>
      <div id="about" className="qc-feature-grid">
        <article className="qc-feature"><div className="qc-feature-icon">▦</div><div><h2>Double-counting</h2><p>A common error: adding subtotal rows on top of the line items. QuoteCheck classifies every row first, so subtotals are checkpoints, never added.</p></div></article>
        <article className="qc-feature"><div className="qc-feature-icon">♙</div><div><h2>Local first</h2><p>Your PDF is read and analyzed on your device. Only the optional AI review sends text off-device, and only when you choose it.</p></div></article>
        <article className="qc-feature"><div className="qc-feature-icon">⌕</div><div><h2>Verbatim</h2><p>Every text finding includes the exact quote and page number, so you can verify each claim yourself. AI findings that cannot be matched word-for-word are discarded.</p></div></article>
      </div>
      <div className="qc-disclaimer"><span>!</span> QuoteCheck flags items worth asking about. It isn't legal or financial advice, and a flag is not a verdict on any contractor.</div>
      <div id="how-it-works" className="qc-how"><div className="qc-kicker">A clearer quote in three steps</div><div className="qc-how-grid"><div><b>01 / READ</b><h3>Bring your quote</h3><p>Upload a PDF or paste the text. Scanned pages can be read with OCR.</p></div><div><b>02 / RECONCILE</b><h3>Check the details</h3><p>Line items, totals, exclusions, and potential red flags are checked.</p></div><div><b>03 / ASK</b><h3>Know what to ask</h3><p>Get specific questions you can take back to the contractor.</p></div></div></div>
    </section>
  );
}

function ReportsView({ analyses, timings, onOpen, onNew }: { analyses: Analysis[]; timings: number[]; onOpen: (i: number) => void; onNew: () => void }) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="label mb-1">My reports</div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]">This session</h1>
          <p className="mt-1 text-[12.5px] text-ink-mute">Reports are held in this tab only. Close it and they are gone, by design.</p>
        </div>
        <button type="button" onClick={onNew} className="focus-ring btn-primary !py-2 !text-[12px]">Analyze a quote</button>
      </div>
      {analyses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong bg-card p-8 text-center">
          <p className="text-[14px] font-semibold text-ink">No reports yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink-mute">Add a quote and its report appears here. Nothing is uploaded, so nothing is kept.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-card">
          {analyses.map((a, i) => {
            const review = itemsToReview(a);
            const total = a.ledger.printedTotalCents ?? a.ledger.calculatedTotalCents;
            const worst = review.reduce<Finding["severity"]>((s, f) => (["critical", "high", "medium", "low"].indexOf(f.severity) < ["critical", "high", "medium", "low"].indexOf(s) ? f.severity : s), "low");
            return (
              <button key={`${a.fileName}-${i}`} type="button" onClick={() => onOpen(i)}
                className="focus-ring flex w-full flex-wrap items-center gap-3 border-b border-line px-4 py-3 text-left transition last:border-0 hover:bg-page/70">
                <span className={`h-2 w-2 shrink-0 rounded-full ${review.length ? SEV[worst].dot : "bg-ok"}`} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-ink">{a.meta.vendor ?? a.fileName}</span>
                  <span className="block truncate text-[11.5px] text-ink-mute">{a.meta.project ?? a.fileName}{timings[i] ? ` · ${(timings[i] / 1000).toFixed(1)}s` : ""}</span>
                </span>
                <span className="num text-[13px] font-semibold text-ink">{total ? fmt(total) : "—"}</span>
                <span className="pill bg-page-deep text-ink-soft">{review.length} to review</span>
                <span className="num pill bg-brand-soft text-brand-deep">{a.score.value}%</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

function DashboardView({ analyses, reviewCount, onOpen, onNew }: { analyses: Analysis[]; reviewCount: number; onOpen: (i: number) => void; onNew: () => void }) {
  const avg = analyses.length ? Math.round(analyses.reduce((n, a) => n + a.score.value, 0) / analyses.length) : null;
  return (
    <section>
      <div className="mb-4">
        <div className="label mb-1">Dashboard</div>
        <h1 className="text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]">Your quote desk</h1>
        <p className="mt-1 text-[12.5px] text-ink-mute">Everything here is computed in your browser. No account, no storage, no uploads.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Quotes analyzed" value={String(analyses.length)} sub="this session" />
        <Stat label="Items to review" value={String(reviewCount)} sub={reviewCount ? "across every quote" : "nothing flagged yet"} tone={reviewCount ? "warn" : "ok"} />
        <Stat label="Average confidence" value={avg === null ? "—" : `${avg}%`} sub={avg === null ? "no quotes yet" : "trust score across quotes"} tone="brand" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="rounded-xl border border-line bg-card">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-[13.5px] font-semibold text-ink">Recent reports</h2>
            <button type="button" onClick={onNew} className="focus-ring text-[11.5px] font-medium text-brand hover:underline">New analysis</button>
          </div>
          {analyses.length === 0 ? (
            <p className="px-4 py-6 text-center text-[12.5px] text-ink-mute">No quotes analyzed yet. Drop one in to start.</p>
          ) : (
            analyses.map((a, i) => (
              <button key={`${a.fileName}-${i}`} type="button" onClick={() => onOpen(i)} className="focus-ring flex w-full items-center gap-3 border-b border-line px-4 py-2.5 text-left transition last:border-0 hover:bg-page/70">
                <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink">{a.meta.vendor ?? a.fileName}</span>
                <span className="num text-[12px] text-ink-soft">{fmt(a.ledger.printedTotalCents ?? a.ledger.calculatedTotalCents)}</span>
                <span className="num pill bg-brand-soft text-brand-deep">{a.score.value}%</span>
              </button>
            ))
          )}
        </div>
        <div className="rounded-xl border border-line bg-card p-4">
          <div className="label mb-2">How this stays private</div>
          <ul className="space-y-2 text-[12px] leading-relaxed text-ink-soft">
            <li>PDF parsing and OCR run in your browser, not on a server.</li>
            <li>AI review is off until you turn it on, and sends text only.</li>
            <li>Reports are not saved to an account or a database.</li>
          </ul>
          <a href="/privacy" className="focus-ring mt-3 inline-block text-[11.5px] font-medium text-brand hover:underline">Read the privacy note</a>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value, sub, tone = "brand" }: { label: string; value: string; sub: string; tone?: "brand" | "ok" | "warn" }) {
  const color = tone === "ok" ? "text-ok" : tone === "warn" ? "text-warn" : "text-brand";
  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <div className="label">{label}</div>
      <div className={`num mt-1 text-[26px] font-semibold leading-none tracking-tight ${color}`}>{value}</div>
      <div className="mt-1 text-[11.5px] text-ink-mute">{sub}</div>
    </div>
  );
}

function HelpView() {
  return (
    <section className="max-w-3xl">
      <div className="label mb-1">Help &amp; resources</div>
      <h1 className="text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]">How QuoteCheck reads a quote</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
        Four checks run in order, and every finding keeps its receipt: the exact line and the page it came from.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          ["Read", "PDF.js extracts text page by page; scanned pages fall back to Tesseract OCR in your browser."],
          ["Reconcile", "Each amount is typed as charge, subtotal, tax, total, or payment before anything is summed. Subtotals are checkpoints, never charges."],
          ["Probe", "Trade-aware checks look for exclusions, allowances, missing scope, and pressure tactics, each with a verbatim quote."],
          ["Ask", "Findings become specific questions, ordered so the most expensive ambiguity comes first."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-xl border border-line bg-card p-4">
            <h2 className="text-[13px] font-semibold text-ink">{t}</h2>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">{d}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-brand-line bg-brand-soft/50 p-4">
        <h2 className="text-[13px] font-semibold text-brand-deep">About the optional AI review</h2>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
          It is off by default. When you turn it on, the extracted quote text goes to Cloudflare Workers AI and nothing is stored.
          The AI never changes the math or the score, and any AI finding that cannot be matched word-for-word to your document is discarded.
        </p>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-card p-4">
        <h2 className="text-[13px] font-semibold text-ink">Plans</h2>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
          There is nothing to buy. QuoteCheck runs free and locally, including the optional AI review. The “Pro” label in the header is reserved for a
          future plan and does not unlock anything today.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <a href="/privacy" className="focus-ring btn-quiet !py-2 !text-[12px]">Privacy note</a>
        <a href="https://github.com/mycomind4-arch/QuoteCheck" className="focus-ring btn-quiet !py-2 !text-[12px]">Source on GitHub</a>
      </div>

      <p className="mt-4 text-[11.5px] leading-relaxed text-ink-mute">
        QuoteCheck is an informational aid, not legal, financial, engineering, or construction advice. Always verify findings against the original quote and your contractor.
      </p>
    </section>
  );
}
