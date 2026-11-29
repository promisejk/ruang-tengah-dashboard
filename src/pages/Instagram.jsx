import { Users, UserPlus, MousePointer2, Sigma, Heart, Radio, Bookmark, Clapperboard, GalleryHorizontal, CircleDot, Library } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import LastUpdated from "../components/LastUpdated.jsx";
import SectionLabel from "../components/SectionLabel.jsx";
import StatCard from "../components/StatCard.jsx";
import Card from "../components/Card.jsx";
import FadeIn from "../components/FadeIn.jsx";
import RankedList from "../components/RankedList.jsx";
import { LineTrend, Bars } from "../components/charts.jsx";
import { COLORS } from "../config.js";
import { igDaily, igPosts, igStories, viralEpisode, videoById } from "../lib/data.js";
import { rangeFor, fmtDate, fmtRange, fmtTime, PERIOD_START, TODAY, parseWIB, DAY_NAMES } from "../lib/dates.js";
import { sum, sumField, valueOn, change, igEngagementRate, publishedIn, interactions } from "../lib/metrics.js";
import { daily, monthTicks, weeklyReach, weekLabel } from "../lib/series.js";
import { int, pct, compact } from "../lib/format.js";

/*
  Instagram page. Same pattern as YouTube: last 7 days vs the 7 before,
  accent cards are running totals since 1 June.
*/
const W = rangeFor("week");
const CMP = "vs previous 7 days";
const WEEKLY = weeklyReach(igDaily, igPosts);
const KIND = { "episode-promo": "Episode promo", poll: "Poll", "behind-the-scenes": "Behind the scenes", "q-and-a": "Q&A", repost: "Repost" };
const when = (iso) => `${DAY_NAMES[parseWIB(iso).dow].slice(0, 3)} ${fmtDate(iso.slice(0, 10))}, ${fmtTime(iso)} WIB`;

