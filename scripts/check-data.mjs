/*
  Prints the key numbers behind the dashboard, so we can see the
  patterns are really in the data before building charts on them.
  Run: npm run check
*/
import * as D from "./load-data.mjs";
import { sum, sumField, valueOn, viewsInRange, trafficMix, shortsClickRate, igEngagementRate, performanceItems, heatmapCells, hoursIndex, WINDOWS, median, ytEngagementRate } from "../src/lib/metrics.js";
import { addDays, rangeFor, DAY_NAMES } from "../src/lib/dates.js";
import { pct, int } from "../src/lib/format.js";

const T = D.meta.today;
const viral = D.videos.find((v) => v.id === D.meta.viralEpisodeId);
const eps = D.videos.filter((v) => v.type === "episode");
const shorts = D.videos.filter((v) => v.type === "short");
const line = (label, value) => console.log(`  ${label.padEnd(44)} ${value}`);

console.log("\nVOLUME");
line("Episodes / Shorts", `${eps.length} / ${shorts.length}`);
line("IG reels / carousels / stories", `${D.igPosts.filter((p) => p.type === "reel").length} / ${D.igPosts.filter((p) => p.type === "carousel").length} / ${D.igStories.length}`);

console.log("\nYOUTUBE");
line("Subscribers 1 Jun / 30 Nov", `${int(D.channelDaily[0].subscribers)} / ${int(D.channelDaily.at(-1).subscribers)}`);
for (const m of ["06", "07", "08", "09", "10", "11"]) {
  const rows = D.channelDaily.filter((d) => d.date.slice(5, 7) === m);
  const target = D.kpiTargets.find((k) => k.month === `2026-${m}`);
  line(`2026-${m} end subs (target) / views (target)`, `${int(rows.at(-1).subscribers)} (${int(target.subscribers)}) / ${int(sum(rows, (r) => r.views))} (${int(target.youtubeViews)})`);
}
line("Viral episode", `${viral.title.slice(0, 50)}`);
line("Viral views vs median episode", `${int(viral.totals.views)} vs ${int(median(eps.map((e) => e.totals.views)))}`);
const before = sumField(D.channelDaily, "subsGained", addDays("2026-08-13", -21), "2026-08-12");
const after = sumField(D.channelDaily, "subsGained", "2026-08-13", addDays("2026-08-13", 20));
line("Subs gained 21 days before / after viral", `${int(before)} / ${int(after)}`);
const recon = D.channelDaily.every((c) => c.views === c.catalogViews + sum(D.videos, (v) => viewsInRange(v, c.date, c.date)));
line("Channel views = video views + catalog", recon ? "yes, every day" : "NO");
const te = trafficMix(eps), ts = trafficMix(shorts);
line("Episode traffic: suggested+browse", pct(te.suggested + te.browse));
line("Shorts traffic: shorts feed", pct(ts.shortsFeed));
line("Shorts to episode click rate (all period)", pct(shortsClickRate(D.videos, "2026-06-01", T), 2));
line("YT engagement rate (all period)", pct(ytEngagementRate(D.videos, "2026-06-01", T), 2));
const corr = (xs, ys) => {
  const mx = sum(xs) / xs.length, my = sum(ys) / ys.length;
  const cov = sum(xs.map((x, i) => (x - mx) * (ys[i] - my)));
  return cov / Math.sqrt(sum(xs, (x) => (x - mx) ** 2) * sum(ys, (y) => (y - my) ** 2));
};
line("Shorts: corr(3s hook, log views)", corr(shorts.map((s) => s.retention.s3), shorts.map((s) => Math.log(s.totals.views + 1))).toFixed(2));
line("Episodes: corr(CTR, log views)", corr(eps.map((s) => s.totals.ctr), eps.map((s) => Math.log(s.totals.views + 1))).toFixed(2));

console.log("\nINSTAGRAM");
line("Followers 1 Jun / 30 Nov", `${int(D.igDaily[0].followers)} / ${int(D.igDaily.at(-1).followers)}`);
for (const m of ["06", "07", "08", "09", "10", "11"]) {
  const posts = D.igPosts.filter((p) => p.publishedAt.slice(5, 7) === m);
  line(`2026-${m} engagement rate (${posts.length} posts)`, pct(igEngagementRate(posts), 2));
}

console.log("\nPOSTING TIME (performance index, 1.00 = normal)");
const items = performanceItems({ videos: D.videos, posts: D.igPosts, stories: D.igStories }, T);
const cells = Object.values(heatmapCells(items)).sort((a, b) => b.avg - a.avg);
line("Evening 19:00 to 21:59", hoursIndex(items, [19, 20, 21]).toFixed(2));
line("Morning 06:00 to 09:59", hoursIndex(items, [6, 7, 8, 9]).toFixed(2));
for (const c of [...cells.slice(0, 3), ...cells.slice(-3)]) line(`${DAY_NAMES[c.dow]} ${c.window}:00 (${c.n} posts)`, c.avg.toFixed(2));
line("Smallest square (posts)", Math.min(...cells.map((c) => c.n)));
line("Squares filled", `${cells.length} of ${7 * WINDOWS.length}`);

console.log("\nRANGES");
for (const k of ["week", "month", "last30"]) {
  const r = rangeFor(k, T);
  line(k, `${r.from} to ${r.to}  vs  ${r.prevFrom} to ${r.prevTo}`);
}
const titles = D.videos.map((v) => v.title);
line("Duplicate video titles", titles.length - new Set(titles).size);
console.log("");
