/*
  Date helpers. Every timestamp in the data is WIB (UTC+7), written like
  "2026-08-13T19:00:00+07:00". We read the date and hour straight from
  the string, so the dashboard shows WIB times on any laptop, even one
  set to Paris time.
*/
export const PERIOD_START = "2026-06-01";
export const TODAY = "2026-11-30";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const toUTC = (date) => Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10));
export const addDays = (date, n) => new Date(toUTC(date) + n * 86400000).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((toUTC(b) - toUTC(a)) / 86400000);
export const dayOfWeek = (date) => (new Date(toUTC(date)).getUTCDay() + 6) % 7; // 0 = Monday

// "2026-08-13T19:30:00+07:00" -> { date, hour, minute, dow }
export function parseWIB(iso) {
  const date = iso.slice(0, 10);
  return { date, hour: +iso.slice(11, 13), minute: +iso.slice(14, 16), dow: dayOfWeek(date) };
}

export const fmtDate = (date, withYear = false) =>
  `${+date.slice(8, 10)} ${MONTHS[+date.slice(5, 7) - 1]}${withYear ? ` ${date.slice(0, 4)}` : ""}`;
export const fmtRange = (from, to) =>
  from.slice(0, 7) === to.slice(0, 7)
    ? `${+from.slice(8, 10)} to ${fmtDate(to, true)}`
    : `${fmtDate(from)} to ${fmtDate(to, true)}`;
export const fmtTime = (iso) => iso.slice(11, 16);
export const monthLabel = (ym) => `${MONTHS[+ym.slice(5, 7) - 1]} ${ym.slice(0, 4)}`;
export const mondayOf = (date) => addDays(date, -dayOfWeek(date));

/*
  The three date filter options. Each returns the range and the previous
  range of the same kind, which the % change is measured against.
*/
export const RANGE_OPTIONS = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "last30", label: "Last 30 days" },
];

export function rangeFor(key, today = TODAY) {
  if (key === "month") {
    const from = `${today.slice(0, 7)}-01`;
    const prevTo = addDays(from, -1);
    return { from, to: today, prevFrom: `${prevTo.slice(0, 7)}-01`, prevTo, compareLabel: "vs last month" };
  }
  const len = key === "week" ? 7 : 30;
  const from = addDays(today, -(len - 1));
  return {
    from,
    to: today,
    prevFrom: addDays(from, -len),
    prevTo: addDays(from, -1),
    compareLabel: key === "week" ? "vs previous 7 days" : "vs previous 30 days",
  };
}

export const inRange = (date, from, to) => date >= from && date <= to;

// ---------- Months ("2026-11") ----------
export const daysInMonth = (ym) => new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate();
export const monthStart = (ym) => `${ym}-01`;
export const monthEnd = (ym) => `${ym}-${String(daysInMonth(ym)).padStart(2, "0")}`;
export const prevMonth = (ym) => addDays(monthStart(ym), -1).slice(0, 7);
export const nextMonth = (ym) => addDays(monthEnd(ym), 1).slice(0, 7);
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthLong = (ym) => `${LONG[+ym.slice(5, 7) - 1]} ${ym.slice(0, 4)}`;
export const monthName = (ym) => LONG[+ym.slice(5, 7) - 1];
