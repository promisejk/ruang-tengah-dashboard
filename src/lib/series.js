/*
  Turns the data into rows for charts: one row per day or per week.
  Weekly charts only use full Monday-to-Sunday weeks, so the last
  partial week (Mon 30 Nov alone) doesn't look like a crash.
*/
import { PERIOD_START, TODAY, addDays, fmtDate } from "./dates.js";
import { weeks, sumField, igEngagementRate, ytEngagementRate, publishedIn } from "./metrics.js";

export const daily = (rows, field) => rows.map((r) => ({ x: r.date, y: r[field] }));

export const fullWeeks = (from = PERIOD_START, to = TODAY) => weeks(from, to).filter((w) => w.end <= to && w.start >= from);
export const weekLabel = (w) => fmtDate(w.start);

export function weeklyEngagement(videos, posts) {
  return fullWeeks().map((w) => ({
    x: w.start,
    youtube: ytEngagementRate(videos, w.start, w.end),
    instagram: igEngagementRate(publishedIn(posts, w.start, w.end)),
  }));
}

export function weeklyReach(igDaily, posts) {
  return fullWeeks().map((w) => ({
    x: w.start,
    reach: sumField(igDaily, "reach", w.start, w.end),
    er: igEngagementRate(publishedIn(posts, w.start, w.end)),
  }));
}

// First day of each month, for x-axis ticks on daily charts
export const monthTicks = (from = PERIOD_START, to = TODAY) => {
  const out = [];
  for (let d = from; d <= to; d = addDays(d, 1)) if (d.endsWith("-01")) out.push(d);
  return out;
};
