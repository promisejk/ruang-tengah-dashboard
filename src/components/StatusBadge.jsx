import { CircleCheck, CircleAlert, CircleX, CircleDot, Trophy, Minus, Reply, CalendarClock, ShieldAlert } from "lucide-react";

/*
  Small pill with an icon and a word. Color is never the only signal:
  the icon and the label carry the same meaning.
*/
const TONES = {
  good: "bg-up-soft text-up",
  warn: "bg-warn-soft text-warn",
  bad: "bg-down-soft text-down",
  accent: "bg-accent-soft text-accent",
  neutral: "bg-page text-body",
};
const PRESETS = {
  "on-track": { tone: "good", icon: CircleCheck, label: "On track" },
  "at-risk": { tone: "warn", icon: CircleAlert, label: "At risk" },
  behind: { tone: "bad", icon: CircleX, label: "Behind" },
  running: { tone: "accent", icon: CircleDot, label: "Running" },
  winner: { tone: "good", icon: Trophy, label: "Winner found" },
  inconclusive: { tone: "neutral", icon: Minus, label: "Inconclusive" },
  strong: { tone: "good", icon: CircleCheck, label: "Strong" },
  average: { tone: "warn", icon: Minus, label: "Average" },
  weak: { tone: "bad", icon: CircleX, label: "Weak" },
  // DM priorities
  "reply-today": { tone: "accent", icon: Reply, label: "Reply today" },
  "this-week": { tone: "warn", icon: CalendarClock, label: "This week" },
  "no-reply": { tone: "neutral", icon: Minus, label: "No reply needed" },
  scam: { tone: "bad", icon: ShieldAlert, label: "Scam, no reply" },
};

export default function StatusBadge({ status, label }) {
  const p = PRESETS[status];
  const Icon = p.icon;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[p.tone]}`}>
      <Icon size={13} strokeWidth={2.2} aria-hidden />
      {label ?? p.label}
    </span>
  );
}
