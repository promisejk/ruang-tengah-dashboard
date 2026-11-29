import { useEffect, useRef, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import { Mic, ArrowUpRight, ArrowDownRight, ArrowRight, Trophy, Scissors, FlaskConical } from "lucide-react";
import StatusBadge from "../StatusBadge.jsx";
import { COLORS, HONESTY_LABEL, PODCAST_FULL } from "../../config.js";
import { DAY_NAMES, fmtDate } from "../../lib/dates.js";
import { WINDOWS } from "../../lib/report.js";
import { compact, int, pct } from "../../lib/format.js";

/*
  The monthly report as slides. Every slide is laid out once at
  1280 x 720 (16:9) and SlideFrame scales it to whatever box it sits in:
  the big view, a thumbnail, a phone, fullscreen, or a printed page.
  Charts get fixed pixel sizes for the same reason.
*/
export const W = 1280;
export const H = 720;

export function SlideFrame({ children, fit = "width", className = "" }) {
  const box = useRef(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = box.current;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setScale(fit === "contain" ? Math.min(r.width / W, r.height / H) : r.width / W);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);
  return (
    <div ref={box} className={`relative ${fit === "contain" ? "h-full w-full" : "aspect-video w-full"} ${className}`}>
      <div
        className="absolute left-1/2 top-1/2 origin-center"
        style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${scale})`, visibility: scale ? "visible" : "hidden" }}
      >
        {children}
      </div>
    </div>
  );
}

// ---------- Shared slide chrome ----------
function Shell({ r, n, total, title, sub, children, bare = false }) {
  return (
    <div className="flex h-full w-full flex-col bg-white px-[72px] pb-[36px] pt-[56px] text-ink">
      {!bare && (
        <header>
          <h2 className="max-w-[1080px] text-[38px] font-bold leading-[1.15] tracking-tight">{title}</h2>
          {sub && <p className="mt-3 max-w-[1000px] text-[19px] leading-snug text-body">{sub}</p>}
        </header>
      )}
      <div className={`min-h-0 flex-1 ${bare ? "" : "mt-9"}`}>{children}</div>
      <footer className="mt-6 flex items-center justify-between border-t border-line pt-4 text-[13px] text-muted">
        <span>{PODCAST_FULL} · Monthly Report · {r.monthLong}</span>
        <span>{HONESTY_LABEL}</span>
        <span className="tabular-nums">{n} / {total}</span>
      </footer>
    </div>
  );
}

function Change({ value, unit, prev }) {
  if (value == null) return <span className="text-[15px] text-muted">No {prev} data</span>;
  if (Math.abs(value) < 0.00005) return <span className="text-[16px] font-semibold text-muted">No change <span className="font-normal">vs {prev}</span></span>;
  const up = value >= 0;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  const text = unit === "pts" ? `${Math.abs(value * 100).toFixed(2)} pts` : `${Math.abs(value * 100).toFixed(1)}%`;
  return (
    <span className={`inline-flex items-center gap-1 text-[16px] font-semibold ${up ? "text-up" : "text-down"}`}>
      <Arrow size={18} strokeWidth={2.4} aria-hidden />
      <span className="sr-only">{up ? "up" : "down"}</span>
      {text} <span className="font-normal text-muted">vs {prev}</span>
    </span>
  );
}

// ---------- The 11 slides ----------
function TitleSlide({ r, n, total }) {
  return (
    <Shell r={r} n={n} total={total} bare>
      <div className="flex h-full">
        <div className="mr-14 w-3 rounded-full bg-accent" />
        <div className="flex flex-col justify-center">
          <span className="mb-10 grid h-16 w-16 place-items-center rounded-2xl bg-accent text-white">
            <Mic size={30} strokeWidth={2.2} aria-hidden />
          </span>
          <p className="text-[20px] font-semibold uppercase tracking-[0.12em] text-accent">{PODCAST_FULL}</p>
          <h1 className="mt-4 text-[68px] font-bold leading-[1.05] tracking-tight">Monthly Social Media Report</h1>
          <p className="mt-5 text-[34px] font-semibold text-body">{r.monthLong}</p>
          <p className="mt-14 text-[20px] text-body">Prepared by Darrel, Social Media Manager</p>
          <p className="mt-2 text-[16px] text-muted">YouTube and Instagram · {HONESTY_LABEL}</p>
        </div>
      </div>
    </Shell>
  );
}

function SummarySlide({ r, n, total }) {
  return (
    <Shell r={r} n={n} total={total} title={r.summaryTitle} sub={`Executive summary for ${r.month}.`}>
      <ol className="space-y-7">
        {r.summary.map((s, i) => (
          <li key={i} className="flex gap-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-[20px] font-bold text-accent">{i + 1}</span>
            <p className="pt-1.5 text-[25px] leading-snug text-ink">{s}</p>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

function Tile({ m, prev }) {
  return (
    <div className="rounded-[22px] border border-line p-6">
      <p className="text-[16px] font-medium text-muted">{m.label}</p>
      <p className="mt-2 text-[36px] font-bold leading-none tracking-tight tabular-nums">{m.format(m.value)}</p>
      <p className="mt-3"><Change value={m.change} unit={m.unit} prev={prev} /></p>
    </div>
  );
}

function HeadlineSlide({ r, n, total }) {
  const h = r.headline;
  return (
    <Shell r={r} n={n} total={total} title={h.title} sub={h.hasPrev ? `${r.month} compared with ${h.prevLabel}.` : "June is the first month in the dataset."}>
      <div className="grid grid-cols-2 gap-10">
        <section>
          <p className="mb-4 text-[14px] font-semibold uppercase tracking-[0.1em] text-muted">YouTube</p>
          <div className="grid grid-cols-2 gap-4">{h.youtube.map((m) => <Tile key={m.key} m={m} prev={h.prevLabel} />)}</div>
        </section>
        <section>
          <p className="mb-4 text-[14px] font-semibold uppercase tracking-[0.1em] text-muted">Instagram</p>
          <div className="grid grid-cols-2 gap-4">{h.instagram.map((m) => <Tile key={m.key} m={m} prev={h.prevLabel} />)}</div>
        </section>
      </div>
    </Shell>
  );
}

function KpiSlide({ r, n, total }) {
  return (
    <Shell r={r} n={n} total={total} title={r.kpis.title} sub="Monthly targets set in June. Counts are compared at month end, views as a monthly total.">
      <table className="w-full text-[20px]">
        <thead>
          <tr className="border-b-2 border-line text-left text-[14px] font-semibold uppercase tracking-[0.08em] text-muted">
            <th className="pb-4 font-semibold">KPI</th>
            <th className="pb-4 text-right font-semibold">Target</th>
            <th className="pb-4 text-right font-semibold">Actual</th>
            <th className="w-[300px] pb-4 pl-10 font-semibold">Progress</th>
            <th className="pb-4 pl-6 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {r.kpis.rows.map((k) => {
            const fmt = k.kind === "rate" ? (x) => pct(x, 2) : k.kind === "total" ? compact : int;
            const bar = k.status === "on-track" ? "bg-up" : k.status === "at-risk" ? "bg-warn" : "bg-down";
            return (
              <tr key={k.key} className="border-b border-line">
                <td className="py-6 font-semibold">{k.label}</td>
                <td className="py-6 text-right tabular-nums text-body">{fmt(k.target)}</td>
                <td className="py-6 text-right font-bold tabular-nums">{fmt(k.actual)}</td>
                <td className="py-6 pl-10">
                  <div className="h-3 rounded-full bg-page"><div className={`h-3 rounded-full ${bar}`} style={{ width: `${Math.min(1, k.progress) * 100}%` }} /></div>
                  <p className="mt-1.5 text-[14px] text-muted">{(Math.round(k.progress * 1000) / 10).toFixed(1)}% of target</p>
                </td>
                <td className="py-6 pl-6"><span className="inline-block origin-left scale-[1.35]"><StatusBadge status={k.status} /></span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Shell>
  );
}

function MiniLine({ rows, label, net }) {
  const ticks = rows.filter((_, i) => i % 7 === 0).map((r) => r.x);
  return (
    <div className="rounded-[22px] border border-line p-6">
      <div className="flex items-baseline justify-between">
        <p className="text-[18px] font-semibold">{label}</p>
        <p className={`text-[18px] font-bold ${net >= 0 ? "text-up" : "text-down"}`}>{net >= 0 ? "+" : "−"}{int(Math.abs(net))}</p>
      </div>
      <LineChart width={496} height={300} data={rows} margin={{ top: 16, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke={COLORS.line} vertical={false} />
        <XAxis dataKey="x" ticks={ticks} tickFormatter={(d) => fmtDate(d)} tick={{ fontSize: 13, fill: COLORS.muted }} tickLine={false} axisLine={{ stroke: COLORS.line }} />
        <YAxis domain={["auto", "auto"]} tickFormatter={compact} tick={{ fontSize: 13, fill: COLORS.muted }} tickLine={false} axisLine={false} width={56} />
        <Line type="monotone" dataKey="y" stroke={COLORS.accent} strokeWidth={3} dot={false} isAnimationActive={false} />
      </LineChart>
      <p className="text-[14px] text-muted">{int(rows[0].y)} on {fmtDate(rows[0].x)} to {int(rows.at(-1).y)} on {fmtDate(rows.at(-1).x)}</p>
    </div>
  );
}

function GrowthSlide({ r, n, total }) {
  const g = r.growth;
  return (
    <Shell r={r} n={n} total={total} title={g.title} sub="Net change across the month: new subscribers and followers minus the ones who left.">
      <div className="grid grid-cols-2 gap-8">
        <MiniLine rows={g.subs} label="YouTube subscribers" net={g.subsNet} />
        <MiniLine rows={g.followers} label="Instagram followers" net={g.folNet} />
      </div>
    </Shell>
  );
}

function TopSlide({ r, n, total, data, platform }) {
  return (
    <Shell r={r} n={n} total={total} title={data.title} sub={platform === "youtube" ? `Most viewed videos in ${r.month}, including older ones.` : `Posts published in ${r.month}, ranked by accounts reached.`}>
      <div className="grid grid-cols-3 gap-6">
        {data.items.map((it, i) => (
          <article key={it.id} className={`flex flex-col rounded-[22px] border p-6 ${i === 0 ? "border-accent ring-2 ring-accent" : "border-line"}`}>
            <div className="flex items-center gap-3">
              <span className={`grid h-10 w-10 place-items-center rounded-xl text-[18px] font-bold ${i === 0 ? "bg-accent text-white" : "bg-page text-body"}`}>{i + 1}</span>
              <span className="rounded-lg bg-page px-2.5 py-1 text-[14px] font-semibold text-body">{it.type}</span>
            </div>
            <p className="mt-5 line-clamp-3 text-[21px] font-bold leading-snug">{it.title}</p>
            <p className="mt-1.5 text-[15px] text-muted">{it.meta}</p>
            <p className="mt-5 text-[42px] font-bold leading-none tracking-tight text-accent tabular-nums">{it.value}</p>
            <p className="mt-1 text-[15px] text-muted">{it.valueLabel}</p>
            <p className="mt-5 border-t border-line pt-4 text-[16px] leading-snug text-body"><span className="font-semibold text-ink">Why it worked: </span>{it.why}</p>
          </article>
        ))}
      </div>
    </Shell>
  );
}

function TimesSlide({ r, n, total }) {
  const t = r.times;
  const vals = Object.values(t.cells).filter((c) => c.n >= 3).map((c) => c.avg);
  const min = Math.min(...vals), max = Math.max(...vals);
  const level = (v) => (max === min ? 3 : Math.min(5, Math.floor(((v - min) / (max - min)) * 6)));
  return (
    <Shell r={r} n={n} total={total} title={t.title} sub={`Index per day and 2-hour slot, where 1.00 is a normal post for its format. ${t.count} posts and stories.`}>
      <div className="grid grid-cols-[380px_1fr] gap-12">
        <ol className="space-y-4">
          {t.top.map((c, i) => (
            <li key={c.label} className="rounded-[22px] border border-line px-5 py-4">
              <p className="text-[22px] font-bold"><span className="mr-2 text-muted">#{i + 1}</span>{c.label}</p>
              <p className="mt-1 text-[17px] text-body"><span className="font-bold text-accent">{c.avg.toFixed(2)}x</span> a normal post · {c.n} posts</p>
            </li>
          ))}
        </ol>
        <div>
          <div className="grid grid-cols-[110px_repeat(8,1fr)] gap-1.5">
            <div />
            {WINDOWS.map((w) => <div key={w} className="pb-1 text-center text-[13px] text-muted">{String(w).padStart(2, "0")}:00</div>)}
            {DAY_NAMES.map((day, dow) => (
              <div key={day} className="contents">
                <div className="flex items-center text-[15px] font-medium">{day}</div>
                {WINDOWS.map((w) => {
                  const c = t.cells[`${dow}|${w}`];
                  const ok = c && c.n >= 3;
                  const lv = ok ? level(c.avg) : null;
                  return (
                    <div key={w} className={`flex h-[40px] items-center justify-center rounded-lg text-[13px] font-semibold tabular-nums ${ok ? (lv >= 4 ? "text-white" : "text-ink/70") : "border border-dashed border-grey-3"}`} style={{ background: ok ? COLORS.heat[lv] : "#fff" }}>
                      {ok ? c.avg.toFixed(1) : ""}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-muted">Blank: fewer than 3 posts in that slot this month.</p>
        </div>
      </div>
    </Shell>
  );
}

function ClipsTestsSlide({ r, n, total }) {
  const c = r.clipsTests;
  return (
    <Shell r={r} n={n} total={total} title={c.title} sub={`${c.clipCount} clips (Shorts and Reels) published in ${r.month}.`}>
      <div className="grid grid-cols-2 gap-8">
        <section className="rounded-[22px] border border-line p-7">
          <p className="flex items-center gap-2 text-[15px] font-semibold uppercase tracking-[0.08em] text-muted"><Scissors size={18} aria-hidden /> Best clip of the month</p>
          {c.best ? (
            <>
              <p className="mt-5 text-[24px] font-bold leading-snug">{c.best.title}</p>
              <p className="mt-1.5 text-[16px] text-muted">{c.best.format} · {fmtDate(c.best.publishedAt.slice(0, 10))}{c.best.parent ? ` · from ${c.best.parent}` : ""}</p>
              <div className="mt-7 grid grid-cols-2 gap-6">
                <div><p className="text-[40px] font-bold leading-none text-accent tabular-nums">{int(c.best.clicks)}</p><p className="mt-1.5 text-[15px] text-muted">clicks to the full episode</p></div>
                <div><p className="text-[40px] font-bold leading-none tabular-nums">{compact(c.best.views)}</p><p className="mt-1.5 text-[15px] text-muted">views</p></div>
              </div>
            </>
          ) : (
            <p className="mt-5 text-[20px] text-body">No clips were published this month.</p>
          )}
        </section>
        <section className="rounded-[22px] border border-line p-7">
          <p className="flex items-center gap-2 text-[15px] font-semibold uppercase tracking-[0.08em] text-muted"><FlaskConical size={18} aria-hidden /> A/B tests finished</p>
          {c.tests.length ? (
            <ul className="mt-5 space-y-5">
              {c.tests.map((t) => (
                <li key={t.id}>
                  <p className="text-[20px] font-bold leading-snug">{t.episode}</p>
                  <p className="mt-1 text-[15px] text-muted">Tested the {t.element} · ended {fmtDate(t.endDate)}</p>
                  {t.winnerVariant ? (
                    <p className="mt-3 flex items-start gap-2 text-[17px] leading-snug">
                      <Trophy size={20} className="mt-0.5 shrink-0 text-up" aria-hidden />
                      <span>Variant {t.winnerVariant.id} won with {pct(t.winnerVariant.watchTimeShare, 1)} of watch time: <span className="font-semibold">"{t.element === "thumbnail" ? `${t.winnerVariant.thumbnailText || "no text"} thumbnail` : t.winnerVariant.title}"</span></span>
                    </p>
                  ) : (
                    <p className="mt-3 text-[17px] text-body">No clear winner: no variant led by 3 or more points.</p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-[20px] text-body">No A/B test finished this month.</p>
          )}
        </section>
      </div>
    </Shell>
  );
}

function InsightsSlide({ r, n, total }) {
  return (
    <Shell r={r} n={n} total={total} title={`3 things the data says about ${r.month}`} sub="Picked by rules that check the data; each one only appears when the numbers support it.">
      <div className="grid grid-cols-3 gap-6">
        {r.insights.map((x, i) => (
          <article key={x.key} className="rounded-[22px] bg-page p-7">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-soft text-[19px] font-bold text-accent">{i + 1}</span>
            <p className="mt-6 text-[25px] font-bold leading-snug">{x.insight.headline}</p>
            <p className="mt-3 text-[17px] leading-relaxed text-body">{x.insight.body}</p>
          </article>
        ))}
      </div>
    </Shell>
  );
}

function ActionsSlide({ r, n, total }) {
  return (
    <Shell r={r} n={n} total={total} title={`3 actions for ${r.nextMonth}`} sub="Each action answers one insight from the previous slide.">
      <ol className="space-y-5">
        {r.insights.map((x, i) => (
          <li key={x.key} className="grid grid-cols-[1fr_44px_1.25fr] items-center gap-5 rounded-[22px] border border-line p-6">
            <div>
              <p className="text-[14px] font-semibold uppercase tracking-[0.08em] text-muted">Because</p>
              <p className="mt-1 text-[19px] leading-snug text-body">{x.insight.headline}</p>
            </div>
            <ArrowRight size={30} className="text-accent" aria-hidden />
            <div>
              <p className="text-[23px] font-bold leading-snug"><span className="mr-2 text-accent">{i + 1}.</span>{x.action.headline}</p>
              <p className="mt-1.5 text-[16px] leading-snug text-body">{x.action.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

export const SLIDES = [
  { key: "title", label: "Title", C: TitleSlide },
  { key: "summary", label: "Executive summary", C: SummarySlide },
  { key: "headline", label: "Headline numbers", C: HeadlineSlide },
  { key: "kpis", label: "KPI scorecard", C: KpiSlide },
  { key: "growth", label: "Growth", C: GrowthSlide },
  { key: "yt", label: "Top YouTube", C: (p) => <TopSlide {...p} data={p.r.topYouTube} platform="youtube" /> },
  { key: "ig", label: "Top Instagram", C: (p) => <TopSlide {...p} data={p.r.topInstagram} platform="instagram" /> },
  { key: "times", label: "Posting times", C: TimesSlide },
  { key: "clips", label: "Clips and A/B", C: ClipsTestsSlide },
  { key: "insights", label: "Insights", C: InsightsSlide },
  { key: "actions", label: "Action plan", C: ActionsSlide },
];

export function Slide({ r, index }) {
  const { C } = SLIDES[index];
  return <C r={r} n={index + 1} total={SLIDES.length} />;
}
