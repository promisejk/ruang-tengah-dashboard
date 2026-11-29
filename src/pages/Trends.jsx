import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import FadeIn from "../components/FadeIn.jsx";
import { COLORS } from "../config.js";
import { trends } from "../lib/data.js";
import { fmtRange } from "../lib/dates.js";
import { compact, signedPct } from "../lib/format.js";

/*
  Two ranked lists from trends.json: podcasts by views this week, and
  clips by total views. Every channel name is fictional. Ruang Tengah's
  own row is highlighted when it makes the list.
*/
export default function Trends({ page }) {
  const week = fmtRange(...trends.week.split(" to "));
  const us = trends.podcasts.find((p) => p.isUs);
  const fastestClip = [...trends.clips].sort((a, b) => b.growthPct - a.growthPct)[0];
  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle} />
      <p className="-mt-5 mb-6 text-xs text-muted">Week of {week}. Fictional channels, simulated numbers.</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn>
          <Card
            className="h-full"
            title={us ? `Ruang Tengah ranks #${us.rank} among trending podcasts this week` : "Ruang Tengah is outside the top 10 this week"}
            insight={`Top 10 Indonesian podcasts on YouTube by views this week. Growth compares with the week before.`}
          >
            <TrendTable
              rows={trends.podcasts.map((p) => ({ key: p.name, rank: p.rank, prevRank: p.prevRank, title: p.name, meta: p.category, views: p.weeklyViews, growth: p.growthPct, weekly: p.weekly, highlight: p.isUs }))}
              viewsLabel="Views this week"
            />
          </Card>
        </FadeIn>
        <FadeIn i={1}>
          <Card
            className="h-full"
            title={`"${trends.clips[0].title}" leads trending clips with ${compact(trends.clips[0].views)} views`}
            insight={`Top 10 podcast clips by total views. Fastest growing: "${fastestClip.title}" (${signedPct(fastestClip.growthPct, 0)} this week).`}
          >
            <TrendTable
              rows={trends.clips.map((c) => ({ key: c.title, rank: c.rank, prevRank: c.prevRank, title: c.title, meta: c.channel, views: c.views, growth: c.growthPct, weekly: c.weekly }))}
              viewsLabel="Total views"
            />
          </Card>
        </FadeIn>
      </div>
    </>
  );
}

function TrendTable({ rows, viewsLabel }) {
  return (
    <table className="w-full table-fixed text-sm">
      <colgroup>
        <col className="w-14" />
        <col />
        <col className="hidden w-24 sm:table-column" />
        <col className="w-24" />
        <col className="w-16" />
      </colgroup>
      <thead>
        <tr className="text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
          <th className="pb-3 pr-2 font-semibold">#</th>
          <th className="pb-3 pr-2 font-semibold">Name</th>
          <th className="hidden pb-3 pr-2 font-semibold sm:table-cell">8 weeks</th>
          <th className="pb-3 pr-2 text-right font-semibold">{viewsLabel}</th>
          <th className="pb-3 text-right font-semibold">Growth</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {rows.map((r) => (
          <tr key={r.key} className={r.highlight ? "bg-accent-soft" : ""}>
            <td className="py-3 pl-1 pr-2 align-middle">
              <span className={`text-sm font-bold tabular-nums ${r.highlight ? "text-accent" : "text-ink"}`}>{r.rank}</span>
              <RankMove now={r.rank} before={r.prevRank} />
            </td>
            <td className="py-3 pr-3">
              <p className={`line-clamp-2 font-semibold leading-snug ${r.highlight ? "text-accent" : "text-ink"}`} title={r.title}>{r.title}</p>
              <p className="truncate text-xs text-muted">{r.meta}</p>
            </td>
            <td className="hidden py-3 pr-2 sm:table-cell"><Sparkline values={r.weekly} highlight={r.highlight} /></td>
            <td className="py-3 pr-2 text-right font-semibold tabular-nums text-ink">{compact(r.views)}</td>
            <td className={`py-3 pr-1 text-right text-xs font-semibold tabular-nums ${r.growth >= 0 ? "text-up" : "text-down"}`}>{signedPct(r.growth, 0)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ▲2 = moved up two places since last week, ▼1 = down one, "new" = entered the top 10
function RankMove({ now, before }) {
  if (before > 10) return <span className="ml-1 text-[10px] font-semibold text-accent">new</span>;
  const d = before - now;
  if (d === 0) return <span className="ml-1 text-[10px] text-muted" aria-label="no change">·</span>;
  return (
    <span className={`ml-1 text-[10px] font-semibold ${d > 0 ? "text-up" : "text-down"}`} aria-label={`${d > 0 ? "up" : "down"} ${Math.abs(d)}`}>
      {d > 0 ? "▲" : "▼"}{Math.abs(d)}
    </span>
  );
}

function Sparkline({ values, highlight }) {
  const w = 72, h = 24;
  const min = Math.min(...values), max = Math.max(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - 2 - ((v - min) / (max - min || 1)) * (h - 4)}`).join(" ");
  return (
    <svg width={w} height={h} aria-hidden>
      <polyline points={pts} fill="none" stroke={highlight ? COLORS.accent : COLORS.grey1} strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
