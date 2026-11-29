import { useState } from "react";
import { Link } from "react-router";
import { Users, Eye, Clock, MousePointerClick, Heart, Radio, ImageIcon, ArrowRight, MonitorPlay, Camera, CalendarDays } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DateFilter from "../components/DateFilter.jsx";
import ProfileCard from "../components/ProfileCard.jsx";
import StatCard from "../components/StatCard.jsx";
import Card from "../components/Card.jsx";
import SectionLabel from "../components/SectionLabel.jsx";
import FadeIn from "../components/FadeIn.jsx";
import KpiTargets from "../components/KpiTargets.jsx";
import { LineTrend } from "../components/charts.jsx";
import { Segmented } from "../components/Form.jsx";
import { COLORS } from "../config.js";
import { channelDaily, videos, igDaily, igPosts, scheduled, viralEpisode } from "../lib/data.js";
import { rangeFor, fmtDate, fmtTime, parseWIB, DAY_NAMES } from "../lib/dates.js";
import { sumField, valueOn, change, shortsClickRate, igEngagementRate, publishedIn } from "../lib/metrics.js";
import { daily, weeklyEngagement, monthTicks, weekLabel } from "../lib/series.js";
import { int, pct, compact } from "../lib/format.js";

/*
  Overview: the selected range vs the range before it, YouTube left and
  Instagram right. `range` is state: when the filter changes it, React
  re-runs this function and every number below updates.
*/
const ENGAGEMENT = weeklyEngagement(videos, igPosts);

export default function Overview({ page }) {
  const [range, setRange] = useState("week");
  const r = rangeFor(range);
  const cmp = r.compareLabel;

  // YouTube
  const subsNow = valueOn(channelDaily, "subscribers", r.to);
  const subsPrev = valueOn(channelDaily, "subscribers", r.prevTo);
  const views = sumField(channelDaily, "views", r.from, r.to);
  const viewsPrev = sumField(channelDaily, "views", r.prevFrom, r.prevTo);
  const hours = sumField(channelDaily, "watchHours", r.from, r.to);
  const hoursPrev = sumField(channelDaily, "watchHours", r.prevFrom, r.prevTo);
  const click = shortsClickRate(videos, r.from, r.to);
  const clickPrev = shortsClickRate(videos, r.prevFrom, r.prevTo);

  // Instagram
  const folNow = valueOn(igDaily, "followers", r.to);
  const folPrev = valueOn(igDaily, "followers", r.prevTo);
  const reach = sumField(igDaily, "reach", r.from, r.to);
  const reachPrev = sumField(igDaily, "reach", r.prevFrom, r.prevTo);
  const postsNow = publishedIn(igPosts, r.from, r.to);
  const postsPrev = publishedIn(igPosts, r.prevFrom, r.prevTo);
  const er = igEngagementRate(postsNow);
  const erPrev = igEngagementRate(postsPrev);

  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle}>
        <DateFilter value={range} onChange={setRange} />
      </PageHeader>
      {range === "last30" && (
        <p className="-mt-5 mb-6 text-xs text-muted">
          Data ends on 30 Nov, so the last 30 days and this month cover the same days. They differ only in what they are compared with.
        </p>
      )}

      <KpiTargets rangeEnd={r.to} />

      <SectionLabel>Platforms</SectionLabel>
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-label="YouTube" className="space-y-4">
          <FadeIn><ProfileCard platform="youtube" /></FadeIn>
          <div className="grid grid-cols-2 gap-4">
            <FadeIn i={1}><StatCard label="Subscribers" icon={Users} value={subsNow} format={int} change={change(subsNow, subsPrev)} compareLabel={cmp} /></FadeIn>
            <FadeIn i={2}><StatCard label="Views" icon={Eye} value={views} format={compact} change={change(views, viewsPrev)} compareLabel={cmp} /></FadeIn>
            <FadeIn i={3}><StatCard label="Watch hours" icon={Clock} value={hours} format={int} change={change(hours, hoursPrev)} compareLabel={cmp} /></FadeIn>
            <FadeIn i={4}>
              <StatCard
                label="Shorts → Episode click rate"
                icon={MousePointerClick}
                value={click}
                format={(x) => pct(x, 2)}
                change={click - clickPrev}
                changeUnit="pts"
                compareLabel={cmp}
                note="Clips driving full episodes"
              />
            </FadeIn>
          </div>
        </section>

        <section aria-label="Instagram" className="space-y-4">
          <FadeIn><ProfileCard platform="instagram" /></FadeIn>
          <div className="grid grid-cols-2 gap-4">
            <FadeIn i={1}><StatCard label="Followers" icon={Users} value={folNow} format={int} change={change(folNow, folPrev)} compareLabel={cmp} /></FadeIn>
            <FadeIn i={2}><StatCard label="Reach" icon={Radio} value={reach} format={compact} change={change(reach, reachPrev)} compareLabel={cmp} /></FadeIn>
            <FadeIn i={3}>
              <StatCard label="Engagement rate" icon={Heart} value={er} format={(x) => pct(x, 2)} change={er - erPrev} changeUnit="pts" compareLabel={cmp} note="Posts published in the range" />
            </FadeIn>
            <FadeIn i={4}>
              <StatCard label="Posts published" icon={ImageIcon} value={postsNow.length} format={int} change={change(postsNow.length, postsPrev.length)} compareLabel={cmp} note="Reels and carousels" />
            </FadeIn>
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <FadeIn i={5} className="lg:col-span-2"><FollowerGrowth shade={r} /></FadeIn>
        <FadeIn i={6}><UpcomingContent /></FadeIn>
        <FadeIn i={7} className="lg:col-span-3"><WeeklyEngagement /></FadeIn>
      </div>
    </>
  );
}

