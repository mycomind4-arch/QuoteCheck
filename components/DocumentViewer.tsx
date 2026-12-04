"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Analysis } from "@/lib/types";
import { lineMatchesQuote } from "./metrics";

export interface DocFocus { page: number; text: string }

const ICON = "h-4 w-4";

function ToolButton({ label, onClick, children, disabled }: { label: string; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} disabled={disabled}
      className="focus-ring flex h-8 w-8 items-center justify-center rounded-md border border-line bg-card text-ink-soft transition hover:border-line-strong hover:text-ink disabled:opacity-40">
      {children}
    </button>
  );
}

export function DocumentViewer({ a, focus, onClearFocus }: { a: Analysis; focus: DocFocus | null; onClearFocus: () => void }) {
  const [pageIdx, setPageIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const body = useRef<HTMLDivElement>(null);

  const pages = a.pages.length ? a.pages : [{ page: 1, lines: [], ocr: false }];
  const current = pages[Math.min(pageIdx, pages.length - 1)];

  useEffect(() => { if (focus) { setPageIdx(Math.max(0, focus.page - 1)); } }, [focus]);
  useEffect(() => {
    const el = body.current?.querySelector("[data-evidence='true']");
    if (el) el.scrollIntoView({ block: "center" });
  }, [focus, pageIdx, zoom]);

  const highlight = useMemo(() => (focus ? focus.text : null), [focus]);

  const pane = (
    <div className={`flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-card ${expanded ? "h-full" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-page/60 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <svg className={`${ICON} shrink-0 text-risk`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M14 3H7a1 1 0 00-1 1v16a1 1 0 001 1h10a1 1 0 001-1V7z" /><path d="M14 3v4h4" /></svg>
          <span className="truncate text-[12px] font-medium text-ink">{a.fileName}</span>
          {a.usedOcr && <span className="pill bg-warn-soft text-warn">OCR</span>}
        </div>
        <div className="flex items-center gap-1.5">
          <ToolButton label="Zoom out" onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(2)))} disabled={zoom <= 0.8}>
            <svg className={ICON} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><path d="M5 10h10" /></svg>
          </ToolButton>
          <ToolButton label="Zoom in" onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))} disabled={zoom >= 1.5}>
            <svg className={ICON} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><path d="M10 5v10M5 10h10" /></svg>
          </ToolButton>
          <ToolButton label="Reset zoom" onClick={() => setZoom(1)}>
            <svg className={ICON} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 8V4h4M16 12v4h-4M4 4l4 4M16 16l-4-4" /></svg>
          </ToolButton>
          <ToolButton label={expanded ? "Exit full screen" : "Full screen"} onClick={() => setExpanded((v) => !v)}>
            <svg className={ICON} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><path d="M7 3H3v4M13 3h4v4M7 17H3v-4M13 17h4v-4" /></svg>
          </ToolButton>
        </div>
      </div>

      <div ref={body} className={`min-h-0 flex-1 overflow-auto bg-page-deep/60 p-3 sm:p-4 ${expanded ? "" : "max-h-[560px] lg:max-h-[calc(100vh-13rem)]"}`}>
        <div className="doc-paper mx-auto w-full max-w-[560px] rounded-sm px-5 py-6 sm:px-7 sm:py-8">
          <div className="mb-4 flex items-center justify-between border-b border-line pb-2">
            <span className="label">Page {current.page}</span>
            {highlight && (
              <button type="button" onClick={onClearFocus} className="focus-ring text-[11px] font-medium text-brand underline decoration-brand/30 underline-offset-2">
                Clear highlight
              </button>
            )}
          </div>
          {current.lines.length === 0 ? (
            <p className="text-[12px] text-ink-mute">No text was read from this page.</p>
          ) : (
            <div className="space-y-0.5">
              {current.lines.map((line, i) => {
                const hot = highlight ? lineMatchesQuote(line, highlight) : false;
                return (
                  <p key={i} data-evidence={hot ? "true" : undefined}
                    className={`whitespace-pre-wrap break-words rounded px-1.5 font-mono ${hot ? "bg-sand text-ink ring-1 ring-sand-line" : "text-ink"}`}
                    style={{ fontSize: `${11 * zoom}px`, lineHeight: `${19 * zoom}px` }}>
                    {line || "\u00A0"}
                  </p>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-line bg-card px-3 py-2">
        <button type="button" onClick={() => setPageIdx((p) => Math.max(0, p - 1))} disabled={pageIdx === 0}
          className="focus-ring flex h-8 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-ink-soft hover:bg-page disabled:opacity-40">
          <svg className={ICON} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M12 5l-5 5 5 5" /></svg>Prev
        </button>
        <span className="num text-[11px] text-ink-mute">Page {current.page} of {pages[pages.length - 1].page}</span>
        <button type="button" onClick={() => setPageIdx((p) => Math.min(pages.length - 1, p + 1))} disabled={pageIdx >= pages.length - 1}
          className="focus-ring flex h-8 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-ink-soft hover:bg-page disabled:opacity-40">
          Next<svg className={ICON} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M8 5l5 5-5 5" /></svg>
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto border-t border-line bg-page/60 p-2">
        {pages.map((p, i) => (
          <button key={p.page} type="button" onClick={() => setPageIdx(i)} aria-label={`Show page ${p.page}`} aria-current={i === pageIdx}
            className={`focus-ring flex w-16 shrink-0 flex-col items-center gap-1 rounded-md border p-1.5 text-left transition ${i === pageIdx ? "border-brand bg-brand-soft" : "border-line bg-card hover:border-line-strong"}`}>
            <span className="flex h-9 w-full items-center justify-center rounded-sm border border-line bg-white">
              <span className="num text-[10px] text-ink-mute">{p.page}</span>
            </span>
            <span className="w-full truncate text-[9px] leading-tight text-ink-mute">{p.lines[0] ?? "blank"}</span>
          </button>
        ))}
      </div>
    </div>
  );

  if (!expanded) return pane;
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-shell/70 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-label="Document viewer, full screen">
      <div className="mb-2 flex justify-end"><button type="button" onClick={() => setExpanded(false)} className="focus-ring rounded-lg bg-white px-3 py-1.5 text-[12px] font-medium text-ink">Close</button></div>
      <div className="min-h-0 flex-1">{pane}</div>
    </div>
  );
}
