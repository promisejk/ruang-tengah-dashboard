/*
  Monthly report: everything the slide deck shows, for any month from
  June to November 2026. No numbers or sentences are typed in by hand;
  titles and insight lines are built from the data, and their wording
  follows the result (grew/fell, on target/short).

  buildReport(ym, data) returns one object with a field per slide.
  `data` = { meta, channelDaily, videos, igDaily, igPosts, igStories, kpiTargets, abTests },
  so the same function runs in the browser and in scripts/test-report.mjs.
*/
import { monthStart, monthEnd, prevMonth, nextMonth, monthName, monthLong, parseWIB, fmtDate, addDays, DAY_NAMES, TODAY, daysBetween } from "./dates.js";
import {
  sum, median, change, sumField, valueOn, viewsInRange, shortsClickRate, igEngagementRate, publishedIn,
  interactions, performanceItems, heatmapCells, hoursIndex, WINDOWS,
} from "./metrics.js";
import { kpiMonth } from "./kpi.js";
import { clipList, clickRate } from "./clips.js";
import { compact, int, pct, signedPct } from "./format.js";

export const REPORT_MONTHS = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];
export const SLOT_MIN_POSTS = 3; // a month has fewer posts per slot than the whole period

const SOURCE = { suggested: "suggested videos", browse: "the home feed", search: "YouTube search", shortsFeed: "the Shorts feed", external: "outside links" };
const hh = (h) => `${String(h).padStart(2, "0")}:00`;
const signed = (n) => `${n >= 0 ? "+" : "−"}${int(Math.abs(n))}`;
const epName = (v) => `Eps ${v.episodeNumber}`;
// Join facts into sentences without doubling punctuation ("...investasi?." -> "...investasi?")
const sentences = (facts) => facts.map((f) => (/[.?!]$/.test(f) ? f : `${f}.`)).join(" ");
const shortTitle = (v) => (v.type === "episode" ? `${epName(v)}: ${v.topic}` : v.title.split(" | ")[0]);

// ---------- 3. Headline numbers ----------
function headline(ym, d) {
  const from = monthStart(ym), to = monthEnd(ym);
  const pm = prevMonth(ym), pFrom = monthStart(pm), pTo = monthEnd(pm);
  const hasPrev = REPORT_MONTHS.includes(pm);
  const pair = (now, before) => ({ value: now, change: hasPrev ? change(now, before) : null });
  const ratePair = (now, before) => ({ value: now, change: hasPrev ? now - before : null, unit: "pts" });
  const er = (f, t) => igEngagementRate(publishedIn(d.igPosts, f, t));
  const youtube = [
    { key: "subscribers", label: "Subscribers", format: int, ...pair(valueOn(d.channelDaily, "subscribers", to), valueOn(d.channelDaily, "subscribers", pTo)) },
    { key: "views", label: "Views", format: compact, ...pair(sumField(d.channelDaily, "views", from, to), sumField(d.channelDaily, "views", pFrom, pTo)) },
    { key: "watchHours", label: "Watch time (hours)", format: compact, ...pair(sumField(d.channelDaily, "watchHours", from, to), sumField(d.channelDaily, "watchHours", pFrom, pTo)) },
    { key: "clickRate", label: "Shorts → Episode click rate", format: (x) => pct(x, 2), ...ratePair(shortsClickRate(d.videos, from, to), shortsClickRate(d.videos, pFrom, pTo)) },
  ];
  const instagram = [
    { key: "followers", label: "Followers", format: int, ...pair(valueOn(d.igDaily, "followers", to), valueOn(d.igDaily, "followers", pTo)) },
    { key: "reach", label: "Reach", format: compact, ...pair(sumField(d.igDaily, "reach", from, to), sumField(d.igDaily, "reach", pFrom, pTo)) },
    { key: "er", label: "Engagement rate", format: (x) => pct(x, 2), ...ratePair(er(from, to), er(pFrom, pTo)) },
  ];
  // Action title: the biggest mover up and down (rates left out, their change is in points)
  const movers = [...youtube, ...instagram].filter((m) => m.unit !== "pts" && m.change != null);
  const platform = (m) => (youtube.includes(m) ? "YouTube" : "Instagram");
  let title;
  if (!hasPrev) title = `${monthName(ym)} is the first month in the data, so there is nothing to compare with yet`;
  else {
    const up = [...movers].sort((a, b) => b.change - a.change)[0];
    const down = [...movers].sort((a, b) => a.change - b.change)[0];
    const name = (m) => `${platform(m)} ${m.label.toLowerCase().replace(" (hours)", "")}`;
    title =
      down.change < 0
        ? `${name(up)} ${up.change >= 0 ? "grew" : "fell"} ${pct(Math.abs(up.change), 0)} while ${name(down)} fell ${pct(Math.abs(down.change), 0)}`
        : `Every number grew, led by ${name(up)} at ${signedPct(up.change, 0)}`;
  }
  return { youtube, instagram, hasPrev, prevLabel: monthName(pm), title };
}

