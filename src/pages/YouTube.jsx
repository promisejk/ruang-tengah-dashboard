import { useState } from "react";
import { Users, UserPlus, Eye, Heart, MousePointerClick, Clock, Film, Clapperboard, Sigma, Timer, TrendingUp, Library } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import LastUpdated from "../components/LastUpdated.jsx";
import SectionLabel from "../components/SectionLabel.jsx";
import StatCard from "../components/StatCard.jsx";
import Card from "../components/Card.jsx";
import FadeIn from "../components/FadeIn.jsx";
import RankedList from "../components/RankedList.jsx";
import RetentionSection from "../components/RetentionSection.jsx";
import { LineTrend, HBarList } from "../components/charts.jsx";
import { Segmented } from "../components/Form.jsx";
import { COLORS } from "../config.js";
import { channelDaily, videos, episodes, shorts, viralEpisode } from "../lib/data.js";
import { rangeFor, fmtDate, fmtRange, PERIOD_START, TODAY } from "../lib/dates.js";
import { sum, sumField, valueOn, change, shortsClickRate, ytEngagementRate, publishedIn, topVideosByViews, topWowChange, trafficMix, viewsInRange, WOW_MIN_PREV } from "../lib/metrics.js";
import { daily, monthTicks } from "../lib/series.js";
import { int, pct, compact, signedPct, duration } from "../lib/format.js";

/*
  YouTube page. Stat cards compare the last 7 days with the 7 before.
  Accent-colored cards are running totals since 1 June.
*/
const W = rangeFor("week");
const CMP = "vs previous 7 days";
const SOURCES = { suggested: "Suggested videos", browse: "Browse features", search: "YouTube search", shortsFeed: "Shorts feed", external: "External" };

