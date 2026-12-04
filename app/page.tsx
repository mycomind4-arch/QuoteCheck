"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { analyzePages } from "@/lib/analyze";
import { compareQuotes } from "@/lib/compare";
import { extractPdf, textToPages, type Progress } from "@/lib/extract";
import { SAMPLES } from "@/lib/samples";
import type { Analysis } from "@/lib/types";
import { CompareSection } from "@/components/Compare";
import { QuestionsSection, ReportHeader, SingleReport } from "@/components/Report";
import { FindingsSection } from "@/components/Findings";
import { LedgerSection } from "@/components/Ledger";
import { Uploader } from "@/components/Uploader";
import { AiPanel } from "@/components/AiPanel";
import { mergeAi, requestAiReview } from "@/lib/use-ai-review";
import { Logo } from "@/components/ui";

export default function Home() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [active, setActive] = useState(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ stage: string; pct: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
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
      for (let i = 0; i < jobs.length; i++) {
        const pages = await jobs[i].get((p) => setProgress({ stage: jobs.length > 1 ? `Quote ${i + 1}/${jobs.length}: ${p.stage}` : p.stage, pct: (i + p.pct) / jobs.length }));
        out.push(analyzePages(jobs[i].name, pages));
      }
      setAnalyses((prev) => (append ? [...prev, ...out].slice(0, 4) : out));
      setActive(0);
      setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    } catch (e) {
      console.error(e);
      setError("We could not read that file. It may be password-protected or damaged. Try pasting the text instead.");
    } finally { setBusy(false); setProgress(null); }
  }, []);

  const onFiles = useCallback((files: File[]) => run(files.map((f) => ({ name: f.name, get: (p) => extractPdf(f, p) }))), [run]);
  const onPaste = useCallback((t: string) => run([{ name: "Pasted quote", get: async () => textToPages(t) }]), [run]);
  const onSample = useCallback((ids: string[]) => run(ids.map((id) => { const s = SAMPLES.find((x) => x.id === id)!; return { name: s.name, get: async () => s.pages }; }), false), [run]);
  const reset = () => { setAnalyses([]); setError(null); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const comparison = useMemo(() => (analyses.length > 1 ? compareQuotes(analyses) : null), [analyses]);
  const cur = analyses[active];
  const retryAi = useCallback(() => { const a = analyses[active]; if (a) void runAi(active, { ...a, ai: undefined, findings: a.findings.filter((f) => !f.ai) }); }, [analyses, active, runAi]);

  useEffect(() => { document.title = cur ? `${cur.meta.vendor ?? cur.fileName} — QuoteCheck` : "QuoteCheck — know what a contractor quote really says"; }, [cur]);

  return (
    <div className="min-h-screen">
      <nav className="no-print sticky top-0 z-30 border-b border-paper-line/80 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <button onClick={reset} className="focus-ring" aria-label="QuoteCheck home"><Logo /></button>
          <div className="flex items-center gap-5 text-sm">
            <span className="hidden items-center gap-1.5 text-ink-mute sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-moss" />Private by default</span>
            {analyses.length > 0 && <button onClick={reset} className="focus-ring rounded-sm border border-ink px-4 py-1.5 font-medium transition hover:bg-ink hover:text-paper">New check</button>}
          </div>
        </div>
      </nav>

      {analyses.length === 0 ? (
        <Landing busy={busy} progress={progress} error={error} onFiles={onFiles} onPaste={onPaste} onSample={onSample} />
      ) : (
        <main ref={top} className="mx-auto w-full min-w-0 max-w-6xl px-5 py-10 sm:py-14">
          {analyses.length > 1 && (
            <div className="no-print mb-10 flex flex-wrap gap-2 border-b border-paper-line pb-4" role="tablist" aria-label="Quotes">
              <span className="eyebrow mr-2 self-center">Detail for</span>
              {analyses.map((a, i) => (
                <button key={i} role="tab" aria-selected={active === i} onClick={() => setActive(i)} className={`focus-ring rounded-full border px-4 py-1.5 text-sm transition ${active === i ? "border-ink bg-ink text-paper" : "border-paper-line bg-paper-card hover:border-ink"}`}>{a.meta.vendor ?? a.fileName}</button>
              ))}
            </div>
          )}
          {comparison && <div className="mb-20 min-w-0"><CompareSection c={comparison} /></div>}
          {cur && (comparison
            ? <div className="space-y-16"><ReportHeader a={cur} /><AiPanel a={cur} onRun={retryAi} onRetry={retryAi} /><LedgerSection a={cur} /><FindingsSection a={cur} /><QuestionsSection a={cur} /></div>
            : <SingleReport a={cur} onRetryAi={retryAi} />)}
          <div className="no-print mt-20 border-t border-ink pt-6 text-sm text-ink-mute">
            <p className="max-w-2xl">QuoteCheck flags items worth asking about. It isn't legal or financial advice, and a flag is not a verdict on any contractor.</p>
          </div>
        </main>
      )}
    </div>
  );
}

