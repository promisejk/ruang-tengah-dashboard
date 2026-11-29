import { Link } from "react-router";
import { ArrowUpRight, MonitorPlay, Camera } from "lucide-react";
import { PODCAST_FULL } from "../config.js";
import { meta } from "../lib/data.js";

/*
  Top card of each Overview column. "View Channel" opens this dashboard's
  own platform page. The podcast is fictional, so there is no real
  channel to link to.
*/
const PLATFORMS = {
  youtube: { label: "YouTube", icon: MonitorPlay, to: "/youtube", cta: "View Channel" },
  instagram: { label: "Instagram", icon: Camera, to: "/instagram", cta: "View Profile" },
};

export default function ProfileCard({ platform }) {
  const p = PLATFORMS[platform];
  return (
    <div className="flex items-center gap-4 rounded-card border border-line bg-card p-5 shadow-card">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold tracking-wide text-white" aria-hidden>
        RT
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-bold text-ink">{PODCAST_FULL}</p>
        <p className="flex items-center gap-2 text-sm text-body">
          <span className="truncate">{meta.handles[platform]}</span>
          <span className="inline-flex items-center gap-1 rounded-md bg-page px-1.5 py-0.5 text-[11px] font-medium text-body">
            <p.icon size={12} aria-hidden />
            {p.label}
          </span>
        </p>
      </div>
      <Link
        to={p.to}
        className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-accent transition-colors hover:bg-accent-soft"
      >
        {p.cta}
        <ArrowUpRight size={16} aria-hidden />
      </Link>
    </div>
  );
}