// ---------- 5. Growth across the month ----------
function growth(ym, d) {
  const from = monthStart(ym), to = monthEnd(ym);
  const rows = (daily, field) => daily.filter((r) => r.date >= from && r.date <= to).map((r) => ({ x: r.date, y: r[field] }));
  const subsNet = sumField(d.channelDaily, "subsGained", from, to) - sumField(d.channelDaily, "subsLost", from, to);
  const folNet = sumField(d.igDaily, "followersGained", from, to) - sumField(d.igDaily, "followersLost", from, to);
  return {
    subs: rows(d.channelDaily, "subscribers"),
    followers: rows(d.igDaily, "followers"),
    subsNet,
    folNet,
    title: `Subscribers ${signed(subsNet)} and followers ${signed(folNet)} in ${monthName(ym)}`,
  };
}

// ---------- 6 and 7. Top content, with one line on why it worked ----------
function youtubeReasons(v, ym, d, clips) {
  const eps = d.videos.filter((x) => x.type === "episode");
  const shorts = d.videos.filter((x) => x.type === "short");
  const facts = [];
  const from = monthStart(ym);
  if (v.id === d.meta.viralEpisodeId) facts.push("The channel's viral episode of the year");
  if (v.publishedAt.slice(0, 10) < from) facts.push(`Published ${fmtDate(v.publishedAt.slice(0, 10))} and still pulling views`);
  if (v.type === "episode") {
    const avg30 = sum(eps, (e) => e.retention.s30) / eps.length;
    const diff = v.retention.s30 - avg30;
    if (diff >= 2) facts.push(`Strong hook: ${Math.round(v.retention.s30)}% still watching at 30s, ${diff.toFixed(1)} pts above average`);
    const own = clips.filter((c) => c.parentEpisodeId === v.id);
    if (own.length >= 4) facts.push(`${own.length} clips sent ${compact(sum(own, (c) => c.clicks))} viewers to it`);
    const avgCtr = median(eps.map((e) => e.totals.ctr));
    if (v.totals.ctr >= avgCtr * 1.15) facts.push(`CTR ${pct(v.totals.ctr, 1)}, against ${pct(avgCtr, 1)} for a typical episode`);
  } else {
    const avg3 = sum(shorts, (s) => s.retention.s3) / shorts.length;
    if (v.retention.s3 - avg3 >= 3) facts.push(`Hook kept ${Math.round(v.retention.s3)}% past 3 seconds, against ${Math.round(avg3)}% for a typical Short`);
    const parent = d.videos.find((x) => x.id === v.parentEpisodeId);
    if (parent) facts.push(`Cut from ${epName(parent)}, ${parent.topic}`);
  }
  const { hour } = parseWIB(v.publishedAt);
  if (hour >= 19 && hour < 21) facts.push(`Went out at ${v.publishedAt.slice(11, 16)} WIB, in the best posting window`);
  if (facts.length < 2) {
    const [src, share] = Object.entries(v.trafficSources).sort((a, b) => b[1] - a[1])[0];
    facts.push(`${pct(share, 0)} of its views came from ${SOURCE[src]}`);
  }
  return sentences(facts.slice(0, 2));
}

