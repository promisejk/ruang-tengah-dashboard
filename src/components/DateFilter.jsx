import { useEffect, useRef, useState } from "react";
import { CalendarDays, SlidersHorizontal, Check } from "lucide-react";
import { RANGE_OPTIONS, rangeFor, fmtRange } from "../lib/dates.js";

/*
  Date chip (shows the active range) + Filter button that opens a small
  menu with the three range options. Closes on Escape or outside click.
*/
export default function DateFilter({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const r = rangeFor(value);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !box.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={box} className="relative flex items-center gap-2">
      <span className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-card px-3.5 text-sm font-medium text-ink shadow-card">
        <CalendarDays size={16} className="text-muted" aria-hidden />
        {fmtRange(r.from, r.to)}
      </span>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white shadow-card transition-colors hover:bg-accent-hover"
      >
        <SlidersHorizontal size={16} aria-hidden />
        Filter
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-2 w-60 rounded-2xl border border-line bg-card p-1.5 shadow-pop">
          <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Date range</p>
          {RANGE_OPTIONS.map((o) => {
            const active = o.value === value;
            const range = rangeFor(o.value);
            return (
              <button
                key={o.value}
                role="menuitemradio"
                aria-checked={active}
                type="button"
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                  active ? "bg-accent-soft text-accent" : "text-ink hover:bg-page"
                }`}
              >
                <span className="flex-1">
                  <span className="block font-semibold">{o.label}</span>
                  <span className="block text-xs text-muted">{fmtRange(range.from, range.to)}</span>
                </span>
                {active && <Check size={16} aria-hidden />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
