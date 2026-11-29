import { Fragment, useState } from "react";
import { Scissors, Layers, MousePointerClick, Star, ChevronDown, ChevronUp, ArrowDownUp, MonitorPlay, Camera } from "lucide-react";
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";
import { useReducedMotion } from "motion/react";
import PageHeader from "../components/PageHeader.jsx";
import SectionLabel from "../components/SectionLabel.jsx";
import StatCard from "../components/StatCard.jsx";
import Card from "../components/Card.jsx";
import FadeIn from "../components/FadeIn.jsx";
import InsightsCard from "../components/InsightsCard.jsx";
import { COLORS } from "../config.js";
import { videos, igPosts, episodes, meta } from "../lib/data.js";
import { clipList, episodeRows, clipInsights, clickRate, MIN_AGE_DAYS } from "../lib/clips.js";
import { fmtDate, fmtRange, PERIOD_START, TODAY } from "../lib/dates.js";
import { int, pct, compact } from "../lib/format.js";
import { median } from "../lib/metrics.js";

/*
  Clips page: how Shorts and Reels feed the full episodes.
  Covers the whole dataset (1 Jun to 30 Nov) because clips keep sending
  viewers to an episode for weeks after it comes out.
*/
const CLIPS = clipList(videos, igPosts);
const ROWS = episodeRows(episodes, CLIPS);
const INSIGHTS = clipInsights(ROWS, CLIPS, meta.viralEpisodeId);
const TOP_CLIP = [...CLIPS].sort((a, b) => b.views - a.views)[0];

const COLUMNS = [
  { key: "published", label: "Episode", get: (r) => r.episode.publishedAt, align: "left" },
  { key: "clipCount", label: "Clips", get: (r) => r.clipCount },
  { key: "clipViews", label: "Clip views", get: (r) => r.clipViews },
  { key: "clicks", label: "Clicks to episode", get: (r) => r.clicks },
  { key: "episodeViews", label: "Episode views", get: (r) => r.episodeViews },
];

export default function Clips({ page }) {
  const shorts = CLIPS.filter((c) => c.format === "Short");
  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle} />

      <SectionLabel note={`${fmtRange(PERIOD_START, TODAY)}. A clip is a YouTube Short or an Instagram Reel cut from an episode.`}>Overview</SectionLabel>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeIn i={0}><StatCard label="Clips published" icon={Scissors} value={CLIPS.length} format={int} note={`${shorts.length} Shorts and ${CLIPS.length - shorts.length} Reels`} /></FadeIn>
        <FadeIn i={1}><StatCard label="Avg clips per episode" icon={Layers} value={CLIPS.length / episodes.length} format={(x) => x.toFixed(1)} note={`Across ${episodes.length} episodes`} /></FadeIn>
        <FadeIn i={2}><StatCard label="Shorts → Episode click rate" icon={MousePointerClick} value={clickRate(shorts)} format={(x) => pct(x, 2)} note="Clips driving full episodes" /></FadeIn>
        <FadeIn i={3}>
          <StatCard variant="secondary" label="Top clip" icon={Star} value={TOP_CLIP.views} format={compact} note={`${TOP_CLIP.format}: ${TOP_CLIP.title}`} />
        </FadeIn>
      </div>

      <div className="mt-8 grid gap-6">
        <FadeIn i={4}><EpisodeTable /></FadeIn>
        <FadeIn i={5}><ClipFitChart /></FadeIn>
        <FadeIn i={6}>
          <InsightsCard title="What the clips tell us" insight="Built from the numbers above. They update if the data changes." items={INSIGHTS} />
        </FadeIn>
      </div>
    </>
  );
}

