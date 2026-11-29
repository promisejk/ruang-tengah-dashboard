import { Target } from "lucide-react";
import StatusBadge from "./StatusBadge.jsx";
import SectionLabel from "./SectionLabel.jsx";
import FadeIn from "./FadeIn.jsx";
import { channelDaily, igDaily, igPosts, kpiTargets } from "../lib/data.js";
import { kpiMonth, hitRecord, monthOf } from "../lib/kpi.js";
import { monthLabel, TODAY } from "../lib/dates.js";
import { int, pct, compact } from "../lib/format.js";

/*
  KPI row at the top of Overview. Targets are monthly, so the row shows
  the month the selected date range ends in. Every filter option ends on
  30 Nov, so today that is always November.
*/
const DATA = { channelDaily, igDaily, igPosts, kpiTargets };
const RECORD = hitRecord(DATA, TODAY);

export default function KpiTargets({ rangeEnd }) {
  const ym = monthOf(rangeEnd);
  const kpis = kpiMonth(ym, rangeEnd, DATA);
  if (!kpis) return null;
  const complete = kpis[0].monthComplete;
  return (
    <section aria-label="KPI targets" className="mb-8">
      <SectionLabel note={`${monthLabel(ym)}${complete ? "" : ", month to date"}. Targets are monthly, so this follows the month your date range ends in.`}>
        KPI targets
      </SectionLabel>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k, i) => (
          <FadeIn key={k.key} i={i}>
            <KpiCard k={k} record={RECORD[k.key]} />
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

function KpiCard({ k, record }) {
  const rate = k.kind === "rate";
  const fmt = rate ? (x) => pct(x, 2) : k.kind === "total" ? compact : int;
  const gap = rate ? `${k.actual >= k.target ? "+" : "−"}${Math.abs((k.actual - k.target) * 100).toFixed(2)} pts` : `${k.actual >= k.target ? "+" : "−"}${fmt(Math.abs(k.actual - k.target))}`;
  const fill = Math.min(1, k.progress);
  const bar = k.status === "on-track" ? "bg-up" : k.status === "at-risk" ? "bg-warn" : "bg-down";
  return (
    <div className="flex h-full flex-col rounded-card border border-line bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-1.5 text-[13px] font-medium text-muted">
          <Target size={14} aria-hidden />
          {k.label}
        </p>
        <StatusBadge status={k.status} />
      </div>
      <p className="mt-2 text-[1.6rem] font-bold leading-none tracking-tight text-ink tabular-nums">{fmt(k.actual)}</p>
      <p className="mt-1.5 text-xs text-body">
        Target <span className="font-semibold text-ink">{fmt(k.target)}</span>
        <span className={`ml-2 font-semibold ${k.actual >= k.target ? "text-up" : "text-down"}`}>{gap}</span>
      </p>
      <div
        className="relative mt-4 h-2 rounded-full bg-page"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(k.progress * 100)}
        aria-label={`${k.label}: ${Math.round(k.progress * 100)}% of target`}
      >
        <div className={`h-2 rounded-full ${bar} transition-[width] duration-700`} style={{ width: `${fill * 100}%` }} />
      </div>
      <p className="mt-2 flex justify-between text-[11px] text-muted">
        <span>{Math.round(k.progress * 100)}% of target</span>
        <span>Hit {record.hit} of {record.of} months</span>
      </p>
    </div>
  );
}