export default function Instagram({ page }) {
  const fol = valueOn(igDaily, "followers", W.to);
  const folPrev = valueOn(igDaily, "followers", W.prevTo);
  const net = (from, to) => sumField(igDaily, "followersGained", from, to) - sumField(igDaily, "followersLost", from, to);
  const netNow = net(W.from, W.to);
  const netPrev = net(W.prevFrom, W.prevTo);
  const visits = sumField(igDaily, "profileVisits", W.from, W.to);
  const visitsPrev = sumField(igDaily, "profileVisits", W.prevFrom, W.prevTo);

  const postsNow = publishedIn(igPosts, W.from, W.to);
  const postsPrev = publishedIn(igPosts, W.prevFrom, W.prevTo);
  const er = igEngagementRate(postsNow);
  const erPrev = igEngagementRate(postsPrev);
  const reach = sumField(igDaily, "reach", W.from, W.to);
  const reachPrev = sumField(igDaily, "reach", W.prevFrom, W.prevTo);
  const saves = sum(postsNow, (p) => p.saves);
  const savesPrev = sum(postsPrev, (p) => p.saves);

  const count = (list, type) => list.filter((p) => p.type === type).length;
  const storiesNow = publishedIn(igStories, W.from, W.to);
  const storiesPrev = publishedIn(igStories, W.prevFrom, W.prevTo);

  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle}>
        <LastUpdated />
      </PageHeader>

      <SectionLabel note={`${fmtRange(W.from, W.to)}, ${CMP}`}>Growth</SectionLabel>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeIn i={0}><StatCard label="Followers" icon={Users} value={fol} format={int} change={change(fol, folPrev)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={1}><StatCard label="Net new followers" icon={UserPlus} value={netNow} format={int} change={change(netNow, netPrev)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={2}><StatCard label="Profile visits" icon={MousePointer2} value={visits} format={int} change={change(visits, visitsPrev)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={3}><StatCard variant="secondary" label="Followers gained" icon={Sigma} value={net(PERIOD_START, TODAY)} format={(x) => `+${int(x)}`} note="All time in this dataset, since 1 Jun 2026" /></FadeIn>
      </div>

      <SectionLabel>Engagement</SectionLabel>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeIn i={4}><StatCard label="Engagement rate" icon={Heart} value={er} format={(x) => pct(x, 2)} change={er - erPrev} changeUnit="pts" compareLabel={CMP} note="Posts published this week" /></FadeIn>
        <FadeIn i={5}><StatCard label="Account reach" icon={Radio} value={reach} format={compact} change={change(reach, reachPrev)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={6}><StatCard label="Saves" icon={Bookmark} value={saves} format={int} change={change(saves, savesPrev)} compareLabel={CMP} note="Posts published this week" /></FadeIn>
        <FadeIn i={7}><StatCard variant="secondary" label="Interactions" icon={Sigma} value={sum(igPosts, interactions)} format={compact} note="Likes, comments, shares and saves on all posts since June" /></FadeIn>
      </div>

      <SectionLabel>Content</SectionLabel>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeIn i={8}><StatCard label="Reels" icon={Clapperboard} value={count(postsNow, "reel")} format={int} change={change(count(postsNow, "reel"), count(postsPrev, "reel"))} compareLabel={CMP} /></FadeIn>
        <FadeIn i={9}><StatCard label="Carousels" icon={GalleryHorizontal} value={count(postsNow, "carousel")} format={int} change={change(count(postsNow, "carousel"), count(postsPrev, "carousel"))} compareLabel={CMP} /></FadeIn>
        <FadeIn i={10}><StatCard label="Stories" icon={CircleDot} value={storiesNow.length} format={int} change={change(storiesNow.length, storiesPrev.length)} compareLabel={CMP} /></FadeIn>
        <FadeIn i={11}><StatCard variant="secondary" label="Posts published" icon={Library} value={igPosts.length} format={int} note={`${count(igPosts, "reel")} reels and ${count(igPosts, "carousel")} carousels since June`} /></FadeIn>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <FadeIn i={12} className="lg:col-span-2"><FollowerGrowth /></FadeIn>
        <FadeIn i={13}><WeeklyReach /></FadeIn>
        <FadeIn i={14}><WeeklyER /></FadeIn>
        <FadeIn i={15}><TopContent posts={postsNow} /></FadeIn>
        <FadeIn i={16}><TopStories stories={storiesNow} /></FadeIn>
      </div>
    </>
  );
}

function FollowerGrowth() {
  const rows = daily(igDaily, "followers");
  const first = rows[0].y;
  const last = rows.at(-1).y;
  const months = (TODAY.slice(5, 7) - PERIOD_START.slice(5, 7)) + 1;
  const viralDate = viralEpisode.publishedAt.slice(0, 10);
  return (
    <Card
      title={`Followers grew by ${compact(last - first)} in ${months} months, about ${compact((last - first) / months)} a month`}
      insight={`From ${int(first)} on 1 Jun to ${int(last)} on 30 Nov. The jump in mid-August came from the reel cut from Eps ${viralEpisode.episodeNumber}.`}
    >
      <LineTrend
        data={rows}
        series={[{ key: "y", label: "Followers", color: COLORS.accent }]}
        yFormat={compact}
        tipY={int}
        tipX={(d, full) => fmtDate(d, full)}
        xTicks={monthTicks()}
        mark={{ x: viralDate, y: valueOn(igDaily, "followers", viralDate), label: "Viral episode" }}
        height={260}
      />
    </Card>
  );
}

function WeeklyReach() {
  const best = WEEKLY.reduce((a, b) => (b.reach > a.reach ? b : a));
  return (
    <Card title="Weekly reach" insight={`Best week: ${fmtDate(best.x)} with ${compact(best.reach)} accounts reached. Latest full week highlighted.`}>
      <Bars data={WEEKLY} y="reach" label="Accounts reached" yFormat={compact} tipY={int} tipX={(d, full) => (full ? `Week of ${fmtDate(d, true)}` : weekLabel({ start: d }))} highlightLast />
    </Card>
  );
}

function WeeklyER() {
  const firstMonth = WEEKLY.slice(0, 4);
  const lastMonth = WEEKLY.slice(-4);
  const avg = (l) => l.reduce((s, w) => s + w.er, 0) / l.length;
  const a = avg(firstMonth);
  const b = avg(lastMonth);
  return (
    <Card
      title={b >= a ? `Engagement rate is up ${((b - a) * 100).toFixed(1)} pts since June` : `Engagement rate is down ${((a - b) * 100).toFixed(1)} pts since June`}
      insight={`First four weeks average ${pct(a, 2)}, last four weeks ${pct(b, 2)}. Posts published each week.`}
    >
      <LineTrend
        data={WEEKLY}
        series={[{ key: "er", label: "Engagement rate", color: COLORS.accent }]}
        yFormat={(v) => pct(v, 0)}
        tipY={(v) => pct(v, 2)}
        tipX={(d, full) => (full ? `Week of ${fmtDate(d, true)}` : weekLabel({ start: d }))}
        yDomain={[0, "auto"]}
        height={220}
      />
    </Card>
  );
}

function TopContent({ posts }) {
  const top = [...posts].sort((a, b) => b.reach - a.reach).slice(0, 5);
  return (
    <Card className="h-full" title="Top content this week" insight="Reels and carousels published in the last 7 days, by reach.">
      <RankedList
        rows={top.map((p) => ({
          key: p.id,
          title: p.caption,
          badge: p.type === "reel" ? "Reel" : "Carousel",
          meta: when(p.publishedAt),
          value: compact(p.reach),
          sub: `${pct(interactions(p) / p.reach, 1)} engagement`,
        }))}
      />
    </Card>
  );
}

function TopStories({ stories }) {
  const top = [...stories].sort((a, b) => b.views - a.views).slice(0, 5);
  return (
    <Card className="h-full" title="Top stories this week" insight="Stories from the last 7 days, by views. Episode promos carry a link to the episode.">
      <RankedList
        rows={top.map((s) => ({
          key: s.id,
          title: s.parentEpisodeId ? `${KIND[s.kind]}: Eps ${videoById.get(s.parentEpisodeId).episodeNumber}, ${videoById.get(s.parentEpisodeId).topic}` : KIND[s.kind],
          badge: "Story",
          meta: `${when(s.publishedAt)} · ${int(s.replies)} replies${s.linkClicks ? ` · ${int(s.linkClicks)} link clicks` : ""}`,
          value: compact(s.views),
          sub: "views",
        }))}
      />
    </Card>
  );
}
