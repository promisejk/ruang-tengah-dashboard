/*
  Shared math. Every function takes the data as input and returns
  numbers, with no React inside, so the same functions run in the
  browser and in the check scripts (scripts/check-data.mjs).
*/
import { addDays, daysBetween, inRange, parseWIB, dayOfWeek } from "./dates.js";

export const sum = (list, fn = (x) => x) => list.reduce((s, x) => s + fn(x), 0);
export const change = (now, before) => (before ? now / before - 1 : null);
export function median(list) {
  if (!list.length) return null;
  const s = [...list].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// ---------- Daily account tables (YouTube channel, Instagram account) ----------
export const rowsIn = (daily, from, to) => daily.filter((d) => inRange(d.date, from, to));
export const sumField = (daily, field, from, to) => sum(rowsIn(daily, from, to), (d) => d[field]);
export const valueOn = (daily, field, date) => daily.find((d) => d.date === date)?.[field] ?? null;

// ---------- YouTube videos ----------
export const publishDate = (item) => (item.publishedAt ?? item.scheduledAt).slice(0, 10);

// Views a video got between two dates (dailyViews[0] is its publish day)
export function viewsInRange(video, from, to) {
  const start = publishDate(video);
  let total = 0;
  for (let i = Math.max(0, daysBetween(start, from)); i < video.dailyViews.length; i++) {
    if (addDays(start, i) > to) break;
    total += video.dailyViews[i];
  }
  return total;
}

// Share of a video's lifetime views that fell in the range. Used to
// spread lifetime totals (likes, clicks) over days.
const rangeShare = (video, from, to) => (video.totals.views ? viewsInRange(video, from, to) / video.totals.views : 0);

export function topVideosByViews(videos, from, to, n = 5) {
  return videos
    .map((v) => ({ video: v, views: viewsInRange(v, from, to) }))
    .sort((a, b) => b.views - a.views)
    .slice(0, n);
}

// Biggest week-over-week growth. `minPrev` keeps tiny numbers out
// (going from 40 to 400 views is +900% but means nothing).
export const WOW_MIN_PREV = 500;
export function topWowChange(videos, from, to, prevFrom, prevTo, n = 5, minPrev = WOW_MIN_PREV) {
  return videos
    .map((v) => {
      const now = viewsInRange(v, from, to);
      const before = viewsInRange(v, prevFrom, prevTo);
      return { video: v, now, before, change: change(now, before) };
    })
    .filter((r) => r.before >= minPrev)
    .sort((a, b) => b.change - a.change)
    .slice(0, n);
}

// View-weighted traffic source mix for a set of videos
export function trafficMix(videos) {
  const totals = {};
  let all = 0;
  for (const v of videos) {
    for (const [k, share] of Object.entries(v.trafficSources)) totals[k] = (totals[k] ?? 0) + share * v.totals.views;
    all += v.totals.views;
  }
  return Object.fromEntries(Object.entries(totals).map(([k, x]) => [k, all ? x / all : 0]));
}

// Custom metric: of all Short views in the range, what share clicked
// through to the full episode. Shows whether clips actually feed episodes.
export function shortsClickRate(videos, from, to) {
  const shorts = videos.filter((v) => v.type === "short");
  const views = sum(shorts, (v) => viewsInRange(v, from, to));
  const clicks = sum(shorts, (v) => v.clicksToEpisode * rangeShare(v, from, to));
  return views ? clicks / views : null;
}

// YouTube engagement rate (likes + comments + shares) / views in the range
export function ytEngagementRate(videos, from, to) {
  let eng = 0;
  let views = 0;
  for (const v of videos) {
    const share = rangeShare(v, from, to);
    eng += (v.totals.likes + v.totals.comments + v.totals.shares) * share;
    views += v.totals.views * share;
  }
  return views ? eng / views : null;
}

export const publishedIn = (items, from, to) => items.filter((x) => inRange(publishDate(x), from, to));

// ---------- Instagram ----------
export const interactions = (p) => p.likes + p.comments + p.shares + p.saves;
// Engagement rate from sums, never an average of per-post rates
export const igEngagementRate = (posts) => {
  const reach = sum(posts, (p) => p.reach);
  return reach ? sum(posts, interactions) / reach : null;
};

// ---------- Weekly series (Mon to Sun) for trend charts ----------
export function weeks(from, to) {
  const out = [];
  for (let start = addDays(from, -dayOfWeek(from)); start <= to; start = addDays(start, 7)) {
    out.push({ start, end: addDays(start, 6) });
  }
  return out;
}

// ---------- Posting time heatmap ----------
// 2-hour windows starting at odd hours, so 19:00 to 21:00 is one column
// (23:00 is left out: almost nothing goes out that late)
export const WINDOWS = [7, 9, 11, 13, 15, 17, 19, 21];
export const windowOf = (hour) => (hour < 7 || hour >= 23 ? null : Math.floor((hour - 7) / 2) * 2 + 7);
export const INDEX_CAP = 3; // one viral post counts as 3x normal at most, so it can't paint a square alone
export const MIN_POSTS = 8; // squares with fewer posts are greyed out

/*
  Performance index: each post's result divided by the median for its
  format, so a Short and a carousel can sit in the same square.
  1.00 = a normal post for its format, 1.30 = 30% better than normal.
  YouTube uses views in the first 7 days, so videos younger than 7 days
  are left out. Instagram uses reach.
*/
export function performanceItems({ videos, posts, stories }, lastDate) {
  const cutoff = addDays(lastDate, -6);
  const items = [
    ...videos
      .filter((v) => publishDate(v) <= cutoff)
      .map((v) => ({ platform: "youtube", format: v.type, at: v.publishedAt, value: sum(v.dailyViews.slice(0, 7)) })),
    ...posts.map((p) => ({ platform: "instagram", format: p.type, at: p.publishedAt, value: p.reach })),
    ...stories.map((s) => ({ platform: "instagram", format: "story", at: s.publishedAt, value: s.reach })),
  ];
  const medians = {};
  for (const f of new Set(items.map((i) => i.format))) medians[f] = median(items.filter((i) => i.format === f).map((i) => i.value));
  return items.map((i) => ({ ...i, ...parseWIB(i.at), index: Math.min(INDEX_CAP, i.value / medians[i.format]) }));
}

export function heatmapCells(items) {
  const cells = {};
  for (const i of items) {
    const w = windowOf(i.hour);
    if (w == null) continue;
    const key = `${i.dow}|${w}`;
    (cells[key] ??= { dow: i.dow, window: w, n: 0, total: 0 }).n++;
    cells[key].total += i.index;
  }
  for (const c of Object.values(cells)) c.avg = c.total / c.n;
  return cells;
}

// Average index for a set of hours across all days (for insight lines)
export function hoursIndex(items, hours) {
  const list = items.filter((i) => hours.includes(i.hour));
  return list.length ? sum(list, (i) => i.index) / list.length : null;
}
