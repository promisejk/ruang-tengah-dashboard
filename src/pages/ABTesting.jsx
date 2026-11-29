import { FlaskConical, Trophy, CircleDot, Minus, UserRound, Type, ImageOff } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import SectionLabel from "../components/SectionLabel.jsx";
import StatCard from "../components/StatCard.jsx";
import FadeIn from "../components/FadeIn.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import InsightsCard from "../components/InsightsCard.jsx";
import { abTests, videoById } from "../lib/data.js";
import { learnings, lift, TITLE_STYLE, THUMB_STYLE } from "../lib/abtests.js";
import { fmtDate, TODAY } from "../lib/dates.js";
import { int, pct } from "../lib/format.js";

/*
  A/B Testing, modelled on YouTube's Test & Compare: up to 3 variants,
  each shown to an equal share of viewers, winner = most watch time.
  Running tests first, then newest.
*/
const ORDER = { running: 0, winner: 1, inconclusive: 1 };
const TESTS = [...abTests].sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.startDate.localeCompare(a.startDate));
const LEARNINGS = learnings(abTests);
const count = (s) => abTests.filter((t) => t.status === s).length;

export default function ABTesting({ page }) {
  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeIn i={0}><StatCard label="Tests since June" icon={FlaskConical} value={abTests.length} format={int} note="On full episodes" /></FadeIn>
        <FadeIn i={1}><StatCard label="Winner found" icon={Trophy} value={count("winner")} format={int} note="Lead of 3+ pts in watch time share" /></FadeIn>
        <FadeIn i={2}><StatCard label="Inconclusive" icon={Minus} value={count("inconclusive")} format={int} note="Variants too close to call" /></FadeIn>
        <FadeIn i={3}><StatCard variant="secondary" label="Running now" icon={CircleDot} value={count("running")} format={int} note="Tests run for up to 14 days" /></FadeIn>
      </div>

      <SectionLabel>Tests</SectionLabel>
      <div className="grid gap-6">
        {TESTS.map((t, i) => (
          <FadeIn key={t.id} i={4 + i}><TestCard test={t} /></FadeIn>
        ))}
      </div>

      <div className="mt-8">
        <FadeIn i={12}>
          <InsightsCard title="Learnings across tests" insight="Counted from the finished tests above. Running tests are left out until they end." items={LEARNINGS} />
        </FadeIn>
      </div>
    </>
  );
}

function TestCard({ test }) {
  const ep = videoById.get(test.videoId);
  const running = test.status === "running";
  const leader = [...test.variants].sort((a, b) => b.watchTimeShare - a.watchTimeShare)[0];
  const l = lift(test);
  const daysIn = Math.round((Date.parse(TODAY) - Date.parse(test.startDate)) / 86400000) + 1;
  return (
    <section className="rounded-card border border-line bg-card p-6 shadow-card">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 grow basis-64">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">Testing the {test.element}</p>
          <h2 className="mt-1 text-[17px] font-bold leading-snug tracking-tight text-ink">Eps {ep.episodeNumber}: {ep.topic}</h2>
          <p className="mt-1 text-sm text-body">
            {running
              ? `Started ${fmtDate(test.startDate)}, day ${daysIn} of 14 (ends ${fmtDate(test.endDate)}). Variant ${leader.id} leads so far.`
              : test.status === "winner"
                ? `${fmtDate(test.startDate)} to ${fmtDate(test.endDate)}. Variant ${l.winner.id} won with ${pct(l.winner.watchTimeShare, 1)} of watch time, ${(l.pts * 100).toFixed(1)} pts above the rest on average.`
                : `${fmtDate(test.startDate)} to ${fmtDate(test.endDate)}. No variant led by 3 or more points.`}
          </p>
        </div>
        <StatusBadge status={test.status} />
      </div>
      <div className={`grid gap-4 ${test.variants.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {test.variants.map((v) => (
          <Variant key={v.id} v={v} test={test} isWinner={test.winner === v.id} isLeader={running && leader.id === v.id} />
        ))}
      </div>
    </section>
  );
}

// Light thumbnail colors get dark text, dark ones get white
const isLight = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
};
const THUMB_ICON = { "guest-closeup": UserRound, "text-heavy": Type, "no-text": ImageOff };

function Variant({ v, test, isWinner, isLeader }) {
  const Icon = THUMB_ICON[v.traits.thumbnailStyle];
  const light = isLight(v.thumbnailColor);
  const showTitle = test.element !== "thumbnail";
  const showThumb = test.element !== "title";
  return (
    <div className={`relative flex flex-col rounded-2xl border p-4 ${isWinner ? "border-accent ring-2 ring-accent" : "border-line"}`}>
      {isWinner && (
        <span className="absolute -top-3 left-4 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-white">
          <Trophy size={12} aria-hidden /> Winner
        </span>
      )}
      <div
        className="relative grid aspect-video place-items-center overflow-hidden rounded-xl"
        style={{ background: v.thumbnailColor }}
        role="img"
        aria-label={`Thumbnail placeholder: ${THUMB_STYLE[v.traits.thumbnailStyle]}${v.thumbnailText ? `, text "${v.thumbnailText}"` : ""}`}
      >
        <Icon size={v.traits.thumbnailStyle === "guest-closeup" ? 56 : 28} strokeWidth={1.4} className={light ? "text-ink/25" : "text-white/30"} aria-hidden />
        {v.thumbnailText && (
          <span className={`absolute bottom-2.5 left-3 right-3 text-lg font-extrabold uppercase leading-tight tracking-tight ${light ? "text-ink" : "text-white"}`}>
            {v.thumbnailText}
          </span>
        )}
        <span className={`absolute left-2.5 top-2.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold ${light ? "bg-white/70 text-ink" : "bg-black/30 text-white"}`}>{v.id}</span>
      </div>
      <p className={`mt-3 line-clamp-2 text-sm font-semibold leading-snug ${showTitle ? "text-ink" : "text-muted"}`}>{v.title}</p>
      <p className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
        <Tag on={showTitle}>{TITLE_STYLE[v.traits.titleStyle]} title</Tag>
        <Tag on={showThumb}>{THUMB_STYLE[v.traits.thumbnailStyle]}</Tag>
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        <dt className="text-muted">Impressions</dt>
        <dd className="text-right font-semibold tabular-nums text-ink">{int(v.impressions)}</dd>
        <dt className="text-muted">CTR</dt>
        <dd className="text-right font-semibold tabular-nums text-ink">{pct(v.ctr, 1)}</dd>
      </dl>
      <div className="mt-3">
        <div className="mb-1 flex justify-between text-xs">
          <span className="text-muted">Watch time share{isLeader ? " · leading" : ""}</span>
          <span className="font-bold tabular-nums text-ink">{pct(v.watchTimeShare, 1)}</span>
        </div>
        <div className="h-2 rounded-full bg-page">
          <div className={`h-2 rounded-full ${isWinner || isLeader ? "bg-accent" : "bg-grey-2"}`} style={{ width: `${v.watchTimeShare * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

// Tags for the parts that differ in this test are dark; the fixed part is greyed out
function Tag({ on, children }) {
  return <span className={`rounded-md px-1.5 py-0.5 font-medium ${on ? "bg-accent-soft text-accent" : "bg-page text-muted"}`}>{children}</span>;
}
