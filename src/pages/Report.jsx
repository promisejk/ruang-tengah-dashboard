import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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

  useEffect(() => {
    const onKey = (e) => {
      if (ignoreKeys(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") setIndex((i) => Math.min(last, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  return (
    <>
      <PageHeader icon={page.icon} title={`${page.label} · ${r.monthLong}`} subtitle={page.subtitle} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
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
    </>
  );
}
