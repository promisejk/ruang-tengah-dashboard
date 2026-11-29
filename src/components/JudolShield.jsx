import { ShieldCheck, UserX, Hourglass, Undo2, Ban, Check, EyeOff, TriangleAlert } from "lucide-react";
import SectionLabel from "./SectionLabel.jsx";
import StatCard from "./StatCard.jsx";
import Card from "./Card.jsx";
import FadeIn from "./FadeIn.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { Segmented } from "./Form.jsx";
import { MODES, confidenceLevel } from "../lib/comments.js";
import { int } from "../lib/format.js";

/*
  JUDOL SHIELD: catching online gambling (judi online) spam.
  The agent's flags are simulated. The mode and the Undo / Keep / Hide
  buttons only change this demo's state; nothing leaves the browser.
*/
export default function JudolShield({ mode, setMode, mod, overrides, inScope, setOverride, videoLabel, when }) {
  const hidden = inScope(mod.hidden);
  const held = inScope(mod.held);
  const visible = inScope(mod.visible);
  const banned = [...new Set(hidden.map((c) => c.author))];
  const caught = hidden.length + held.length + visible.length;
  // Comments you restored (Undo) or kept yourself, as opposed to public because the shield is off
  const byYou = visible.filter((c) => overrides[c.id] === "undo" || overrides[c.id] === "keep");

  return (
    <section aria-label="Judol Shield">
      <SectionLabel note="Online gambling spam. Simulated agent output.">Judol Shield</SectionLabel>

      <FadeIn>
        <Card title="Shield mode" insight={MODES[mode].hint} action={<Segmented label="Shield mode" options={Object.entries(MODES).map(([value, m]) => ({ value, label: m.label }))} value={mode} onChange={setMode} />}>
          <p className="text-xs text-muted">Changing the mode only changes this demo. It resets your Undo, Keep and Hide clicks.</p>
          {mode === "off" && caught > 0 && (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-down-soft px-3.5 py-2.5 text-sm font-medium text-down" role="status">
              <TriangleAlert size={16} aria-hidden /> Shield is off: {caught} judol comment{caught === 1 ? " is" : "s are"} public on your videos.
            </p>
          )}
        </Card>
      </FadeIn>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FadeIn i={1}><StatCard label="Spam caught this week" icon={ShieldCheck} value={caught} format={int} note="Flagged by the agent" /></FadeIn>
        <FadeIn i={2}><StatCard label="Accounts banned" icon={UserX} value={banned.length} format={int} note={`${hidden.length} comment${hidden.length === 1 ? "" : "s"} hidden`} /></FadeIn>
        <FadeIn i={3}><StatCard label="Held for review" icon={Hourglass} value={held.length} format={int} note="Waiting for you to decide" /></FadeIn>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <FadeIn i={4}>
          <Card title={`Auto-hidden (${hidden.length})`} insight="Hidden from viewers and the author banned. Undo puts the comment back and lifts the ban.">
            <SpamList
              list={hidden}
              empty={mode === "auto" ? "Nothing hidden on this video." : "Nothing is hidden in this mode."}
              videoLabel={videoLabel}
              when={when}
              actions={(c) => (
                <ActionButton icon={Undo2} onClick={() => setOverride(c.id, "undo")}>Undo</ActionButton>
              )}
            />
          </Card>
        </FadeIn>
        <FadeIn i={5}>
          <Card title={`Held for review (${held.length})`} insight="Not sure enough to act alone. Hide + ban if it's spam, Keep if it's a real viewer.">
            <SpamList
              list={held}
              empty="Nothing waiting for review."
              videoLabel={videoLabel}
              when={when}
              actions={(c) => (
                <>
                  <ActionButton icon={Ban} tone="danger" onClick={() => setOverride(c.id, "ban")}>Hide + ban</ActionButton>
                  <ActionButton icon={Check} onClick={() => setOverride(c.id, "keep")}>Keep</ActionButton>
                </>
              )}
            />
          </Card>
        </FadeIn>
        {byYou.length > 0 && (
          <FadeIn i={6} className="lg:col-span-2">
            <Card title={`Public by your choice (${byYou.length})`} insight="Flagged by the agent but kept or restored by you. You can still hide them.">
              <SpamList
                list={byYou}
                compact
                videoLabel={videoLabel}
                when={when}
                actions={(c) => <ActionButton icon={EyeOff} onClick={() => setOverride(c.id, "ban")}>Hide again</ActionButton>}
              />
            </Card>
          </FadeIn>
        )}
        <FadeIn i={7} className="lg:col-span-2"><HowItWorks /></FadeIn>
      </div>
    </section>
  );
}

function SpamList({ list, empty, actions, videoLabel, when, compact = false }) {
  if (!list.length) return <p className="rounded-2xl bg-page px-4 py-6 text-center text-sm text-muted">{empty}</p>;
  const sorted = [...list].sort((a, b) => b.agent.spam.confidence - a.agent.spam.confidence);
  return (
    <ul className={compact ? "grid gap-3 md:grid-cols-2" : "space-y-3"}>
      {sorted.map((c) => (
        <li key={c.id} className="rounded-2xl border border-line p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-ink">{c.author}</p>
            <StatusBadge status={`confidence-${confidenceLevel(c)}`} label={`${Math.round(c.agent.spam.confidence * 100)}% · ${confidenceLevel(c) === "high" ? "High" : "Medium"}`} />
          </div>
          <p className="mt-0.5 text-xs text-muted">{videoLabel(c.videoId)} · {when(c.at)}</p>
          <p className="mt-2 break-words text-sm leading-relaxed text-body">{c.text}</p>
          {!compact && (
            <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Signals">
              {c.agent.spam.signals.map((s) => (
                <li key={s} className="rounded-md bg-page px-2 py-0.5 text-[11px] font-medium text-body">{s}</li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex flex-wrap gap-2">{actions(c)}</div>
        </li>
      ))}
    </ul>
  );
}

function ActionButton({ icon: Icon, tone, children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
        tone === "danger" ? "bg-down text-white hover:opacity-90" : "border border-line text-body hover:text-ink"
      }`}
      {...props}
    >
      <Icon size={15} aria-hidden />
      {children}
    </button>
  );
}

function HowItWorks() {
  const steps = [
    ["Pull comments", "Every morning the agent reads new comments through the YouTube Data API (commentThreads.list)."],
    ["Flag judol spam", "Keyword rules catch the obvious patterns (fancy Unicode letters, gacor, maxwin, wd lancar, site names with numbers, copy-pasted text). Claude judges the unclear ones and gives a confidence score."],
    ["Act on it", 'High confidence: comments.setModerationStatus with "rejected" and banAuthor. Medium: "heldForReview", so a person decides.'],
    ["Needs access", "This only works with the channel owner's login (OAuth). Here, the agent's output is simulated and nothing is sent to YouTube."],
  ];
  return (
    <Card title="How this would work" insight="The real version of this agent, step by step.">
      <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {steps.map(([title, body], i) => (
          <li key={title} className="rounded-2xl bg-page p-4">
            <span className="mb-2 grid h-7 w-7 place-items-center rounded-lg bg-accent-soft text-xs font-bold text-accent">{i + 1}</span>
            <p className="text-sm font-bold text-ink">{title}</p>
            <p className="mt-1 text-sm leading-relaxed text-body">{body}</p>
          </li>
        ))}
      </ol>
    </Card>
  );
}
