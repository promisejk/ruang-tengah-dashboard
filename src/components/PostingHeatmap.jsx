import { useState } from "react";
import { COLORS } from "../config.js";
import { DAY_NAMES } from "../lib/dates.js";
import { WINDOWS, MIN_POSTS, heatmapCells } from "../lib/metrics.js";

/*
  Average performance index per day and 2-hour window, built as a CSS
  grid (no chart library needed). 1.00 = a normal post for its format.
  Light blue = below normal, accent blue = well above. Squares with
  fewer than MIN_POSTS posts are left blank: a few posts is mostly luck.
*/
const hh = (h) => `${String(h % 24).padStart(2, "0")}:00`;

export default function PostingHeatmap({ items }) {
  const [hover, setHover] = useState(null);
  const cells = heatmapCells(items);
  const values = Object.values(cells).filter((c) => c.n >= MIN_POSTS).map((c) => c.avg);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const level = (v) => (max === min ? 3 : Math.min(5, Math.floor(((v - min) / (max - min)) * 6)));

  return (
    <div>
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[600px] grid-cols-[92px_repeat(9,minmax(0,1fr))] gap-1.5">
          <div />
          {WINDOWS.map((w) => (
            <div key={w} className="pb-1 text-center text-[11px] text-muted">{hh(w)}</div>
          ))}
          {DAY_NAMES.map((day, dow) => (
            <Row key={day} day={day} dow={dow} cells={cells} level={level} hover={hover} setHover={setHover} />
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-body">
        <span className="flex items-center gap-2">
          Below normal
          <span className="flex gap-0.5">{COLORS.heat.map((c) => <span key={c} className="inline-block h-3 w-6 rounded-sm" style={{ background: c }} />)}</span>
          Above normal
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-6 rounded-sm border border-dashed border-grey-3 bg-card" />
          Fewer than {MIN_POSTS} posts
        </span>
        <span className="min-h-4 font-medium text-ink" aria-live="polite">
          {hover
            ? `${hover.day} ${hh(hover.window)} to ${hh(hover.window + 2)}: ${hover.n >= MIN_POSTS ? `${hover.avg.toFixed(2)}x normal, ${hover.n} posts` : `${hover.n} posts, too few to judge`}`
            : "Hover or focus a square for details"}
        </span>
      </div>
    </div>
  );
}

function Row({ day, dow, cells, level, hover, setHover }) {
  return (
    <>
      <div className="flex items-center text-xs font-medium text-ink">{day}</div>
      {WINDOWS.map((w) => {
        const c = cells[`${dow}|${w}`] ?? { n: 0, avg: null };
        const ok = c.n >= MIN_POSTS;
        const lv = ok ? level(c.avg) : null;
        const s = { day, window: w, n: c.n, avg: c.avg };
        const active = hover && hover.day === day && hover.window === w;
        return (
          <div
            key={w}
            tabIndex={0}
            role="img"
            aria-label={`${day} ${hh(w)}: ${ok ? `${c.avg.toFixed(2)} times normal` : "too few posts"}, ${c.n} posts`}
            onMouseEnter={() => setHover(s)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(s)}
            onBlur={() => setHover(null)}
            style={{ background: ok ? COLORS.heat[lv] : "#fff" }}
            className={`flex h-11 items-center justify-center rounded-lg text-[11px] font-semibold tabular-nums transition-colors duration-300 ${
              ok ? (lv >= 4 ? "text-white" : "text-ink/70") : "border border-dashed border-grey-3 text-grey-2"
            } ${active ? "ring-2 ring-ink ring-offset-1" : ""}`}
          >
            {ok ? c.avg.toFixed(2) : ""}
          </div>
        );
      })}
    </>
  );
}
