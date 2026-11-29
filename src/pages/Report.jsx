import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronLeft, ChevronRight, Play, Download, X } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import { Segmented } from "../components/Form.jsx";
import { SlideFrame, Slide, SLIDES } from "../components/report/Slides.jsx";
import { meta, channelDaily, videos, igDaily, igPosts, igStories, kpiTargets, abTests } from "../lib/data.js";
import { buildReport, REPORT_MONTHS } from "../lib/report.js";
import { monthName } from "../lib/dates.js";

/*
  Monthly Report as a slide deck. buildReport() turns one month of data
  into everything the slides say; useMemo keeps that result until the
  month changes, so flipping slides doesn't recompute it.
*/
const DATA = { meta, channelDaily, videos, igDaily, igPosts, igStories, kpiTargets, abTests };
const MONTH_OPTIONS = REPORT_MONTHS.map((ym) => ({ value: ym, label: monthName(ym).slice(0, 3) }));

// Arrow keys move slides, unless you're typing in a field or using a control that needs them
const ignoreKeys = (e) => e.target.closest("input, textarea, select, [role=radiogroup]");

export default function Report({ page }) {
  const [ym, setYm] = useState(REPORT_MONTHS.at(-1));
  const [index, setIndex] = useState(0);
  const r = useMemo(() => buildReport(ym, DATA), [ym]);
  const last = SLIDES.length - 1;
  const go = (i) => setIndex(Math.max(0, Math.min(last, i)));

  // ---------- Present mode (Fullscreen API) ----------
  const stage = useRef(null);
  const [presenting, setPresenting] = useState(false);
  const present = async () => {
    setPresenting(true);
    try {
      await stage.current?.requestFullscreen?.();
    } catch {
      /* Fullscreen blocked (e.g. iPhone Safari): the overlay below still fills the window */
    }
  };
  const stopPresenting = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    setPresenting(false);
  };
  useEffect(() => {
    // Escape in fullscreen is handled by the browser; this keeps our state in sync
    const onChange = () => !document.fullscreenElement && setPresenting(false);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // ---------- Download PDF (browser print) ----------
  // The print copy of the deck is only mounted while printing, laid out at
  // full size so the charts can measure themselves.
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true)); // also covers Cmd+P
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  const downloadPdf = () => {
    flushSync(() => setPrinting(true));
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  };

  useEffect(() => {
    const onKey = (e) => {
      if (ignoreKeys(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" || (e.key === " " && document.fullscreenElement)) {
        e.preventDefault();
        setIndex((i) => Math.min(last, i + 1));
      }
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
      if (e.key === "Escape") setPresenting(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  return (
    <>
      <div className="print:hidden">
      <PageHeader icon={page.icon} title={`${page.label} · ${r.monthLong}`} subtitle={page.subtitle}>
        <div className="flex gap-2">
          <button type="button" onClick={present} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white shadow-card transition-colors hover:bg-accent-hover">
            <Play size={16} aria-hidden /> Present
          </button>
          <button type="button" onClick={downloadPdf} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-semibold text-accent shadow-card transition-colors hover:bg-accent-soft">
            <Download size={16} aria-hidden /> Download PDF
          </button>
        </div>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Month</span>
          <Segmented label="Report month" options={MONTH_OPTIONS} value={ym} onChange={setYm} />
        </div>
      </div>

      <section aria-label={`Slide ${index + 1} of ${SLIDES.length}: ${SLIDES[index].label}`} aria-roledescription="slide" className="overflow-hidden rounded-card border border-line bg-white shadow-card">
        <SlideFrame>
          <Slide r={r} index={index} />
        </SlideFrame>
      </section>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide" className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-card text-body transition-colors hover:text-ink disabled:opacity-40">
          <ChevronLeft size={20} aria-hidden />
        </button>
        <p className="text-sm text-body" aria-live="polite">
          <span className="font-semibold text-ink">{index + 1} / {SLIDES.length}</span> · {SLIDES[index].label}
          <span className="ml-2 hidden text-muted sm:inline">Use the arrow keys to move</span>
        </p>
        <button type="button" onClick={() => go(index + 1)} disabled={index === last} aria-label="Next slide" className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-card text-body transition-colors hover:text-ink disabled:opacity-40">
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>

      <nav aria-label="All slides" className="mt-5 overflow-x-auto pb-2">
        <ol className="flex gap-3">
          {SLIDES.map((s, i) => (
            <li key={s.key} className="w-40 shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-current={i === index ? "true" : undefined}
                aria-label={`Slide ${i + 1}: ${s.label}`}
                className={`block w-full overflow-hidden rounded-xl border bg-white text-left transition-shadow ${i === index ? "border-accent ring-2 ring-accent" : "border-line hover:shadow-card"}`}
              >
                <div aria-hidden className="pointer-events-none">
                  <SlideFrame>
                    <Slide r={r} index={i} />
                  </SlideFrame>
                </div>
              </button>
              <p className={`mt-1.5 truncate text-xs ${i === index ? "font-semibold text-accent" : "text-muted"}`}>{i + 1}. {s.label}</p>
            </li>
          ))}
        </ol>
      </nav>
      <p className="mt-2 text-xs text-muted">Download PDF opens your browser's print window: choose "Save as PDF". Each slide becomes one landscape page.</p>
      </div>

      {/* Present mode: the element that goes fullscreen. Click or arrow keys to advance. */}
      <div
        ref={stage}
        className={presenting ? "fixed inset-0 z-50 flex flex-col bg-black print:hidden" : "hidden"}
        onClick={(e) => {
          if (e.target.closest("button")) return;
          go(index + 1);
        }}
      >
        {presenting && (
          <>
            <div className="min-h-0 flex-1 p-[2vmin]">
              <SlideFrame fit="contain">
                <Slide r={r} index={index} />
              </SlideFrame>
            </div>
            <div className="flex items-center justify-center gap-4 pb-3 text-sm text-white/60">
              <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10"><ChevronLeft size={20} aria-hidden /></button>
              <span className="tabular-nums">{index + 1} / {SLIDES.length}</span>
              <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10"><ChevronRight size={20} aria-hidden /></button>
              <button type="button" onClick={stopPresenting} aria-label="Exit presentation" className="ml-4 inline-flex h-10 items-center gap-1.5 rounded-full px-3 hover:bg-white/10"><X size={18} aria-hidden /> Exit</button>
            </div>
          </>
        )}
      </div>

      {/* Print copy: every slide at full size, one per page. Off screen until printing. */}
      {printing && (
        <div className="print-deck" aria-hidden>
          {SLIDES.map((s, i) => (
            <div key={s.key} className="print-slide">
              <Slide r={r} index={i} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