export default function YouTube({ page }) {
  const subsNow = valueOn(channelDaily, "subscribers", W.to);
  const subsPrev = valueOn(channelDaily, "subscribers", W.prevTo);
  const net = (from, to) => sumField(channelDaily, "subsGained", from, to) - sumField(channelDaily, "subsLost", from, to);
  const netNow = net(W.from, W.to);
  const netPrev = net(W.prevFrom, W.prevTo);
  const views = sumField(channelDaily, "views", W.from, W.to);
  const viewsPrev = sumField(channelDaily, "views", W.prevFrom, W.prevTo);
  const netAll = net(PERIOD_START, TODAY);

  const er = ytEngagementRate(videos, W.from, W.to);
  const erPrev = ytEngagementRate(videos, W.prevFrom, W.prevTo);
  const click = shortsClickRate(videos, W.from, W.to);
  const clickPrev = shortsClickRate(videos, W.prevFrom, W.prevTo);
  const hours = sumField(channelDaily, "watchHours", W.from, W.to);
  const hoursPrev = sumField(channelDaily, "watchHours", W.prevFrom, W.prevTo);
  const avgDur = sum(episodes, (e) => e.totals.avgViewDurationSec * e.totals.views) / sum(episodes, (e) => e.totals.views);

  const epNow = publishedIn(episodes, W.from, W.to);
  const epPrev = publishedIn(episodes, W.prevFrom, W.prevTo);
  const shNow = publishedIn(shorts, W.from, W.to);
  const shPrev = publishedIn(shorts, W.prevFrom, W.prevTo);
  const perShort = (list, from, to) => (list.length ? sum(list, (s) => viewsInRange(s, from, to)) / list.length : null);
  const avgShort = perShort(shNow, W.from, W.to);
  const avgShortPrev = perShort(shPrev, W.prevFrom, W.prevTo);

  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle}>
        <LastUpdated />
      </PageHeader>

      <SectionLabel note={`${fmtRange(W.from, W.to)}, ${CMP}`}>Growth</SectionLabel>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeIn i={0}><StatCard label="Subscribers" icon={Users} value={subsNow} format={int} change={change(subsNow, subsPrev)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={1}><StatCard label="Net new subscribers" icon={UserPlus} value={netNow} format={int} change={change(netNow, netPrev)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={2}><StatCard label="Views" icon={Eye} value={views} format={compact} change={change(views, viewsPrev)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={3}><StatCard variant="secondary" label="Subscribers gained" icon={Sigma} value={netAll} format={(x) => `+${int(x)}`} note="All time in this dataset, since 1 Jun 2026" /></FadeIn>
      </div>

      <SectionLabel>Engagement</SectionLabel>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeIn i={4}><StatCard label="Engagement rate" icon={Heart} value={er} format={(x) => pct(x, 2)} change={er - erPrev} changeUnit="pts" compareLabel={CMP} /></FadeIn>
        <FadeIn i={5}><StatCard label="Shorts → Episode click rate" icon={MousePointerClick} value={click} format={(x) => pct(x, 2)} change={click - clickPrev} changeUnit="pts" compareLabel={CMP} note="Clips driving full episodes" /></FadeIn>
        <FadeIn i={6}><StatCard label="Watch hours" icon={Clock} value={hours} format={int} change={change(hours, hoursPrev)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={7}><StatCard variant="secondary" label="Avg episode view duration" icon={Timer} value={avgDur} format={duration} note="All episodes since June, minutes:seconds" /></FadeIn>
      </div>

      <SectionLabel>Content</SectionLabel>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeIn i={8}><StatCard label="Episodes published" icon={Film} value={epNow.length} format={int} change={change(epNow.length, epPrev.length)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={9}><StatCard label="Shorts published" icon={Clapperboard} value={shNow.length} format={int} change={change(shNow.length, shPrev.length)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={10}><StatCard label="Avg views per new Short" icon={TrendingUp} value={avgShort} format={compact} change={change(avgShort, avgShortPrev)} compareLabel={CMP} note="Shorts published this week" /></FadeIn>
        <FadeIn i={11}><StatCard variant="secondary" label="Videos published" icon={Library} value={videos.length} format={int} note={`${episodes.length} episodes and ${shorts.length} Shorts since June`} /></FadeIn>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <FadeIn i={12} className="lg:col-span-2"><SubscriberGrowth /></FadeIn>
        <FadeIn i={13}><TrafficSources /></FadeIn>
        <FadeIn i={14} className="lg:col-span-3 grid gap-6 lg:grid-cols-2">
          <TopViewed />
          <TopRisers />
        </FadeIn>
      </div>

      <div className="mt-8">
        <RetentionSection />
      </div>
    </>
  );
}

function SubscriberGrowth() {
  const rows = daily(channelDaily, "subscribers");
  const viralDate = viralEpisode.publishedAt.slice(0, 10);
  const before = sumField(channelDaily, "subsGained", "2026-07-23", "2026-08-12");
  const after = sumField(channelDaily, "subsGained", viralDate, "2026-09-02");
  return (
    <Card
      className="h-full"
      title={`One viral episode brought in ${(after / before).toFixed(0)}x the usual subscribers in three weeks`}
      insight={`Eps ${viralEpisode.episodeNumber} (${fmtDate(viralDate)}) reached ${compact(viralEpisode.totals.views)} views. Subscribers gained in the 3 weeks after: ${int(after)}, against ${int(before)} in the 3 weeks before.`}
    >
      <LineTrend
        data={rows}
        series={[{ key: "y", label: "Subscribers", color: COLORS.accent }]}
        yFormat={compact}
        tipY={int}
        tipX={(d, full) => fmtDate(d, full)}
        xTicks={monthTicks()}
        mark={{ x: viralDate, y: valueOn(channelDaily, "subscribers", viralDate), label: `Eps ${viralEpisode.episodeNumber} goes viral` }}
        height={280}
      />
    </Card>
  );
}

function TrafficSources() {
  const [type, setType] = useState("episode");
  const mix = trafficMix(type === "episode" ? episodes : shorts);
  const rows = Object.entries(mix)
    .map(([key, value]) => ({ key, label: SOURCES[key], value }))
    .sort((a, b) => b.value - a.value);
  return (
    <Card
      className="h-full"
      title="Traffic sources"
      insight={`${rows[0].label} bring ${pct(rows[0].value, 0)} of ${type === "episode" ? "episode" : "Shorts"} views.`}
      action={
        <Segmented label="Video type" value={type} onChange={setType} options={[{ value: "episode", label: "Episodes" }, { value: "short", label: "Shorts" }]} />
      }
    >
      <HBarList rows={rows} format={(v) => pct(v, 1)} />
      <p className="mt-4 text-xs text-muted">Share of all views since June, weighted by each video's views.</p>
    </Card>
  );
}

function TopViewed() {
  const top = topVideosByViews(videos, W.from, W.to, 5);
  return (
    <Card title="Most viewed this week" insight={`${fmtRange(W.from, W.to)}. Views in these 7 days, whenever the video was published.`}>
      <RankedList
        rows={top.map(({ video, views }) => ({
          key: video.id,
          title: video.title,
          badge: video.type === "episode" ? "Episode" : "Short",
          meta: `Published ${fmtDate(video.publishedAt.slice(0, 10))}`,
          value: compact(views),
          sub: "views",
        }))}
      />
    </Card>
  );
}

function TopRisers() {
  const top = topWowChange(videos, W.from, W.to, W.prevFrom, W.prevTo, 5);
  return (
    <Card title="Biggest week-over-week growth" insight={`Change in views vs the previous 7 days. Videos with fewer than ${int(WOW_MIN_PREV)} views last week are left out.`}>
      <RankedList
        empty="No video grew week over week."
        rows={top.map(({ video, now, before, change: c }) => ({
          key: video.id,
          title: video.title,
          badge: video.type === "episode" ? "Episode" : "Short",
          meta: `${compact(before)} → ${compact(now)} views`,
          value: signedPct(c, 0),
          sub: "week over week",
          subTone: undefined,
        }))}
      />
    </Card>
  );
}
