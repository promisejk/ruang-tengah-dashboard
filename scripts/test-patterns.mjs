/*
  One PASS/FAIL line per pattern the dashboard's story depends on.
  Run after changing the generator: npm run patterns
*/
import * as D from "./load-data.mjs";
import { sum, sumField, viewsInRange, trafficMix, shortsClickRate, performanceItems, hoursIndex, heatmapCells, MIN_POSTS, WOW_MIN_PREV } from "../src/lib/metrics.js";
import { addDays } from "../src/lib/dates.js";

const eps = D.videos.filter((v) => v.type === "episode");
const shorts = D.videos.filter((v) => v.type === "short");
const V = D.meta.viralEpisodeId;
const items = performanceItems({ videos: D.videos, posts: D.igPosts, stories: D.igStories }, D.meta.today);
const cells = Object.values(heatmapCells(items)).filter((c) => c.n >= MIN_POSTS).sort((a, b) => b.avg - a.avg);
const corr = (xs, ys) => {
  const mx = sum(xs) / xs.length, my = sum(ys) / ys.length;
  return sum(xs.map((x, i) => (x - mx) * (ys[i] - my))) / Math.sqrt(sum(xs, (x) => (x - mx) ** 2) * sum(ys, (y) => (y - my) ** 2));
};
const between = (x, lo, hi) => x >= lo && x <= hi;

const tests = [
  ["Subscribers start near 85k", between(D.channelDaily[0].subscribers, 84500, 85500)],
  ["Subscribers end near 112k", between(D.channelDaily.at(-1).subscribers, 110000, 114000)],
  ["Followers start near 40k, end near 52k", between(D.igDaily[0].followers, 39500, 40500) && between(D.igDaily.at(-1).followers, 51000, 53000)],
  ["Viral: subs gained in 3 weeks after 13 Aug > 4x the 3 weeks before",
    sumField(D.channelDaily, "subsGained", "2026-08-13", "2026-09-02") > 4 * sumField(D.channelDaily, "subsGained", "2026-07-23", "2026-08-12")],
  ["Viral episode is the most viewed video", [...D.videos].sort((a, b) => b.totals.views - a.totals.views)[0].id === V],
  ["Channel views reconcile with video + catalog views every day",
    D.channelDaily.every((c) => c.views === c.catalogViews + sum(D.videos, (v) => viewsInRange(v, c.date, c.date)))],
  ["About 2 episodes and 5 Shorts a week", between(eps.length, 50, 54) && between(shorts.length, 120, 135)],
  ["Evenings (19 to 21) beat average by 20%+", hoursIndex(items, [19, 20, 21]) > 1.2],
  ["Mornings (6 to 9) are weakest, 15%+ below average", hoursIndex(items, [6, 7, 8, 9]) < 0.85],
  ["Best heatmap square is in an evening window", [17, 19, 21].includes(cells[0].window)],
  ["Stronger 3s hook = more Short views (corr > 0.4)", corr(shorts.map((s) => s.retention.s3), shorts.map((s) => Math.log(s.totals.views))) > 0.4],
  ["Shorts get 65%+ of views from the Shorts feed", trafficMix(shorts).shortsFeed > 0.65],
  ["Episodes get 55%+ from suggested + browse", trafficMix(eps).suggested + trafficMix(eps).browse > 0.55],
  ["Shorts to episode click rate between 1% and 3%", between(shortsClickRate(D.videos, "2026-06-01", D.meta.today), 0.01, 0.03)],
  ["Every Short has a parent episode published before it",
    shorts.every((s) => { const p = D.videos.find((v) => v.id === s.parentEpisodeId); return p && p.publishedAt < s.publishedAt; })],
  ["No duplicate video titles", new Set(D.videos.map((v) => v.title)).size === D.videos.length],
  ["Retention curves only go down", D.videos.every((v) => { const r = v.retention; const pts = [r.start, r.s3, r.p25, r.p50, r.p75, r.p100]; return pts.every((x, i) => i === 0 || x <= pts[i - 1]); })],
  ["Traffic shares sum to 1", D.videos.every((v) => Math.abs(sum(Object.values(v.trafficSources)) - 1) < 0.002)],
  ["At least 3 videos grow week over week in the last week (second waves)",
    D.videos.filter((v) => viewsInRange(v, "2026-11-17", "2026-11-23") >= WOW_MIN_PREV && viewsInRange(v, "2026-11-24", "2026-11-30") > viewsInRange(v, "2026-11-17", "2026-11-23")).length >= 3],
  ["Upcoming content is after the last data day", D.scheduled.every((s) => s.scheduledAt.slice(0, 10) > D.meta.today)],
  ["Trends lists have 10 rows each", D.trends.podcasts.length === 10 && D.trends.clips.length === 10],
];

let failed = 0;
for (const [name, ok] of tests) {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
}
console.log(`\n${tests.length - failed}/${tests.length} passed`);
process.exit(failed ? 1 : 0);