function FollowerGrowth({ shade }) {
  const [platform, setPlatform] = useState("youtube");
  const yt = platform === "youtube";
  const rows = yt ? daily(channelDaily, "subscribers") : daily(igDaily, "followers");
  const first = rows[0].y;
  const last = rows.at(-1).y;
  const viralDate = viralEpisode.publishedAt.slice(0, 10);
  return (
    <Card
      title="Follower Growth"
      insight={
        yt
          ? `Subscribers grew ${pct(last / first - 1, 0)} since June, from ${compact(first)} to ${compact(last)}. The steepest climb followed Eps ${viralEpisode.episodeNumber} on ${fmtDate(viralDate)}.`
          : `Followers grew ${pct(last / first - 1, 0)} since June, from ${compact(first)} to ${compact(last)}, with a bump after the viral episode's reel.`
      }
      action={
        <Segmented
          label="Platform"
          value={platform}
          onChange={setPlatform}
          options={[{ value: "youtube", label: "YouTube" }, { value: "instagram", label: "Instagram" }]}
        />
      }
    >
      <LineTrend
        data={rows}
        series={[{ key: "y", label: yt ? "Subscribers" : "Followers", color: COLORS.accent }]}
        yFormat={compact}
        tipY={int}
        tipX={(d, full) => fmtDate(d, full)}
        xTicks={monthTicks()}
        shade={{ from: shade.from, to: shade.to }}
        mark={yt ? { x: viralDate, y: valueOn(channelDaily, "subscribers", viralDate), label: "Viral episode" } : undefined}
      />
      <p className="mt-2 text-xs text-muted">Shaded area: the selected date range.</p>
    </Card>
  );
}

function WeeklyEngagement() {
  const avg = (k) => ENGAGEMENT.reduce((s, w) => s + w[k], 0) / ENGAGEMENT.length;
  return (
    <Card
      title="Weekly Engagement"
      insight={`Instagram posts average ${pct(avg("instagram"), 1)} engagement against ${pct(avg("youtube"), 1)} on YouTube. Different formulas per platform, so compare each line with itself over time.`}
    >
      <LineTrend
        data={ENGAGEMENT}
        series={[
          { key: "instagram", label: "Instagram: interactions / reach", color: COLORS.accent },
          { key: "youtube", label: "YouTube: likes, comments, shares / views", color: COLORS.grey1, dashed: true },
        ]}
        yFormat={(v) => pct(v, 0)}
        tipY={(v) => pct(v, 2)}
        tipX={(d, full) => (full ? `Week of ${fmtDate(d, true)}` : weekLabel({ start: d }))}
        yDomain={[0, "auto"]}
        height={240}
      />
    </Card>
  );
}

function UpcomingContent() {
  const next = scheduled.slice(0, 3);
  return (
    <Card
      title="Upcoming Content"
      action={
        <Link to="/calendar" className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-accent hover:bg-accent-soft">
          View Calendar <ArrowRight size={16} aria-hidden />
        </Link>
      }
      className="h-full"
    >
      <ul className="space-y-4">
        {next.map((s) => {
          const t = parseWIB(s.scheduledAt);
          const Icon = s.platform === "youtube" ? MonitorPlay : Camera;
          return (
            <li key={s.id} className="flex gap-3">
              <div className="grid h-14 w-20 shrink-0 place-items-center rounded-xl bg-page text-muted" aria-hidden>
                <Icon size={20} strokeWidth={1.6} />
              </div>
              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{s.title}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                  <CalendarDays size={12} aria-hidden />
                  {DAY_NAMES[t.dow].slice(0, 3)} {fmtDate(t.date)} · {fmtTime(s.scheduledAt)} WIB
                  <span className="rounded-md bg-page px-1.5 py-0.5 font-medium capitalize text-body">{s.type}</span>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