function Landing({ busy, progress, error, onFiles, onPaste, onSample }: {
  busy: boolean; progress: { stage: string; pct: number } | null; error: string | null;
  onFiles: (f: File[]) => void; onPaste: (t: string) => void; onSample: (ids: string[]) => void;
}) {
  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:items-center">
        <div className="animate-rise">
          <p className="eyebrow mb-5 flex items-center gap-2"><span className="h-px w-8 bg-pencil" />The second opinion on every contractor quote</p>
          <h1 className="font-display text-[44px] font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-[72px]">
            The number on the quote is <span className="mark italic">never the whole story.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            Drop in a contractor estimate. QuoteCheck re-adds every line, catches what was quietly left out, flags the pressure tactics, and writes the questions to ask before you sign.
          </p>
          <ul className="mt-7 grid max-w-xl gap-2.5 text-[15px]">
            {["Re-checks the arithmetic, so subtotals are never counted twice", "Quotes the exact fine print that carves scope out of your price", "Compares bids and exposes the cheap one that cut corners"].map((t) => (
              <li key={t} className="flex gap-3"><svg className="mt-1 h-4 w-4 shrink-0 text-pencil" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M4 10.5l4 4 8-9" /></svg>{t}</li>
            ))}
          </ul>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink-mute">Works for roofing, HVAC, plumbing, electrical, painting, flooring, remodels, windows, and landscaping.</p>
          <figure className="mt-8 max-w-[520px] overflow-hidden border border-paper-line/70 bg-paper-card shadow-sheet">
            <img src="/hero-quote-review.webp" alt="A contractor roofing estimate marked up with a red pencil, highlighting the total and fine print" className="block h-auto w-full" width="768" height="432" fetchPriority="high" />
          </figure>
        </div>
        <div className="animate-rise [animation-delay:150ms]">
          <Uploader onFiles={onFiles} onPaste={onPaste} busy={busy} progress={progress} />
          {error && <p role="alert" className="mt-3 border border-pencil/50 bg-pencil-soft px-4 py-3 text-sm text-pencil-deep">{error}</p>}
          <div className="mt-5 text-sm">
            <span className="eyebrow">No quote handy? Try a sample</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {SAMPLES.map((s) => (<button key={s.id} onClick={() => onSample([s.id])} disabled={busy} className="focus-ring rounded-full border border-paper-line bg-paper-card px-3.5 py-1.5 transition hover:border-ink disabled:opacity-50" title={s.blurb}>{s.name}</button>))}
              <button onClick={() => onSample(SAMPLES.map((s) => s.id))} disabled={busy} className="focus-ring rounded-full border border-pencil bg-pencil px-3.5 py-1.5 font-medium text-paper-card transition hover:bg-pencil-deep disabled:opacity-50">Compare all three →</button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl gap-px px-5 py-12 sm:grid-cols-3">
          {[["Double-counting", "A common error: adding subtotal rows on top of the line items. QuoteCheck classifies every row first, so subtotals are checkpoints, never added."], ["Local first", "Your PDF is read and analyzed on your device. Only the optional AI review sends text off-device, and only when you choose it."], ["Verbatim", "Every text finding includes the exact quote and page number, so you can verify each claim yourself. AI findings that can't be matched word-for-word are discarded." ]].map(([big, t]) => (
            <div key={big} className="px-2 py-4 sm:px-8 sm:first:pl-0"><div className="font-display text-3xl font-semibold leading-tight text-pencil">{big}</div><p className="mt-3 max-w-xs text-[15px] leading-relaxed text-paper/75">{t}</p></div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <p className="eyebrow mb-3">How it works</p>
        <h2 className="max-w-2xl font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Four checks a careful accountant would run.</h2>
        <img src="/how-it-works-steps.webp" alt="Four illustrated steps: inspect the quote, reconcile the arithmetic, flag a risk, and prepare questions" className="mt-8 block h-auto w-full border border-paper-line/70 bg-paper-card" width="768" height="256" loading="lazy" />
        <div className="mt-8 grid gap-px border border-ink bg-ink sm:grid-cols-2 lg:grid-cols-4">
          {[["01", "Read", "Extracts text page by page, with OCR for scanned paper quotes."], ["02", "Reconcile", "Classifies every amount as charge, subtotal, tax, total or payment, then proves each total."], ["03", "Probe", "Finds exclusions, allowances, red flags, and the topics your trade says a quote must cover."], ["04", "Ask", "Turns every finding into a specific question you can send to the contractor."]].map(([n, t, d]) => (
            <div key={n} className="bg-paper-card p-7"><div className="num text-sm text-pencil">{n}</div><h3 className="mt-6 font-display text-2xl font-semibold">{t}</h3><p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{d}</p></div>
          ))}
        </div>
      </section>

      <footer className="border-t border-paper-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-ink-mute">
          <Logo className="scale-90 opacity-80" />
          <div className="flex flex-wrap items-center gap-4"><a href="/privacy" className="underline underline-offset-4">Privacy</a><p className="max-w-lg">Extraction and exclusion-detection ideas adapted from the MIT-licensed BidReader project. Not legal or financial advice.</p></div>
        </div>
      </footer>
    </main>
  );
}
