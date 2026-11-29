/*
  Builds the monthly report for every month and checks it: every slide
  has content, every insight comes with an action, and no sentence
  contains "NaN", "undefined" or an em dash. Prints November in full.
  Run: npm run report
*/
import * as D from "./load-data.mjs";
import { buildReport, REPORT_MONTHS } from "../src/lib/report.js";

const data = { meta: D.meta, channelDaily: D.channelDaily, videos: D.videos, igDaily: D.igDaily, igPosts: D.igPosts, igStories: D.igStories, kpiTargets: D.kpiTargets, abTests: D.abTests };
const texts = (r) => [
  ...r.summary, r.headline.title, r.kpis.title, r.growth.title, r.topYouTube.title, r.topInstagram.title, r.times.title, r.clipsTests.title,
  ...r.topYouTube.items.map((i) => i.why), ...r.topInstagram.items.map((i) => i.why),
  ...r.insights.flatMap((x) => [x.insight.headline, x.insight.body, x.action.headline, x.action.body]),
];
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); };
for (const ym of REPORT_MONTHS) {
  const r = buildReport(ym, data);
  const bad = texts(r).filter((t) => /NaN|undefined|null|Infinity/.test(t) || t.includes(String.fromCharCode(0x2014)));
  check(`${ym}: no broken sentences`, bad.length === 0, bad[0]);
  check(`${ym}: 3 summary sentences, 4 KPIs, 3 top videos, 3 top posts`, r.summary.length === 3 && r.kpis.rows.length === 4 && r.topYouTube.items.length === 3 && r.topInstagram.items.length === 3);
  check(`${ym}: 3 insights, each with an action`, r.insights.length === 3 && r.insights.every((x) => x.action.headline), r.insights.map((x) => x.key).join(", "));
  check(`${ym}: top 3 posting slots`, r.times.top.length === 3);
  check(`${ym}: growth charts have one row per day`, r.growth.subs.length >= 28 && r.growth.followers.length === r.growth.subs.length);
}
check("June has no previous month to compare", buildReport("2026-06", data).headline.hasPrev === false);
check("August picks up the viral episode", buildReport("2026-08", data).insights.some((x) => x.key === "viral"));

const r = buildReport("2026-11", data);
console.log("\n--- November ---");
r.summary.forEach((s) => console.log("•", s));
for (const k of ["headline", "kpis", "growth", "topYouTube", "topInstagram", "times", "clipsTests"]) console.log(`[${k}] ${r[k].title}`);
r.topYouTube.items.forEach((i) => console.log(`  YT ${i.title} | ${i.value} | ${i.why}`));
r.topInstagram.items.forEach((i) => console.log(`  IG ${i.title.slice(0, 40)} | ${i.value} | ${i.why}`));
r.times.top.forEach((t) => console.log(`  slot ${t.label} ${t.avg.toFixed(2)} (${t.n})`));
r.insights.forEach((x) => console.log(`  ${x.key}: ${x.insight.headline} -> ${x.action.headline}`));
console.log(`\n${failed ? failed + " failed" : "all passed"}`);
process.exit(failed ? 1 : 0);
