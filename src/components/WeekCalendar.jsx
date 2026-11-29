import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { videos, igPosts, igStories, scheduled } from "../lib/data.js";
import { addDays, fmtDate, fmtRange, parseWIB, mondayOf, PERIOD_START, TODAY, DAY_NAMES } from "../lib/dates.js";

/*
  One week, Monday to Sunday, one row per hour (07:00 to 23:00 WIB).
  Published content is solid; planned content (after 30 Nov) is dashed.
  YouTube items use the accent, Instagram items stay neutral.
*/
const HOURS = Array.from({ length: 17 }, (_, i) => i + 7);
const FIRST_WEEK = PERIOD_START;
const LAST_WEEK = mondayOf(scheduled.at(-1).scheduledAt.slice(0, 10));
const DEFAULT_WEEK = addDays(mondayOf(TODAY), -7); // last full week

const STORY = { "episode-promo": "Episode promo", poll: "Poll", "behind-the-scenes": "Behind the scenes", "q-and-a": "Q&A", repost: "Repost" };
const ALL_ITEMS = [
  ...videos.map((v) => ({ id: v.id, at: v.publishedAt, platform: "youtube", type: v.type === "episode" ? "Episode" : "Short", title: v.title, planned: false })),
  ...igPosts.map((p) => ({ id: p.id, at: p.publishedAt, platform: "instagram", type: p.type === "reel" ? "Reel" : "Carousel", title: p.caption, planned: false })),
  ...igStories.map((s) => ({ id: s.id, at: s.publishedAt, platform: "instagram", type: "Story", title: STORY[s.kind], planned: false })),
  ...scheduled.map((s) => ({ id: s.id, at: s.scheduledAt, platform: s.platform, type: s.type[0].toUpperCase() + s.type.slice(1), title: s.title, planned: true })),
].map((i) => ({ ...i, ...parseWIB(i.at) }));

export default function WeekCalendar() {
  const [week, setWeek] = useState(DEFAULT_WEEK);
  const [stories, setStories] = useState(false);
  const end = addDays(week, 6);
  const items = useMemo(
    () => ALL_ITEMS.filter((i) => i.date >= week && i.date <= end && (stories || i.type !== "Story")).sort((a, b) => a.at.localeCompare(b.at)),
    [week, end, stories]
  );
  const counts = { youtube: items.filter((i) => i.platform === "youtube").length, instagram: items.filter((i) => i.platform === "instagram").length };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <NavButton label="Previous week" disabled={week <= FIRST_WEEK} onClick={() => setWeek(addDays(week, -7))}><ChevronLeft size={18} /></NavButton>
          <NavButton label="Next week" disabled={week >= LAST_WEEK} onClick={() => setWeek(addDays(week, 7))}><ChevronRight size={18} /></NavButton>
        </div>
        <p className="text-sm font-semibold text-ink" aria-live="polite">{fmtRange(week, end)}</p>
        <p className="text-xs text-muted">{counts.youtube} YouTube · {counts.instagram} Instagram</p>
        <label className="ml-auto flex min-h-11 cursor-pointer items-center gap-2 text-sm text-body">
          <input type="checkbox" checked={stories} onChange={(e) => setStories(e.target.checked)} className="h-4 w-4 accent-accent" />
          Show stories
        </label>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line">
        <div className="grid min-w-[820px] grid-cols-[56px_repeat(7,minmax(0,1fr))]">
          <div className="sticky left-0 bg-card" />
          {DAY_NAMES.map((d, i) => {
            const date = addDays(week, i);
            const today = date === TODAY;
            return (
              <div key={d} className={`border-b border-l border-line px-2 py-2.5 text-center ${today ? "bg-accent-soft" : "bg-card"}`}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">{d.slice(0, 3)}</p>
                <p className={`text-sm font-bold ${today ? "text-accent" : "text-ink"}`}>{fmtDate(date)}</p>
              </div>
            );
          })}
          {HOURS.map((h) => (
            <Row key={h} hour={h} week={week} items={items} />
          ))}
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-body">
        <li className="flex items-center gap-2"><span className="h-3 w-5 rounded bg-accent" />YouTube</li>
        <li className="flex items-center gap-2"><span className="h-3 w-5 rounded border border-grey-2 bg-page" />Instagram</li>
        <li className="flex items-center gap-2"><span className="h-3 w-5 rounded border border-dashed border-grey-1 bg-card" />Planned, not published yet</li>
        <li className="text-muted">All times WIB</li>
      </ul>
    </div>
  );
}

function Row({ hour, week, items }) {
  return (
    <>
      <div className="sticky left-0 border-b border-line bg-card px-2 py-2 text-right text-[11px] tabular-nums text-muted">{String(hour).padStart(2, "0")}:00</div>
      {DAY_NAMES.map((_, i) => {
        const date = addDays(week, i);
        const here = items.filter((it) => it.date === date && it.hour === hour);
        return (
          <div key={i} className={`min-h-11 space-y-1 border-b border-l border-line p-1 ${hour >= 19 && hour < 21 ? "bg-accent-soft/40" : ""}`}>
            {here.map((it) => <Item key={it.id} item={it} />)}
          </div>
        );
      })}
    </>
  );
}

function Item({ item }) {
  const yt = item.platform === "youtube";
  const style = item.planned
    ? "border border-dashed border-grey-1 bg-card text-ink"
    : yt
      ? "bg-accent text-white"
      : "border border-grey-3 bg-page text-ink";
  return (
    <div className={`rounded-lg px-2 py-1 text-[11px] leading-tight ${style}`} title={`${item.type} · ${String(item.hour).padStart(2, "0")}:${String(item.minute).padStart(2, "0")} WIB\n${item.title}`}>
      <p className="font-semibold">
        {item.type} <span className="font-normal opacity-80">{String(item.hour).padStart(2, "0")}:{String(item.minute).padStart(2, "0")}</span>
      </p>
      <p className="truncate opacity-90">{item.title}</p>
    </div>
  );
}

function NavButton({ label, disabled, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-card text-body transition-colors hover:text-ink disabled:opacity-40"
    >
      {children}
    </button>
  );
}
