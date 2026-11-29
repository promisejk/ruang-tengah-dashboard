import { useEffect, useRef, useState } from "react";
import { MessagesSquare, HelpCircle, Smile, ShieldCheck, Copy, Check, RotateCcw, ThumbsUp, Bot } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import SectionLabel from "../components/SectionLabel.jsx";
import StatCard from "../components/StatCard.jsx";
import Card from "../components/Card.jsx";
import FadeIn from "../components/FadeIn.jsx";
import JudolShield from "../components/JudolShield.jsx";
import { Field, Select } from "../components/Form.jsx";
import { videoById } from "../lib/data.js";
import { COMMENTS, isSpam, forVideo, videoIds, sentiment, themeRows, summary, moderate } from "../lib/comments.js";
import { copyText } from "../lib/clipboard.js";
import { parseWIB, fmtDate, DAY_NAMES } from "../lib/dates.js";
import { int } from "../lib/format.js";

/*
  Comments: what a comment-reading AI agent would hand the social team
  each morning. The agent's work (categories, replies, spam flags) is
  simulated; the page counts and filters it live.

  State that lives here so every section agrees:
  - videoId: the video selector
  - drafts / done: edited replies and answered questions
  - mode / overrides: the Judol Shield setting and Undo / Keep / Hide clicks
*/
export const videoLabel = (id) => {
  const v = videoById.get(id);
  return v.type === "episode" ? `Eps ${v.episodeNumber}: ${v.topic}` : `Short: ${v.title.split(" | ")[0]}`;
};
export const when = (iso) => {
  const t = parseWIB(iso);
  return `${DAY_NAMES[t.dow].slice(0, 3)} ${fmtDate(t.date)}, ${iso.slice(11, 16)}`;
};
// Newest videos first in the selector
const VIDEO_IDS = videoIds().sort((a, b) => videoById.get(b).publishedAt.localeCompare(videoById.get(a).publishedAt));

export default function Comments({ page }) {
  const [videoId, setVideoId] = useState("all");
  const [drafts, setDrafts] = useState({});
  const [done, setDone] = useState([]);
  const [mode, setMode] = useState("auto");
  const [overrides, setOverrides] = useState({});

  const scoped = forVideo(videoId);
  const real = scoped.filter((c) => !isSpam(c));
  const spam = scoped.filter(isSpam);
  const questions = real.filter((c) => c.agent.category === "question");
  const open = questions.filter((c) => !done.includes(c.id));
  const s = sentiment(real);
  // Moderation runs over all spam, then is filtered to the selected video
  const mod = moderate(COMMENTS.filter(isSpam), mode, overrides);
  const inScope = (list) => list.filter((c) => videoId === "all" || c.videoId === videoId);
  const hiddenHere = inScope(mod.hidden).length;
  const heldHere = inScope(mod.held).length;

  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={<AgentLine />}>
        <div className="w-full sm:w-80">
          <Field label="Video" htmlFor="comments-video">
            <Select id="comments-video" onPage value={videoId} onChange={(e) => setVideoId(e.target.value)}>
              <option value="all">All videos ({VIDEO_IDS.length})</option>
              {VIDEO_IDS.map((id) => (
                <option key={id} value={id}>{videoLabel(id)}</option>
              ))}
            </Select>
          </Field>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeIn i={0}><StatCard label="Comments" icon={MessagesSquare} value={real.length} format={int} note={`Last 7 days, ${spam.length} spam not counted`} /></FadeIn>
        <FadeIn i={1}><StatCard label="Questions to answer" icon={HelpCircle} value={open.length} format={int} note={`${questions.length - open.length} of ${questions.length} marked done`} /></FadeIn>
        <FadeIn i={2}>
          <div className="h-full rounded-card border border-line bg-card p-5 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[13px] font-medium text-muted">Overall sentiment</p>
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-page text-body"><Smile size={16} aria-hidden /></span>
            </div>
            <p className="mt-2 text-[1.35rem] font-bold leading-tight tracking-tight text-ink">{real.length ? s.label : "No comments"}</p>
            <p className="mt-3 text-xs text-muted">{Math.round(s.positive * 100)}% positive · {Math.round(s.negative * 100)}% negative</p>
          </div>
        </FadeIn>
        <FadeIn i={3}>
          <StatCard
            variant="secondary"
            label="Judol spam caught"
            icon={ShieldCheck}
            value={spam.length}
            format={int}
            note={mode === "off" ? "Shield is off: all of it is public" : `${hiddenHere} hidden, ${heldHere} held for review`}
          />
        </FadeIn>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        <FadeIn i={4} className="lg:col-span-2">
          <Card title="Comment summary" insight="Written from the counts on this page, so it changes with the video you pick.">
            <div className="space-y-2 text-[15px] leading-relaxed text-ink">
              {summary(real, open.length, videoId === "all" ? "all videos" : "this video").map((line) => <p key={line}>{line}</p>)}
            </div>
          </Card>
        </FadeIn>
        <FadeIn i={5} className="lg:row-span-2"><Themes real={real} /></FadeIn>
        <FadeIn i={6} className="lg:col-span-2">
          <Questions
            questions={questions}
            showVideo={videoId === "all"}
            drafts={drafts}
            setDraft={(id, text) => setDrafts((d) => ({ ...d, [id]: text }))}
            done={done}
            toggleDone={(id) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]))}
          />
        </FadeIn>
      </div>

      <div className="mt-8">
        <JudolShield
          mode={mode}
          setMode={(m) => {
            setMode(m);
            setOverrides({}); // a new mode starts from the agent's own decisions
          }}
          mod={mod}
          overrides={overrides}
          inScope={inScope}
          setOverride={(id, action) => setOverrides((o) => ({ ...o, [id]: action }))}
          videoLabel={videoLabel}
          when={when}
        />
      </div>
    </>
  );
}

