/*
  Monthly KPI targets vs actual. Subscribers and followers are counts at
  a point in time (compare the latest value with the month-end target).
  Views is a monthly total, so mid-month it is compared with the share of
  the target that should be done by now (pace).
*/
import { sumField, valueOn, igEngagementRate, publishedIn } from "./metrics.js";
import { addDays } from "./dates.js";

const daysInMonth = (ym) => new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate();
const monthStart = (ym) => `${ym}-01`;
const monthEnd = (ym) => `${ym}-${String(daysInMonth(ym)).padStart(2, "0")}`;

export const KPIS = [
  { key: "subscribers", label: "YouTube subscribers", kind: "count" },
  { key: "youtubeViews", label: "YouTube views", kind: "total" },
  { key: "igFollowers", label: "Instagram followers", kind: "count" },
  { key: "igEngagementRate", label: "Instagram engagement rate", kind: "rate" },
];

function actualFor(key, ym, asOf, data) {
  const from = monthStart(ym);
  const to = asOf < monthEnd(ym) ? asOf : monthEnd(ym);
  if (key === "subscribers") return valueOn(data.channelDaily, "subscribers", to);
  if (key === "igFollowers") return valueOn(data.igDaily, "followers", to);
  if (key === "youtubeViews") return sumField(data.channelDaily, "views", from, to);
  return igEngagementRate(publishedIn(data.igPosts, from, to));
}

// on track: at or above target (or pace). at risk: within 5% (0.3 pts for rates). behind: further.
function statusOf(kind, actual, expected) {
  if (kind === "rate") return actual >= expected ? "on-track" : actual >= expected - 0.003 ? "at-risk" : "behind";
  const r = actual / expected;
  return r >= 1 ? "on-track" : r >= 0.95 ? "at-risk" : "behind";
}

export function kpiMonth(ym, asOf, data) {
  const target = data.kpiTargets.find((t) => t.month === ym);
  if (!target) return null;
  const elapsed = Math.min(daysInMonth(ym), Math.max(0, Math.round((Date.parse(asOf) - Date.parse(monthStart(ym))) / 86400000) + 1));
  const pace = elapsed / daysInMonth(ym);
  return KPIS.map((k) => {
    const actual = actualFor(k.key, ym, asOf, data);
    const expected = k.kind === "total" ? target[k.key] * pace : target[k.key];
    return { ...k, target: target[k.key], expected, actual, progress: actual / target[k.key], status: statusOf(k.kind, actual, expected), monthComplete: pace === 1 };
  });
}

// How many months each KPI hit its target (finished months only)
export function hitRecord(data, asOf) {
  const months = data.kpiTargets.map((t) => t.month).filter((m) => monthEnd(m) <= asOf);
  return Object.fromEntries(
    KPIS.map((k) => [k.key, { hit: months.filter((m) => kpiMonth(m, asOf, data).find((x) => x.key === k.key).status === "on-track").length, of: months.length }])
  );
}

export const monthOf = (date) => date.slice(0, 7);
export { addDays };
