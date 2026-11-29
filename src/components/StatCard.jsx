import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import CountUp from "./CountUp.jsx";

/*
  One metric. Small grey label, icon top right, big number, change line.
  variant="secondary" is for running totals ("since June" numbers): the
  number turns accent blue and a short note explains what it covers.
  `change` is a share (0.12 = +12%) or, with changeUnit="pts", a
  difference in percentage points (for rates like engagement rate).
*/
export default function StatCard({ label, icon: Icon, value, format, change, changeUnit = "%", compareLabel, note, variant = "primary" }) {
  const secondary = variant === "secondary";
  return (
    <div className="flex flex-col rounded-card border border-line bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        {Icon && (
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${secondary ? "bg-accent-soft text-accent" : "bg-page text-body"}`}>
            <Icon size={16} strokeWidth={1.9} aria-hidden />
          </span>
        )}
      </div>
      <p className={`mt-2 text-[1.75rem] font-bold leading-none tracking-tight ${secondary ? "text-accent" : "text-ink"}`}>
        <CountUp value={value} format={format} />
      </p>
      <div className="mt-auto pt-3">
        {change != null && <Change change={change} unit={changeUnit} compareLabel={compareLabel} />}
        {note && <p className="text-xs leading-snug text-muted">{note}</p>}
      </div>
    </div>
  );
}

function Change({ change, unit, compareLabel }) {
  const text = unit === "pts" ? `${Math.abs(change * 100).toFixed(2)} pts` : `${Math.abs(change * 100).toFixed(1)}%`;
  if (Math.abs(change) < 0.0005) {
    return (
      <p className="flex items-center gap-1 text-xs text-muted">
        <span className="font-semibold">No change</span> {compareLabel}
      </p>
    );
  }
  const up = change > 0;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  return (
    <p className="flex items-center gap-1 text-xs">
      <span className={`inline-flex items-center gap-0.5 font-semibold ${up ? "text-up" : "text-down"}`}>
        <Arrow size={14} strokeWidth={2.2} aria-hidden />
        <span className="sr-only">{up ? "up" : "down"}</span>
        {text}
      </span>
      <span className="text-muted">{compareLabel}</span>
    </p>
  );
}
