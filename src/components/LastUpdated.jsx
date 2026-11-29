import { useState } from "react";
import { RotateCw } from "lucide-react";
import { fmtDate, TODAY } from "../lib/dates.js";

// "Last updated: 30 Nov 2026 · Refresh". The data is a static file, so
// Refresh can only confirm it's current; it says so instead of pretending.
export default function LastUpdated() {
  const [checked, setChecked] = useState(false);
  return (
    <p className="flex items-center gap-2 text-sm text-muted" aria-live="polite">
      <span>Last updated: {fmtDate(TODAY, true)}</span>
      <span aria-hidden>·</span>
      <button
        type="button"
        onClick={() => setChecked(true)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-semibold text-accent hover:bg-accent-soft"
      >
        <RotateCw size={14} aria-hidden />
        {checked ? "Up to date" : "Refresh"}
      </button>
    </p>
  );
}
