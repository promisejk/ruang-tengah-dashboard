/*
  One place for names, labels, colors and the sidebar menu.
  The hex values repeat the tokens in index.css. Charts draw with SVG,
  and SVG attributes can't reliably read CSS variables, so charts take
  colors from here. Keep both files in sync.
*/
import {
  LayoutDashboard,
  MonitorPlay,
  Camera,
  Scissors,
  FlaskConical,
  CalendarDays,
  TrendingUp,
  PackageOpen,
  MessageSquareText,
  FileBarChart,
} from "lucide-react";

export const PODCAST = "Ruang Tengah";
export const PODCAST_FULL = "Ruang Tengah Podcast";
export const APP_TITLE = "Ruang Tengah Command Center";
export const HONESTY_LABEL = "Fictional podcast · Simulated data";

export const COLORS = {
  accent: "#3f64a9",
  accentSoft: "#eaf0f9",
  accentHover: "#34558f",
  ink: "#1b1f24",
  body: "#5b6470",
  muted: "#8a929c",
  line: "#e7e9ec",
  page: "#f4f5f7",
  grey1: "#8e959d",
  grey2: "#adb3ba",
  grey3: "#c9cdd2",
  grey4: "#e1e4e7",
  heat: ["#eef3fa", "#d3dff1", "#a9bfe2", "#7f9ed0", "#5a7fbd", "#3f64a9"],
};

/*
  Sidebar menu. Each group has a small uppercase label.
  `phase` says when a page gets built; pages above Phase 1 show an
  empty state with `empty` as their copy.
*/
export const NAV = [
  {
    group: "Dashboard",
    items: [
      { path: "/", label: "Overview", icon: LayoutDashboard, phase: 1, subtitle: "Headline numbers for YouTube and Instagram, compared with the period before." },
    ],
  },
  {
    group: "Metrics",
    items: [
      { path: "/youtube", label: "YouTube", icon: MonitorPlay, phase: 1, subtitle: "Subscriber growth, this week's top videos and where views come from." },
      { path: "/instagram", label: "Instagram", icon: Camera, phase: 1, subtitle: "Follower growth, reach and engagement, and this week's best posts and stories." },
      {
        path: "/clips", label: "Clips", icon: Scissors, phase: 2,
        subtitle: "Every Short and Reel traced back to its full episode.",
        empty: { title: "No clip tracking yet", hint: "Arrives in Phase 2: clips per episode and how many viewers each clip sent to the full episode." },
      },
      {
        path: "/ab-testing", label: "A/B Testing", icon: FlaskConical, phase: 2,
        subtitle: "Thumbnail and title tests, and which variant won.",
        empty: { title: "No tests to show yet", hint: "Arrives in Phase 2: click-through rate per variant, the winner and the lift." },
      },
    ],
  },
  {
    group: "Content",
    items: [
      { path: "/calendar", label: "Calendar", icon: CalendarDays, phase: 1, subtitle: "What went out each hour this week, and which time slots perform best." },
      { path: "/trends", label: "Trends", icon: TrendingUp, phase: 1, subtitle: "The podcasts and clips trending in Indonesia this week." },
    ],
  },
  {
    group: "Tools",
    items: [
      {
        path: "/tools/content-package", label: "Content Package", icon: PackageOpen, phase: 3,
        subtitle: "Turn an episode transcript into titles, captions and clip ideas.",
        empty: { title: "Nothing generated yet", hint: "Arrives in Phase 3: paste a transcript, build a ready-made prompt, copy it into Claude." },
      },
      {
        path: "/tools/dm-summary", label: "DM Summary", icon: MessageSquareText, phase: 3,
        subtitle: "Sum up a batch of audience DMs and comments into themes.",
        empty: { title: "Nothing summarised yet", hint: "Arrives in Phase 3: paste messages, build a ready-made prompt, copy it into Claude." },
      },
    ],
  },
  {
    group: "Reports",
    items: [
      {
        path: "/report", label: "Monthly Report", icon: FileBarChart, phase: 4,
        subtitle: "Results against KPI targets and what to change next month.",
        empty: { title: "No report yet", hint: "Arrives in Phase 4: a monthly summary built from the same data as this dashboard." },
      },
    ],
  },
];

export const PAGES = NAV.flatMap((g) => g.items);