function EpisodeTable() {
  const [sort, setSort] = useState({ key: "clicks", dir: -1 });
  const [open, setOpen] = useState(null);
  const col = COLUMNS.find((c) => c.key === sort.key);
  const rows = [...ROWS].sort((a, b) => (col.get(a) > col.get(b) ? 1 : -1) * sort.dir);
  const toggleSort = (key) => setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: -1 }));
  const best = [...ROWS].sort((a, b) => b.clicks - a.clicks)[0];

  return (
    <Card
      title={`Eps ${best.episode.episodeNumber}'s clips sent the most viewers to a full episode: ${compact(best.clicks)}`}
      insight="Every episode since June with its clips. Click a column to sort, click a row to see its clips."
    >
      <div className="max-h-[640px] overflow-auto rounded-2xl border border-line">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="sticky top-0 z-10 bg-card">
            <tr className="border-b border-line">
              {COLUMNS.map((c) => {
                const active = sort.key === c.key;
                const Icon = !active ? ArrowDownUp : sort.dir === -1 ? ChevronDown : ChevronUp;
                return (
                  <th key={c.key} scope="col" aria-sort={active ? (sort.dir === -1 ? "descending" : "ascending") : "none"} className={`px-4 py-3 ${c.align === "left" ? "text-left" : "text-right"}`}>
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      className={`inline-flex min-h-8 items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] ${active ? "text-accent" : "text-muted hover:text-ink"}`}
                    >
                      {c.label}
                      <Icon size={13} aria-hidden />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isOpen = open === r.episode.id;
              return (
                <Fragment key={r.episode.id}>
                  <tr className={`border-b border-line transition-colors ${isOpen ? "bg-accent-soft" : "hover:bg-page"}`}>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? null : r.episode.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center gap-3 text-left"
                      >
                        <ChevronDown size={16} className={`shrink-0 text-muted transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-ink">Eps {r.episode.episodeNumber}: {r.episode.topic}</span>
                          <span className="block text-xs text-muted">
                            {fmtDate(r.episode.publishedAt.slice(0, 10))} · {r.episode.guest.name}
                            {!r.mature && ` · under ${MIN_AGE_DAYS} days old`}
                          </span>
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{r.clipCount}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{compact(r.clipViews)}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-ink">{int(r.clicks)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{compact(r.episodeViews)}</td>
                  </tr>
                  {isOpen && (
                    <tr className="border-b border-line bg-page/60">
                      <td colSpan={5} className="px-4 py-4">
                        <ClipList row={r} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function ClipList({ row }) {
  if (!row.clips.length) return <p className="py-2 text-sm text-muted">No clips were cut from this episode.</p>;
  return (
    <ul className="grid gap-2 md:grid-cols-2">
      {row.clips.map((c) => {
        const best = c.id === row.best.id;
        const Icon = c.platform === "youtube" ? MonitorPlay : Camera;
        return (
          <li key={c.id} className={`flex items-center gap-3 rounded-xl border bg-card p-3 ${best ? "border-accent ring-1 ring-accent" : "border-line"}`}>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${best ? "bg-accent text-white" : "bg-page text-body"}`} aria-hidden>
              <Icon size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink" title={c.title}>{c.title}</p>
              <p className="text-xs text-muted">
                {best && <span className="mr-1.5 font-semibold text-accent">Best clip ·</span>}
                {c.format} · {fmtDate(c.publishedAt.slice(0, 10))}
              </p>
            </div>
            <div className="shrink-0 text-right text-xs">
              <p className="font-semibold tabular-nums text-ink">{compact(c.views)} views</p>
              <p className="tabular-nums text-muted">{int(c.clicks)} clicks</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ClipFitChart() {
  const reduce = useReducedMotion();
  const data = ROWS.filter((r) => r.clipViews > 0).map((r) => ({
    x: r.clipViews, y: r.episodeViews, n: r.clipCount, label: `Eps ${r.episode.episodeNumber}: ${r.episode.topic}`, viral: r.episode.id === meta.viralEpisodeId,
  }));
  // Typical ratio of clip views to episode views. Dots right of the
  // dashed line clipped better than usual for this channel.
  const ratio = median(data.map((d) => d.x / d.y));
  const best = [...data].sort((a, b) => b.x / b.y - a.x / a.y)[0];
  // Shared log range with clean 1-2-5 ticks (5k, 10k, 20k, 50k...)
  const lo = Math.min(...data.flatMap((d) => [d.x, d.y]));
  const hi = Math.max(...data.flatMap((d) => [d.x, d.y]));
  const steps = [];
  for (let p = 1e3; p <= 1e8; p *= 10) steps.push(p, 2 * p, 5 * p);
  const domain = [steps.filter((t) => t <= lo).at(-1), steps.find((t) => t >= hi)];
  const ticks = steps.filter((t) => t >= domain[0] && t <= domain[1]);
  // Dashed line y = x / ratio, kept inside the plot area
  const lineStart = Math.max(domain[0], domain[0] * ratio);
  return (
    <Card
      title={`${best.label.split(":")[0]} clips best: its clips got ${(best.x / best.y).toFixed(1)}x the episode's views, against ${ratio.toFixed(1)}x for a typical episode`}
      insight={`Each dot is an episode. The dashed line is the typical ratio (${ratio.toFixed(1)}x). Dots to the right clipped better than usual, so the topic travels well as short video. Log scale, so the viral episode fits.`}
    >
      <div style={{ height: 340 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={COLORS.line} />
            <XAxis type="number" dataKey="x" scale="log" domain={domain} ticks={ticks} tickFormatter={compact} tick={{ fontSize: 11, fill: COLORS.muted }} tickLine={false}
              label={{ value: "Clip views (all clips of the episode)", position: "insideBottom", offset: -12, fontSize: 11, fill: COLORS.body }} />
            <YAxis type="number" dataKey="y" scale="log" domain={domain} ticks={ticks} tickFormatter={compact} tick={{ fontSize: 11, fill: COLORS.muted }} tickLine={false} width={56}
              label={{ value: "Episode views", angle: -90, position: "insideLeft", offset: 10, fontSize: 11, fill: COLORS.body }} />
            <ZAxis range={[60, 60]} />
            <ReferenceLine segment={[{ x: lineStart, y: lineStart / ratio }, { x: domain[1], y: domain[1] / ratio }]} stroke={COLORS.grey2} strokeDasharray="5 4" ifOverflow="hidden" />
            <Tooltip
              cursor={{ strokeDasharray: "3 3", stroke: COLORS.grey3 }}
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <div className="max-w-64 rounded-xl border border-line bg-card px-3.5 py-2.5 text-xs shadow-pop">
                    <p className="mb-1 font-semibold text-ink">{payload[0].payload.label}</p>
                    <p className="text-body">Clip views <span className="float-right ml-4 font-semibold text-ink">{int(payload[0].payload.x)}</span></p>
                    <p className="text-body">Episode views <span className="float-right ml-4 font-semibold text-ink">{int(payload[0].payload.y)}</span></p>
                    <p className="text-body">Clips <span className="float-right ml-4 font-semibold text-ink">{payload[0].payload.n}</span></p>
                  </div>
                ) : null
              }
            />
            <Scatter data={data} isAnimationActive={!reduce} shape={(p) => <circle cx={p.cx} cy={p.cy} r={p.payload.viral ? 7 : 5} fill={COLORS.accent} fillOpacity={p.payload.viral ? 1 : 0.7} stroke="#fff" strokeWidth={1.5} />} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
