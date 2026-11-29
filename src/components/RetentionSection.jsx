import { useState } from "react";
import { Zap, TriangleAlert } from "lucide-react";
import SectionLabel from "./SectionLabel.jsx";
import Card from "./Card.jsx";
import FadeIn from "./FadeIn.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { LineTrend } from "./charts.jsx";
import { Field } from "./Form.jsx";
import { COLORS } from "../config.js";
import { videos, episodes, shorts, videoById } from "../lib/data.js";
import { averageCurve, curveRows, hookRows, HOOK_BAND } from "../lib/retention.js";
import { fmtDate } from "../lib/dates.js";
import { duration } from "../lib/format.js";

/*
  RETENTION: how long viewers stay. The hook check looks at the 30-second
  mark of each full episode: if people leave in the first 30 seconds, the
  opening didn't promise enough.
*/
const AVG = { episode: averageCurve(videos, "episode"), short: averageCurve(videos, "short") };
const HOOKS = hookRows(episodes);
const byNewest = (a, b) => b.publishedAt.localeCompare(a.publishedAt);
const EP_OPTIONS = [...episodes].sort(byNewest);
const SHORT_OPTIONS = [...shorts].sort(byNewest);
const name = (v) => (v.type === "episode" ? `Eps ${v.episodeNumber}: ${v.topic}` : v.title);

export default function RetentionSection() {
  return (
    <>
      <SectionLabel note={`All ${episodes.length} episodes and ${shorts.length} Shorts since June`}>Retention</SectionLabel>
      <div className="grid gap-6 lg:grid-cols-3">
        <FadeIn i={15} className="lg:col-span-2"><RetentionCurve /></FadeIn>
        <FadeIn i={16} className="grid gap-6">
          <HookCallout kind="best" row={HOOKS.best} />
          <HookCallout kind="worst" row={HOOKS.worst} />
        </FadeIn>
        <FadeIn i={17} className="lg:col-span-3"><HookTable /></FadeIn>
      </div>
    </>
  );
}

function RetentionCurve() {
  const [id, setId] = useState(EP_OPTIONS[0].id);
  const video = videoById.get(id);
  const avg = AVG[video.type];
  const rows = curveRows(video, avg);
  const diff = video.retention.p50 - avg.p50;
  const what = video.type === "episode" ? "the episode average" : "the Shorts average";
  return (
    <Card
      className="h-full"
      title={`${video.type === "episode" ? `Eps ${video.episodeNumber}` : "This Short"} keeps ${Math.round(video.retention.p50)}% of viewers at the halfway point, ${Math.abs(diff).toFixed(1)} pts ${diff >= 0 ? "above" : "below"} ${what}`}
      insight="Share of viewers still watching at each point. The dashed line is the channel average for the same kind of video."
    >
      <div className="mb-4 max-w-md">
        <Field label="Video" htmlFor="retention-video">
          <select
            id="retention-video"
            value={id}
            onChange={(e) => setId(e.target.value)}
            className="w-full rounded-field border border-transparent bg-field px-4 py-3 text-sm text-ink focus:border-accent focus:bg-card focus:outline-none"
          >
            <optgroup label="Full episodes">
              {EP_OPTIONS.map((v) => <option key={v.id} value={v.id}>{name(v)}</option>)}
            </optgroup>
            <optgroup label="Shorts">
              {SHORT_OPTIONS.map((v) => <option key={v.id} value={v.id}>{name(v)}</option>)}
            </optgroup>
          </select>
        </Field>
      </div>
      <LineTrend
        data={rows}
        series={[
          { key: "video", label: video.type === "episode" ? "This episode" : "This Short", color: COLORS.accent },
          { key: "average", label: video.type === "episode" ? "Episode average" : "Shorts average", color: COLORS.grey1, dashed: true },
        ]}
        yFormat={(v) => `${v}%`}
        tipY={(v) => `${v.toFixed(1)}%`}
        tipX={(x) => x}
        yDomain={[0, 100]}
        height={260}
      />
    </Card>
  );
}

function HookCallout({ kind, row }) {
  const best = kind === "best";
  const Icon = best ? Zap : TriangleAlert;
  return (
    <div className="flex h-full flex-col rounded-card border border-line bg-card p-5 shadow-card">
      <p className="flex items-center gap-2 text-[13px] font-medium text-muted">
        <span className={`grid h-7 w-7 place-items-center rounded-lg ${best ? "bg-up-soft text-up" : "bg-down-soft text-down"}`}>
          <Icon size={14} aria-hidden />
        </span>
        {best ? "Best hook" : "Weakest hook"} since June
      </p>
      <p className="mt-3 text-[1.75rem] font-bold leading-none tracking-tight text-ink tabular-nums">{row.s30.toFixed(1)}%</p>
      <p className="mt-1 text-xs text-muted">still watching at 30s ({row.diff >= 0 ? "+" : "−"}{Math.abs(row.diff).toFixed(1)} pts vs average)</p>
      <p className="mt-3 line-clamp-2 text-sm font-semibold leading-snug text-ink">Eps {row.episode.episodeNumber}: {row.episode.topic}</p>
      <p className="text-xs text-muted">{fmtDate(row.episode.publishedAt.slice(0, 10))} · {row.episode.guest.name}</p>
    </div>
  );
}

function HookTable() {
  const rows = [...HOOKS.rows].sort((a, b) => byNewest(a.episode, b.episode));
  const counts = rows.reduce((a, r) => ((a[r.status] = (a[r.status] ?? 0) + 1), a), {});
  return (
    <Card
      title={`${counts.weak ?? 0} of ${rows.length} episodes lose viewers faster than average in the first 30 seconds`}
      insight={`Hook check: share of viewers still watching at 30s, against the episode average of ${HOOKS.avg.toFixed(1)}%. Strong = ${HOOK_BAND}+ pts above, weak = ${HOOK_BAND}+ pts below.`}
    >
      <div className="max-h-[520px] overflow-auto rounded-2xl border border-line">
        <table className="w-full min-w-[720px] table-fixed text-sm">
          <colgroup>
            <col />
            <col className="w-24" />
            <col className="w-20" />
            <col className="w-32" />
            <col className="w-44" />
          </colgroup>
          <thead className="sticky top-0 z-10 bg-card">
            <tr className="border-b border-line text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
              <th scope="col" className="px-4 py-3 text-left font-semibold">Episode</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">At 30s</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">vs avg</th>
              <th scope="col" className="px-4 py-3 text-left font-semibold">Hook</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Avg view duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.episode.id} className="hover:bg-page">
                <td className="px-4 py-2.5">
                  <p className="truncate font-semibold text-ink" title={`Eps ${r.episode.episodeNumber}: ${r.episode.topic}`}>Eps {r.episode.episodeNumber}: {r.episode.topic}</p>
                  <p className="text-xs text-muted">{fmtDate(r.episode.publishedAt.slice(0, 10))}</p>
                </td>
                <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-ink">{r.s30.toFixed(1)}%</td>
                <td className={`px-4 py-2.5 text-right text-xs font-semibold tabular-nums ${r.diff >= 0 ? "text-up" : "text-down"}`}>
                  {r.diff >= 0 ? "+" : "−"}{Math.abs(r.diff).toFixed(1)}
                </td>
                <td className="px-4 py-2.5"><StatusBadge status={r.status} /></td>
                <td className="px-4 py-2.5 text-right tabular-nums text-body">
                  {duration(r.avgViewDurationSec)} <span className="text-xs text-muted">of {duration(r.durationSec)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
