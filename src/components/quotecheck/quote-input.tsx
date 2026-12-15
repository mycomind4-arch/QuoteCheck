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
        <div className="mt-8 w-full rounded-2xl border border-border bg-card p-5 sm:p-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">
            Bid comparison
          </span>
          <h2 className="mt-2 font-serif text-2xl">{comparison.headline}</h2>
          {comparison.insights.map((insight) => (
            <p key={insight} className="mt-2 text-sm text-muted-foreground">
              {insight}
            </p>
          ))}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {comparison.bids.map((bid) => (
              <div key={bid.index} className="rounded-xl border border-border p-4">
                <p className="text-sm font-semibold">{bid.name}</p>
                <p className="mt-1 font-mono text-2xl">
                  {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
                    bid.totalCents / 100,
                  )}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Quote clarity score:{" "}
                  <strong className="text-foreground">
                    {bid.score}/100 ({bid.grade})
                  </strong>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {bid.exclusions} explicit exclusions · {bid.gaps} scope questions · {bid.critical}{" "}
                  critical flags
                </p>
              </div>
            ))}
          </div>
          {comparison.sameTrade && comparison.rows.length > 0 ? (
            <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-background">
              <div className="border-b border-border px-4 py-3">
                <h3 className="text-sm font-semibold">Where the quotes differ</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Each topic is classified as not stated, explicitly excluded, mentioned without
                  confirmed inclusion, or confirmed included. These are text matches, not a legal
                  review.
                </p>
              </div>
              <table className="w-full min-w-[620px] text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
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
                    <tr key={row.key} className="border-b border-border last:border-0">
                      <th scope="row" className="max-w-[220px] px-4 py-3 align-top font-medium">
                        {row.label}
                      </th>
                      {row.cells.map((cell, index) => (
                        <td
                          key={`${row.key}-${index}`}
                          className="max-w-[280px] px-4 py-3 align-top"
                        >
                          <span
                            className={`font-semibold ${
                              cell.state === "explicitly_excluded"
                                ? "text-destructive"
                                : cell.state === "confirmed_included"
                                  ? "text-emerald-700"
                                  : cell.state === "mentioned_unconfirmed"
                                    ? "text-amber-700"
                                    : "text-muted-foreground"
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
                            <p className="mt-1 line-clamp-3 text-muted-foreground">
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
        </div>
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
