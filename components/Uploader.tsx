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
    <div className="sheet relative overflow-hidden">
      <div className="flex border-b border-ink" role="tablist">
        {(["pdf", "paste"] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
            className={`focus-ring flex-1 px-4 py-3 text-sm font-medium transition ${mode === m ? "bg-ink text-paper" : "hover:bg-paper-deep"}`}>{m === "pdf" ? "Upload PDF" : "Paste text"}</button>
        ))}
      </div>
      {mode === "pdf" ? (
        <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files); }}
          className={`relative m-4 flex min-h-[260px] flex-col items-center justify-center gap-4 border-2 border-dashed p-8 text-center transition ${drag ? "border-pencil bg-pencil-soft/50" : "border-paper-line hover:border-ink"}`}>
          {busy ? (
            <div className="w-full max-w-sm" aria-live="polite">
              <div className="relative mx-auto mb-5 h-24 w-20 overflow-hidden border border-ink bg-paper-card">
                <div className="space-y-2 p-2">{[70, 90, 55, 80, 65].map((w, i) => <div key={i} className="h-1.5 bg-ink/20" style={{ width: `${w}%` }} />)}</div>
                <div className="absolute inset-x-0 h-0.5 animate-scan bg-pencil shadow-[0_0_12px_2px_rgba(214,58,31,.7)]" />
              </div>
              <div className="font-display text-xl">{progress?.stage ?? "Reading your quote"}…</div>
              <div className="mt-3 h-1 bg-paper-deep"><div className="h-full bg-pencil transition-all" style={{ width: `${Math.round((progress?.pct ?? 0.1) * 100)}%` }} /></div>
            </div>
          ) : (<>
            <svg width="54" height="54" viewBox="0 0 54 54" fill="none" stroke="#16140F" strokeWidth="1.5" aria-hidden><path d="M14 6h19l9 9v33H14z" /><path d="M33 6v9h9" /><path d="M27 41V26m-6 6l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div><p className="font-display text-2xl">Drop your quote here</p><p className="mt-1 text-sm text-ink-mute">or add up to four quotes to compare them side by side</p></div>
            <button onClick={() => input.current?.click()} className="focus-ring rounded-sm bg-pencil px-6 py-3 font-medium text-paper-card shadow-lift transition hover:bg-pencil-deep">Choose PDF files</button>
            <input ref={input} type="file" accept="application/pdf,.pdf" multiple className="sr-only" onChange={(e) => take(e.target.files)} aria-label="Choose PDF files" />
            <p className="flex items-center gap-2 text-xs text-ink-mute"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#2F5D3A" strokeWidth="1.6"><rect x="3" y="7" width="10" height="7" rx="1" /><path d="M5 7V5a3 3 0 016 0v2" /></svg>Analyzed in your browser. Nothing is uploaded unless you turn on the optional AI review, which sends the quote text to Cloudflare Workers AI. Nothing is stored.</p>
          </>)}
        </div>
      ) : (
        <div className="p-4">
          <label htmlFor="paste" className="sr-only">Paste quote text</label>
          <textarea id="paste" value={text} onChange={(e) => setText(e.target.value)} rows={10} placeholder={"Paste the text of your quote here.\n\nMaterials          $4,200.00\nLabor              $3,100.00\nSubtotal           $7,300.00\nSales tax (8%)       $584.00\nTotal              $7,884.00"} className="focus-ring num w-full resize-y border border-paper-line bg-paper p-4 text-sm leading-relaxed" />
          <button disabled={text.trim().length < 20} onClick={() => onPaste(text)} className="focus-ring mt-3 rounded-sm bg-pencil px-6 py-3 font-medium text-paper-card transition hover:bg-pencil-deep disabled:cursor-not-allowed disabled:opacity-40">Check this quote</button>
        </div>
      )}
    </div>
  );
}