function AgentLine() {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5"><Bot size={15} className="text-accent" aria-hidden /> Agent last ran 30 Nov 2026, 08:00 WIB</span>
      <span className="rounded-full bg-page px-2.5 py-0.5 text-xs font-semibold text-body ring-1 ring-line">Simulated agent output</span>
    </span>
  );
}

function Questions({ questions, showVideo, drafts, setDraft, done, toggleDone }) {
  const sorted = [...questions].sort((a, b) => Number(done.includes(a.id)) - Number(done.includes(b.id)) || b.likes - a.likes);
  const openCount = questions.filter((c) => !done.includes(c.id)).length;
  return (
    <Card
      title={openCount ? `${openCount} question${openCount === 1 ? "" : "s"} waiting for a reply` : questions.length ? "All questions answered" : "No questions on this video"}
      insight="The agent drafted a reply to each. Edit it, copy it, paste it under the comment on YouTube, then mark it done."
    >
      <ul className="space-y-4">
        {sorted.map((c) => (
          <QuestionItem key={c.id} c={c} showVideo={showVideo} draft={drafts[c.id] ?? c.agent.draftReply} setDraft={(t) => setDraft(c.id, t)} isDone={done.includes(c.id)} toggleDone={() => toggleDone(c.id)} />
        ))}
      </ul>
    </Card>
  );
}

function QuestionItem({ c, showVideo, draft, setDraft, isDone, toggleDone }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    if (!(await copyText(draft))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };
  const edited = draft !== c.agent.draftReply;

  if (isDone) {
    return (
      <li className="flex items-center gap-3 rounded-2xl border border-line bg-page/60 px-4 py-3">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-up text-white"><Check size={14} aria-hidden /></span>
        <p className="min-w-0 flex-1 truncate text-sm text-muted"><span className="font-semibold">{c.author}</span> · {c.text}</p>
        <button type="button" onClick={toggleDone} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-accent hover:bg-accent-soft">
          <RotateCcw size={13} aria-hidden /> Reopen
        </button>
      </li>
    );
  }
  const id = `reply-${c.id}`;
  return (
    <li className="rounded-2xl border border-line p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-sm font-semibold text-ink">{c.author}</p>
        <p className="flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1"><ThumbsUp size={12} aria-hidden /> {c.likes}</span>
          <span>{when(c.at)}</span>
        </p>
      </div>
      {showVideo && <p className="mt-0.5 text-xs text-muted">on {videoLabel(c.videoId)}</p>}
      <p className="mt-2 text-[15px] leading-relaxed text-ink">{c.text}</p>
      <div className="mt-3">
        <label htmlFor={id} className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          <Bot size={12} aria-hidden /> Draft reply{edited && <span className="normal-case tracking-normal text-accent">· edited</span>}
        </label>
        <textarea
          id={id}
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="w-full resize-y rounded-field border border-transparent bg-field px-4 py-3 text-sm leading-relaxed text-ink focus:border-accent focus:bg-card focus:outline-none"
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copy}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white transition-colors ${copied ? "bg-up" : "bg-accent hover:bg-accent-hover"}`}
        >
          {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
          {copied ? "Copied" : "Copy reply"}
        </button>
        <button type="button" onClick={toggleDone} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line px-4 text-sm font-semibold text-body transition-colors hover:text-ink">
          <Check size={15} aria-hidden /> Mark done
        </button>
        <span className="sr-only" aria-live="polite">{copied ? "Reply copied" : ""}</span>
      </div>
    </li>
  );
}

function Themes({ real }) {
  const rows = themeRows(real);
  const max = rows[0]?.count ?? 1;
  return (
    <Card title="Themes" insight="What comments keep coming back to, with one content idea each." className="h-full">
      {rows.length ? (
        <ul className="space-y-4">
          {rows.map((t, i) => (
            <li key={t.key}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold text-ink">{t.label}</span>
                <span className="tabular-nums text-muted">{t.count}</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-page">
                <div className={`h-1.5 rounded-full ${i === 0 ? "bg-accent" : "bg-grey-2"}`} style={{ width: `${(t.count / max) * 100}%` }} />
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-body"><span className="font-semibold text-ink">Idea: </span>{t.idea}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">No themes yet.</p>
      )}
    </Card>
  );
}