function topYouTube(ym, d, clips) {
  const from = monthStart(ym), to = monthEnd(ym);
  const top = d.videos
    .map((v) => ({ v, views: viewsInRange(v, from, to) }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 3)
    .map(({ v, views }) => ({
      id: v.id,
      type: v.type === "episode" ? "Episode" : "Short",
      title: shortTitle(v),
      meta: v.type === "episode" ? `${v.guest.name}, ${v.guest.role}` : `Short · ${v.guest.name}`,
      value: compact(views),
      valueLabel: `views in ${monthName(ym)}`,
      why: youtubeReasons(v, ym, d, clips),
    }));
  const lead = d.videos.find((v) => v.id === top[0].id);
  const leadName = lead.type === "episode" ? epName(lead) : `The Short "${top[0].title}"`;
  return { items: top, title: `${leadName} led YouTube with ${top[0].value} views` };
}

function topInstagram(ym, d) {
  const from = monthStart(ym), to = monthEnd(ym);
  const posts = publishedIn(d.igPosts, from, to);
  const monthEr = igEngagementRate(posts);
  const saveRate = (list) => sum(list, (p) => p.saves) / sum(list, (p) => p.reach);
  const reelSave = saveRate(posts.filter((p) => p.type === "reel"));
  const top = [...posts].sort((a, b) => b.reach - a.reach).slice(0, 3).map((p) => {
    const facts = [];
    const parent = d.videos.find((v) => v.id === p.parentEpisodeId);
    if (parent?.id === d.meta.viralEpisodeId) facts.push(`Cut from ${epName(parent)}, the viral episode`);
    const er = interactions(p) / p.reach;
    if (er - monthEr >= 0.01) facts.push(`${pct(er, 1)} engagement, ${((er - monthEr) * 100).toFixed(1)} pts above the month's average`);
    if (p.type === "carousel" && p.saves / p.reach >= reelSave * 2) facts.push(`${int(p.saves)} saves, ${(p.saves / p.reach / reelSave).toFixed(1)}x the save rate of Reels`);
    if (p.clicksToEpisode >= 80) facts.push(`Sent ${int(p.clicksToEpisode)} people to the full episode`);
    const { hour } = parseWIB(p.publishedAt);
    if (hour >= 19 && hour < 21) facts.push(`Posted at ${p.publishedAt.slice(11, 16)} WIB, in the best window`);
    if (parent && parent.id !== d.meta.viralEpisodeId) facts.push(`Promotes ${epName(parent)}, ${parent.topic}`);
    if (facts.length === 0) facts.push(`${int(p.shares)} shares and ${int(p.saves)} saves`);
    return {
      id: p.id,
      type: p.type === "reel" ? "Reel" : "Carousel",
      title: p.caption,
      meta: `${DAY_NAMES[parseWIB(p.publishedAt).dow].slice(0, 3)} ${fmtDate(p.publishedAt.slice(0, 10))}, ${p.publishedAt.slice(11, 16)} WIB`,
      value: compact(p.reach),
      valueLabel: "accounts reached",
      why: sentences(facts.slice(0, 2)),
    };
  });
  return { items: top, title: `A ${top[0].type.toLowerCase()} reaching ${top[0].value} accounts led Instagram`, monthEr };
}

// ---------- 8. Best posting times ----------
function postingTimes(ym, d) {
  const from = monthStart(ym), to = monthEnd(ym);
  const all = performanceItems({ videos: d.videos, posts: d.igPosts, stories: d.igStories }, TODAY);
  const items = all.filter((i) => i.date >= from && i.date <= to);
  const cells = heatmapCells(items);
  const ranked = Object.values(cells).filter((c) => c.n >= SLOT_MIN_POSTS).sort((a, b) => b.avg - a.avg);
  const top = ranked.slice(0, 3).map((c) => ({ ...c, label: `${DAY_NAMES[c.dow]} ${hh(c.window)} to ${hh(c.window + 2)}` }));
  const evening = hoursIndex(items, [19, 20]);
  const morning = hoursIndex(items, [7, 8, 9, 10]);
  return {
    cells,
    top,
    evening,
    morning,
    count: items.length,
    title: top.length ? `${top[0].label} was the best slot (${top[0].avg.toFixed(2)}x)` : "Too few posts this month to rank time slots",
  };
}

// ---------- 9. Clips and A/B testing ----------
function clipsAndTests(ym, d, clips) {
  const from = monthStart(ym), to = monthEnd(ym);
  const monthClips = clips.filter((c) => c.publishedAt.slice(0, 10) >= from && c.publishedAt.slice(0, 10) <= to);
  const best = [...monthClips].sort((a, b) => b.clicks - a.clicks)[0] ?? null;
  const bestParent = best && d.videos.find((v) => v.id === best.parentEpisodeId);
  const tests = d.abTests.filter((t) => t.status !== "running" && t.endDate >= from && t.endDate <= to).map((t) => {
    const ep = d.videos.find((v) => v.id === t.videoId);
    const winner = t.variants.find((v) => v.id === t.winner);
    return { ...t, episode: `${epName(ep)}: ${ep.topic}`, winnerVariant: winner ?? null };
  });
  const testLine = tests.length
    ? tests.some((t) => t.status === "winner")
      ? `${tests.filter((t) => t.status === "winner").length} of ${tests.length} finished test${tests.length === 1 ? "" : "s"} found a winner`
      : `the ${tests.length === 1 ? "one test that finished had" : `${tests.length} tests that finished had`} no clear winner`
    : "no A/B test finished this month";
  return {
    best: best && { ...best, parent: bestParent ? `${epName(bestParent)}: ${bestParent.topic}` : null },
    clipCount: monthClips.length,
    tests,
    title: best ? `The best clip sent ${int(best.clicks)} viewers to ${bestParent ? epName(bestParent) : "its episode"}, and ${testLine}` : `No clips this month, and ${testLine}`,
  };
}

// ---------- 10 and 11. Insights, each with one action ----------
/*
  Each rule checks the data and returns null when it doesn't hold, or
  { score, insight, action } when it does. The 3 strongest are shown.
  Scores are only for ordering; the text always shows the real numbers.
*/
const RULES = [
  // Clips vs episode views (last 3 months, so a month has enough episodes)
  function clipsRule(ym, d, ctx) {
    const end = monthEnd(ym);
    const start = addDays(end, -90);
    const eps = d.videos.filter((v) => v.type === "episode" && v.id !== d.meta.viralEpisodeId && v.publishedAt.slice(0, 10) >= start && v.publishedAt.slice(0, 10) <= end && daysBetween(v.publishedAt.slice(0, 10), TODAY) >= 14);
    const count = (e) => ctx.clips.filter((c) => c.parentEpisodeId === e.id).length;
    const many = eps.filter((e) => count(e) >= 4), few = eps.filter((e) => count(e) < 4);
    if (many.length < 3 || few.length < 3) return null;
    const ratio = median(many.map((e) => e.totals.views)) / median(few.map((e) => e.totals.views));
    if (ratio < 1.25) return null;
    return {
      key: "clips",
      score: ratio,
      insight: { headline: `Episodes with 4+ clips got ${ratio.toFixed(1)}x the views`, body: `Median views of the ${many.length} episodes with 4 or more clips against the ${few.length} with fewer, over the 3 months to ${fmtDate(end)}. Partly because strong episodes get clipped more.` },
      action: { headline: "Cut at least 4 clips from every episode", body: "Plan the clips while editing: 3 Shorts and 1 Reel per episode, each linking back to the full episode." },
    };
  },
  // Evening posting
  function eveningRule(ym, d, ctx) {
    const { evening } = ctx.times;
    const items = ctx.timeItems;
    if (evening == null || evening < 1.15 || items.length < 20) return null;
    // Stories left out: they are casual and not what the slot advice is about
    const posts = items.filter((i) => i.format !== "story");
    const off = posts.filter((i) => !(i.hour >= 19 && i.hour < 21)).length;
    return {
      key: "evening",
      score: evening,
      insight: { headline: `Posts at 19:00 to 21:00 did ${pct(evening - 1, 0)} better than a normal post`, body: `Yet ${off} of ${posts.length} videos and posts this month (${pct(off / posts.length, 0)}) went out at other times.` },
      action: { headline: "Schedule episodes and Reels for 19:00 to 21:00 WIB", body: "Keep mornings for Stories and community posts, where timing matters less." },
    };
  },
  // Weak hooks
  function hookRule(ym, d) {
    const eps = d.videos.filter((v) => v.type === "episode");
    const avg = sum(eps, (e) => e.retention.s30) / eps.length;
    const month = publishedIn(eps, monthStart(ym), monthEnd(ym));
    const weak = month.filter((e) => e.retention.s30 - avg <= -2);
    if (month.length < 4 || weak.length / month.length < 0.3) return null;
    return {
      key: "hooks",
      score: 1 + weak.length / month.length,
      insight: { headline: `${weak.length} of ${month.length} episodes lost viewers early`, body: `They kept fewer viewers at 30 seconds than the channel average of ${avg.toFixed(1)}%: ${weak.map(epName).join(", ")}.` },
      action: { headline: "Open every episode with its strongest moment", body: "Put a 20-second preview of the best story before the intro, and check the 30-second retention a day after publishing." },
    };
  },
  // A KPI that missed
  function kpiRule(ym, d, ctx) {
    const missed = ctx.kpis.filter((k) => k.status !== "on-track").sort((a, b) => a.progress - b.progress)[0];
    if (!missed) return null;
    const ACTION = {
      subscribers: ["Ask for the subscribe in the first minute", "Add a spoken call to subscribe after the episode's first story, plus an end screen to the next episode."],
      youtubeViews: ["Add two Shorts a week from older episodes", "Shorts bring new viewers into the channel; older episodes with good retention are ready-made material."],
      igFollowers: ["End every Reel with a reason to follow", "One line on what's coming next week, so non-followers have a reason to hit follow."],
      igEngagementRate: ["Post one more carousel a week", "Carousels get saved far more than Reels, and saves lift engagement."],
    };
    const [headline, body] = ACTION[missed.key];
    const fmt = missed.kind === "rate" ? (x) => pct(x, 2) : missed.kind === "total" ? compact : int;
    return {
      key: "kpi",
      score: 1.2 + (1 - missed.progress) * 10,
      insight: { headline: `${missed.label} landed at ${Math.round(missed.progress * 1000) / 10}% of target`, body: `${fmt(missed.actual)} against a target of ${fmt(missed.target)}.` },
      action: { headline, body },
    };
  },
  // A/B: question-style titles (tests finished by the end of this month)
  function abRule(ym, d) {
    const done = d.abTests.filter((t) => t.status !== "running" && t.endDate <= monthEnd(ym));
    const clean = done.filter((t) => new Set(t.variants.map((v) => v.traits.titleStyle)).size > 1 && new Set(t.variants.map((v) => v.traits.thumbnailStyle)).size === 1);
    const played = clean.filter((t) => t.variants.some((v) => v.traits.titleStyle === "question"));
    const won = played.filter((t) => t.status === "winner" && t.variants.find((v) => v.id === t.winner).traits.titleStyle === "question");
    if (played.length < 2 || won.length / played.length <= 0.5) return null;
    return {
      key: "ab",
      score: 0.9 + won.length / played.length / 5,
      insight: { headline: `Question-style titles won ${won.length} of ${played.length} title tests so far`, body: "Counting finished tests where only the title changed." },
      action: { headline: "Make a question-style title the default", body: "Keep testing, but on the thumbnail next: those results are still unclear." },
    };
  },
  // Shorts vs Reels as a route to the episode
  function routeRule(ym, d, ctx) {
    const month = ctx.clips.filter((c) => c.publishedAt.slice(0, 7) === ym);
    const s = clickRate(month.filter((c) => c.format === "Short"));
    const r = clickRate(month.filter((c) => c.format === "Reel"));
    if (!s || !r || s / r < 2) return null;
    return {
      key: "route",
      score: 0.8,
      insight: { headline: `Shorts sent ${(s / r).toFixed(1)}x more viewers per view to episodes than Reels`, body: `${pct(s, 2)} of Short views clicked through to the episode, against ${pct(r, 2)} for Reels.` },
      action: { headline: "Link every Short to its full episode", body: "Set the related video on every Short, and say \"full episode in bio\" out loud in every Reel." },
    };
  },
  // The viral episode
  function viralRule(ym, d) {
    const v = d.videos.find((x) => x.id === d.meta.viralEpisodeId);
    if (v.publishedAt.slice(0, 7) !== ym) return null;
    const subs = sumField(d.channelDaily, "subsGained", v.publishedAt.slice(0, 10), monthEnd(ym));
    return {
      key: "viral",
      score: 3,
      insight: { headline: `${epName(v)} went viral and brought ${compact(subs)} new subscribers`, body: `"${v.topic}" reached ${compact(viewsInRange(v, monthStart(ym), monthEnd(ym)))} views in ${monthName(ym)}.` },
      action: { headline: "Plan a follow-up on the same topic", body: `Money in the first job clearly struck a chord. Book a guest who can go deeper, and clip it heavily.` },
    };
  },
];

// ---------- Executive summary ----------
function executive(ym, h, g, kpis, yt) {
  const subs = h.youtube[0], fol = h.instagram[0];
  const hit = kpis.filter((k) => k.status === "on-track");
  const short = kpis.filter((k) => k.status !== "on-track").map((k) => `${k.label} at ${Math.round(k.progress * 1000) / 10}%`);
  return [
    `YouTube ${g.subsNet >= 0 ? "gained" : "lost"} ${int(Math.abs(g.subsNet))} subscribers to reach ${int(subs.value)}, and Instagram ${g.folNet >= 0 ? "gained" : "lost"} ${int(Math.abs(g.folNet))} followers to reach ${int(fol.value)}.`,
    hit.length === kpis.length ? `All ${kpis.length} monthly KPIs hit their target.` : `${hit.length} of ${kpis.length} monthly KPIs hit their target; ${short.join(" and ")} of target.`,
    `The top video was ${yt.items[0].title}, with ${yt.items[0].value} views in ${monthName(ym)}.`,
  ];
}

export function buildReport(ym, d) {
  const clips = clipList(d.videos, d.igPosts);
  const h = headline(ym, d);
  const g = growth(ym, d);
  const kpis = kpiMonth(ym, monthEnd(ym), { channelDaily: d.channelDaily, igDaily: d.igDaily, igPosts: d.igPosts, kpiTargets: d.kpiTargets });
  const yt = topYouTube(ym, d, clips);
  const ig = topInstagram(ym, d);
  const times = postingTimes(ym, d);
  const timeItems = performanceItems({ videos: d.videos, posts: d.igPosts, stories: d.igStories }, TODAY).filter((i) => i.date.slice(0, 7) === ym);
  const ct = clipsAndTests(ym, d, clips);
  const picked = RULES.map((r) => r(ym, d, { clips, kpis, times, timeItems }))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  const hitCount = kpis.filter((k) => k.status === "on-track").length;
  return {
    ym,
    month: monthName(ym),
    monthLong: monthLong(ym),
    nextMonth: monthName(nextMonth(ym)),
    summary: executive(ym, h, g, kpis, yt),
    summaryTitle: `${g.subsNet >= 0 && g.folNet >= 0 ? "Both audiences grew" : g.subsNet < 0 && g.folNet < 0 ? "Both audiences shrank" : "Growth was mixed"}, and ${hitCount} of ${kpis.length} KPIs hit target`,
    headline: h,
    kpis: { rows: kpis, title: hitCount === kpis.length ? `All ${kpis.length} KPIs hit target in ${monthName(ym)}` : `${hitCount} of ${kpis.length} KPIs hit target in ${monthName(ym)}` },
    growth: g,
    topYouTube: yt,
    topInstagram: ig,
    times,
    clipsTests: ct,
    insights: picked,
  };
}

export { WINDOWS };
