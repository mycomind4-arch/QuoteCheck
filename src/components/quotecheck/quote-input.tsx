import { useRef, useState } from "react";
import { ArrowRight, FileText, LockKeyhole, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { validateFiles } from "@/lib/quotecheck-samples";
import { analyzePages } from "@/lib/quotecheck-engine/analyze";
import { compareQuotes } from "@/lib/quotecheck-engine/compare";
import { extractPdf, MAX_PDF_PAGES, textToPages } from "@/lib/quotecheck-engine/extract";
import type { Analysis } from "@/lib/quotecheck-engine/types";
import { LiveAnalysisReport } from "@/components/quotecheck/live-analysis-report";

const MAX_PDF_BYTES = 30 * 1024 * 1024;

export function QuoteInput() {
  const [mode, setMode] = useState<"pdf" | "text">("pdf");
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState("");
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const input = useRef<HTMLInputElement>(null);

  function addFiles(incoming: File[]) {
    const next = [...files, ...incoming];
    const error = validateFiles(next);
    if (error) {
      setMessage(error);
      return;
    }
    if (next.some((file) => file.size > MAX_PDF_BYTES)) {
      setMessage(
        "Each PDF must be 30 MB or smaller. Split larger documents and review them separately.",
      );
      return;
    }
    setFiles(next);
    setAnalyses([]);
    setMessage("");
  }

  async function submit() {
    if (analyzing) return;
    if (mode === "text" && !text.trim()) {
      setMessage("Paste your quote text first.");
      return;
    }
    if (mode === "pdf" && !files.length) {
      setMessage("Choose at least one PDF first.");
      return;
    }

    setAnalyzing(true);
    setAnalyses([]);
    setMessage("");
    setProgress("Preparing local analysis…");

    try {
      const completed: Analysis[] = [];
      if (mode === "text") {
        const pages = textToPages(text);
        completed.push(analyzePages("Pasted quote", pages));
      } else {
        for (let index = 0; index < files.length; index++) {
          const file = files[index];
          if (!file) continue;
          setProgress(`Reading ${file.name} (${index + 1} of ${files.length})…`);
          const pages = await extractPdf(file, (step) => {
            setProgress(`${file.name}: ${step.stage}`);
          });
          completed.push(analyzePages(file.name, pages));
        }
      }
      setAnalyses(completed);
      setProgress("");
      if (completed.every((result) => result.rows.length === 0)) {
        setMessage(
          "The files were opened, but no line-item amounts were recognized. Try a clearer PDF or paste the quote text.",
        );
      }
    } catch (error) {
      console.error("Local quote analysis failed", error);
      const reason = error instanceof Error ? error.message : "";
      setMessage(
        reason.startsWith("This PDF has more than " + MAX_PDF_PAGES + " pages.")
          ? reason
          : "QuoteCheck couldn't read this file. Try another PDF or paste the quote text. Your file was not uploaded.",
      );
      setProgress("");
    } finally {
      setAnalyzing(false);
    }
  }

  const comparison = analyses.length > 1 ? compareQuotes(analyses) : null;
  const rankedBids = comparison?.sameTrade
    ? [...comparison.bids].sort(
        (a, b) => b.score - a.score || a.critical - b.critical || a.totalCents - b.totalCents,
      )
    : (comparison?.bids ?? []);
  const scopeCoverage =
    comparison?.sameTrade && comparison.rows.length > 0
      ? comparison.bids.map((bid) => ({
          index: bid.index,
          confirmed: comparison.rows.filter(
            (row) => row.cells[bid.index]?.state === "confirmed_included",
          ).length,
        }))
      : [];
  const maxConfirmedScope = Math.max(0, ...scopeCoverage.map((item) => item.confirmed));
  const scopeLeader =
    maxConfirmedScope > 0 &&
    scopeCoverage.filter((item) => item.confirmed === maxConfirmedScope).length === 1
      ? (scopeCoverage.find((item) => item.confirmed === maxConfirmedScope) ?? null)
      : null;

  return (
    <section id="check-quote" className="quote-input-section page-width">
      <div className="upload-intro">
        <span className="eyebrow">YOUR QUOTE. YOUR CALL.</span>
        <h2>
          Before you sign,
          <br />
          read between the lines.
        </h2>
        <p>PDF or pasted text. Add up to four quotes to compare side by side.</p>
        <span className="privacy">
          <LockKeyhole size={13} /> Your document is analyzed in this browser.
        </span>
      </div>
      <div className="upload-tool">
        <div className="input-tabs" role="tablist" aria-label="Quote input method">
          <Button
            variant="ghost"
            role="tab"
            aria-selected={mode === "pdf"}
            onClick={() => {
              setMode("pdf");
              setMessage("");
            }}
          >
            <Upload size={15} /> Upload PDF
          </Button>
          <Button
            variant="ghost"
            role="tab"
            aria-selected={mode === "text"}
            onClick={() => {
              setMode("text");
              setMessage("");
            }}
          >
            <FileText size={15} /> Paste text
          </Button>
        </div>
        {mode === "pdf" ? (
          <div
            className={`drop-zone ${dragging ? "is-dragging" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              addFiles(Array.from(event.dataTransfer.files));
            }}
          >
            <Upload size={25} strokeWidth={1.4} />
            <h3>Drop your quote here</h3>
            <p>or choose up to four PDF files</p>
            <Button variant="outline" onClick={() => input.current?.click()} disabled={analyzing}>
              Choose PDF files <ArrowRight size={15} />
            </Button>
            <input
              type="file"
              ref={input}
              accept="application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(event) => {
                addFiles(Array.from(event.target.files ?? []));
                event.target.value = "";
              }}
            />
            {files.map((file, index) => (
              <div className="selected-file" key={`${file.name}-${index}`}>
                <FileText size={15} />
                <span>{file.name}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Remove ${file.name}`}
                  disabled={analyzing}
                  onClick={() => {
                    setFiles(files.filter((_, itemIndex) => itemIndex !== index));
                    setAnalyses([]);
                  }}
                >
                  <X size={14} />
                </Button>
              </div>
            ))}
            {files.length > 0 && (
              <Button onClick={submit} disabled={analyzing}>
                {analyzing ? "Analyzing locally…" : "Check my quote"} <ArrowRight />
              </Button>
            )}
          </div>
        ) : (
          <div className="paste-area">
            <textarea
              aria-label="Quote text"
              placeholder="Paste your contractor quote here…"
              value={text}
              onChange={(event) => setText(event.target.value)}
              disabled={analyzing}
            />
            <Button onClick={submit} disabled={analyzing}>
              {analyzing ? "Analyzing locally…" : "Check my quote"} <ArrowRight />
            </Button>
          </div>
        )}
        {progress ? (
          <p className="input-message" role="status">
            {progress}
          </p>
        ) : null}
        {message ? (
          <p className="input-message" role="status">
            {message}
          </p>
        ) : null}
        <div className="upload-privacy">
          <LockKeyhole size={12} /> PDF text extraction, OCR, and the standard analysis run on this
          device. Nothing is uploaded.
        </div>
      </div>

      {comparison ? (
        <section
          className="quotecheck-report mt-8 w-full space-y-6 rounded-[28px] bg-[#05070c] p-4 text-[#e8eef8] sm:p-6 lg:p-8"
          aria-label="Quote comparison report"
        >
          <header className="rounded-2xl border border-sky-400/25 bg-[#101a2b] p-5 sm:p-7">
            <p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-sky-300">
              SIDE-BY-SIDE REVIEW / {comparison.bids.length} QUOTES
            </p>
            <h2 className="mt-2 font-serif text-2xl tracking-tight text-white sm:text-3xl">
              {comparison.sameTrade
                ? "Your quotes, clearly compared."
                : "These quotes are not directly comparable."}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
              {comparison.headline}
            </p>
          </header>

          {comparison.sameTrade && comparison.bestValueIdx >= 0 ? (
            <>
              <div className="grid gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,.65fr)]">
                <div className="rounded-2xl border border-sky-400/35 bg-[#0b1628] p-5 sm:p-6">
                  <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-sky-300">
                    BEST DOCUMENTED QUOTE
                  </p>
                  <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="break-words font-serif text-2xl text-white sm:text-3xl">
                        {comparison.bids[comparison.bestValueIdx]?.name}
                      </h3>
                      <p className="mt-2 text-xs text-slate-300">
                        Highest quote clarity score in this comparison
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-5xl font-bold leading-none text-sky-300">
                        {comparison.bids[comparison.bestValueIdx]?.score}
                        <span className="text-lg text-slate-400">/100</span>
                      </p>
                      <p className="mt-2 text-[9px] font-bold uppercase tracking-[.14em] text-slate-400">
                        Grade {comparison.bids[comparison.bestValueIdx]?.grade}
                      </p>
                    </div>
                  </div>
                  <p className="mt-5 border-t border-slate-700/70 pt-4 text-[11px] leading-relaxed text-slate-300">
                    This is the clearest quote based on the documents provided—not a rating of the
                    contractor, workmanship, licensing, or guaranteed overall value. Verify those
                    separately before choosing.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <div className="rounded-2xl border border-slate-700/70 bg-[#0b1220] p-4">
                    <p className="text-[9px] font-extrabold uppercase tracking-[.15em] text-slate-400">
                      LOWEST LISTED PRICE
                    </p>
                    <p className="mt-2 break-words text-base font-semibold text-white">
                      {comparison.bids[comparison.lowestStickerIdx]?.name ?? "Not available"}
                    </p>
                    <p className="mt-1 font-mono text-2xl text-sky-200">
                      {comparison.lowestStickerIdx >= 0
                        ? new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                          }).format(comparison.bids[comparison.lowestStickerIdx]!.totalCents / 100)
                        : "—"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-700/70 bg-[#0b1220] p-4">
                    <p className="text-[9px] font-extrabold uppercase tracking-[.15em] text-slate-400">
                      MOST CONFIRMED SCOPE
                    </p>
                    <p className="mt-2 break-words text-base font-semibold text-white">
                      {scopeLeader ? comparison.bids[scopeLeader.index]?.name : "No clear leader"}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {scopeLeader
                        ? `${scopeLeader.confirmed} differing scope topic${scopeLeader.confirmed === 1 ? "" : "s"} explicitly confirmed.`
                        : "No quote has a distinct lead in confirmed scope topics."}
                    </p>
                  </div>
                </div>
              </div>

              {comparison.trapIdx >= 0 ? (
                <div className="rounded-xl border border-amber-400/35 bg-amber-950/25 px-4 py-3 text-[11px] leading-relaxed text-amber-100">
                  <strong className="mr-1">Price caution:</strong>
                  The lowest-priced quote also has more scope uncertainty or serious findings.
                  Unstated work is not proof of extra cost, but it should be clarified in writing.
                </div>
              ) : null}

              <div>
                <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="text-[9px] font-extrabold uppercase tracking-[.16em] text-sky-300">
                      THE RANKING
                    </p>
                    <h3 className="mt-1 font-serif text-xl text-white">
                      Quote clarity, strongest first
                    </h3>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Ranked by document clarity—not contractor quality.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {rankedBids.map((bid, rank) => (
                    <article
                      key={bid.index}
                      className={`rounded-xl border p-4 ${
                        bid.index === comparison.bestValueIdx
                          ? "border-sky-400/45 bg-[#102039]"
                          : "border-slate-700/70 bg-[#0b1220]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">
                          #{rank + 1}
                        </span>
                        <div className="flex flex-wrap justify-end gap-1">
                          {bid.index === comparison.bestValueIdx ? (
                            <span className="rounded-full bg-sky-400/15 px-2 py-1 text-[8px] font-extrabold uppercase tracking-wide text-sky-200">
                              Best documented
                            </span>
                          ) : null}
                          {bid.index === comparison.lowestStickerIdx ? (
                            <span className="rounded-full bg-emerald-400/15 px-2 py-1 text-[8px] font-extrabold uppercase tracking-wide text-emerald-200">
                              Lowest price
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <h4 className="mt-3 break-words text-sm font-semibold text-white">
                        {bid.name}
                      </h4>
                      <p className="mt-2 font-mono text-2xl text-slate-100">
                        {new Intl.NumberFormat("en-US", {
                          style: "currency",
                          currency: "USD",
                        }).format(bid.totalCents / 100)}
                      </p>
                      <div className="mt-3 flex items-baseline justify-between border-t border-slate-700/70 pt-3">
                        <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                          Clarity score
                        </span>
                        <strong className="font-mono text-lg text-sky-200">{bid.score}/100</strong>
                      </div>
                      <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
                        {bid.exclusions} exclusions · {bid.gaps} scope questions · {bid.critical}{" "}
                        critical flags
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-amber-400/30 bg-amber-950/20 p-5 text-sm leading-relaxed text-amber-100">
              No winner or ranking is shown because these documents cover different trades. Compare
              quotes for the same type of work and project before drawing conclusions.
            </div>
          )}

          {comparison.insights.length > 0 ? (
            <div className="space-y-2">
              {comparison.insights.map((insight) => (
                <p
                  key={insight}
                  className="rounded-lg border border-slate-700/60 bg-[#0b1220] px-4 py-3 text-[11px] leading-relaxed text-slate-300"
                >
                  {insight}
                </p>
              ))}
            </div>
          ) : null}

          {comparison.sameTrade && comparison.rows.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-slate-700/70 bg-[#0b1220]">
              <div className="border-b border-slate-700/70 px-4 py-4">
                <p className="text-[9px] font-extrabold uppercase tracking-[.16em] text-sky-300">
                  SCOPE DIFFERENCES
                </p>
                <h3 className="mt-1 font-serif text-xl text-white">Where the quotes differ</h3>
                <p className="mt-1 max-w-3xl text-[11px] leading-relaxed text-slate-400">
                  Each topic is classified as not stated, explicitly excluded, mentioned without
                  confirmed inclusion, or confirmed included. A missing mention is not proof the
                  work is excluded. These are document text matches, not a legal review.
                </p>
              </div>
              <table className="w-full min-w-[620px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-700/70 bg-[#101a2b] text-slate-300">
                    <th className="px-4 py-3 font-semibold">Scope topic</th>
                    {comparison.bids.map((bid) => (
                      <th key={bid.index} className="px-4 py-3 font-semibold">
                        {bid.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparison.rows.map((row) => (
                    <tr key={row.key} className="border-b border-slate-700/50 last:border-0">
                      <th
                        scope="row"
                        className="max-w-[220px] px-4 py-3 align-top font-medium text-slate-200"
                      >
                        {row.label}
                      </th>
                      {row.cells.map((cell, index) => (
                        <td
                          key={`${row.key}-${index}`}
                          className="max-w-[280px] px-4 py-3 align-top text-slate-300"
                        >
                          <span
                            className={`font-semibold ${
                              cell.state === "explicitly_excluded"
                                ? "text-rose-300"
                                : cell.state === "confirmed_included"
                                  ? "text-emerald-300"
                                  : cell.state === "mentioned_unconfirmed"
                                    ? "text-amber-300"
                                    : "text-slate-400"
                            }`}
                          >
                            {
                              {
                                not_stated: "Not stated",
                                explicitly_excluded: "Explicitly excluded",
                                mentioned_unconfirmed: "Mentioned · inclusion unconfirmed",
                                confirmed_included: "Confirmed included",
                              }[cell.state]
                            }
                          </span>
                          {cell.assessment?.quote ? (
                            <p className="mt-1 line-clamp-3 text-slate-400">
                              “{cell.assessment.quote}”
                              {cell.assessment.page ? ` · p.${cell.assessment.page}` : ""}
                            </p>
                          ) : null}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>
      ) : null}

      {analyses.map((analysis, index) => (
        <div className="report-viewport-width w-full" key={`${analysis.fileName}-${index}`}>
          {analyses.length > 1 ? (
            <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Quote {index + 1} of {analyses.length}
            </p>
          ) : null}
          <LiveAnalysisReport
            analysis={analysis}
            sourceFile={mode === "pdf" ? files[index] : undefined}
          />
        </div>
      ))}
    </section>
  );
}
