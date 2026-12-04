"use client";
import { useCallback, useRef, useState } from "react";

export function Uploader({ onFiles, onPaste, busy, progress }: {
  onFiles: (f: File[]) => void; onPaste: (t: string) => void; busy: boolean; progress: { stage: string; pct: number } | null;
}) {
  const [drag, setDrag] = useState(false);
  const [mode, setMode] = useState<"pdf" | "paste">("pdf");
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const take = useCallback((list: FileList | null) => {
    if (!list) return;
    const pdfs = Array.from(list).filter((f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
    if (pdfs.length) onFiles(pdfs.slice(0, 4));
  }, [onFiles]);

  return (
    <div id="quote-uploader" className="overflow-hidden rounded-xl border border-line bg-card shadow-card">
      <div className="flex gap-1 border-b border-line bg-page/60 p-1.5" role="tablist" aria-label="How to add your quote">
        {(["pdf", "paste"] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
            className={`focus-ring flex-1 rounded-lg px-3 py-2 text-[12px] font-medium transition ${mode === m ? "bg-brand text-white" : "text-ink-soft hover:bg-white hover:text-ink"}`}>
            {m === "pdf" ? "Upload PDF" : "Paste text"}
          </button>
        ))}
      </div>

      {mode === "pdf" ? (
        <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files); }}
          className={`m-3 flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition ${drag ? "border-brand bg-brand-soft" : "border-line-strong bg-page/40"}`}>
          {busy ? (
            <div className="w-full max-w-sm" aria-live="polite">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <svg className="h-6 w-6 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M14 3H7a1 1 0 00-1 1v16a1 1 0 001 1h10a1 1 0 001-1V7z" /><path d="M14 3v4h4" /></svg>
              </div>
              <div className="text-[14px] font-semibold text-ink">{progress?.stage ?? "Reading your quote"}…</div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-page-deep">
                <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${Math.round((progress?.pct ?? 0.1) * 100)}%` }} />
              </div>
            </div>
          ) : (<>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M14 3H7a1 1 0 00-1 1v16a1 1 0 001 1h10a1 1 0 001-1V7z" /><path d="M14 3v4h4" /><path d="M12 17v-6m-3 3l3-3 3 3" /></svg>
            </div>
            <div>
              <p className="text-[15px] font-semibold text-ink">Drop your quote here</p>
              <p className="mt-1 text-[12px] text-ink-mute">PDF, scan, or pasted text. Add up to four quotes to compare them.</p>
            </div>
            <button onClick={() => input.current?.click()} className="focus-ring btn-primary !px-5 !py-2.5">Choose PDF files</button>
            <input ref={input} type="file" accept="application/pdf,.pdf" multiple className="sr-only" onChange={(e) => take(e.target.files)} aria-label="Choose PDF files" />
            <p className="flex max-w-sm items-start gap-2 text-[11px] leading-relaxed text-ink-mute">
              <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><rect x="3" y="7" width="10" height="7" rx="1" /><path d="M5 7V5a3 3 0 016 0v2" /></svg>
              Analyzed in your browser. Nothing is uploaded unless you turn on the optional AI review, which sends quote text to Cloudflare Workers AI. Nothing is stored.
            </p>
          </>)}
        </div>
      ) : (
        <div className="p-3">
          <label htmlFor="paste" className="sr-only">Paste quote text</label>
          <textarea id="paste" value={text} onChange={(e) => setText(e.target.value)} rows={10} placeholder={"Paste the text of your quote here.\n\nMaterials          $4,200.00\nLabor              $3,100.00\nSubtotal           $7,300.00\nSales tax (8%)       $584.00\nTotal              $7,884.00"} className="focus-ring num w-full resize-y rounded-lg border border-line bg-page/40 p-3.5 text-[12px] leading-relaxed text-ink placeholder:text-ink-mute/70" />
          <button disabled={text.trim().length < 20} onClick={() => onPaste(text)} className="focus-ring btn-primary mt-3 w-full sm:w-auto">Check this quote</button>
        </div>
      )}
    </div>
  );
}
