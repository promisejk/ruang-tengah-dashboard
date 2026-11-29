/*
  Comments agent logic. The agent's per-comment fields are pre-written
  (src/content/comments.js); everything here is counted at runtime, so
  the stat cards, summary and moderation lists always agree.
*/
import { COMMENTS, THEMES } from "../content/comments.js";

export const isSpam = (c) => c.agent.category === "judol-spam";
export const HIGH_CONFIDENCE = 0.85;
export const confidenceLevel = (c) => (c.agent.spam.confidence >= HIGH_CONFIDENCE ? "high" : "medium");

export const forVideo = (videoId) => (videoId === "all" ? COMMENTS : COMMENTS.filter((c) => c.videoId === videoId));
export const videoIds = () => [...new Set(COMMENTS.map((c) => c.videoId))];

// ---------- Summary numbers (spam left out) ----------
const countBy = (list, fn) => list.reduce((m, x) => ((m[fn(x)] = (m[fn(x)] ?? 0) + 1), m), {});
const themeLabel = (key) => THEMES[key].label.toLowerCase();

/*
  Sentiment label compares positive with negative only. Questions and
  topic requests are neutral, and they shouldn't drag the label to "Mixed".
*/
export function sentiment(real) {
  const n = real.length || 1;
  const c = countBy(real, (x) => x.agent.sentiment);
  const pos = (c.positive ?? 0) / n;
  const neg = (c.negative ?? 0) / n;
  const label = pos === 0 && neg === 0 ? "Neutral" : pos >= 2 * neg ? "Mostly positive" : neg >= 2 * pos ? "Mostly negative" : "Mixed";
  return { positive: pos, neutral: (c.neutral ?? 0) / n, negative: neg, label };
}

export function themeRows(real) {
  return Object.entries(countBy(real, (c) => c.agent.theme))
    .map(([key, count]) => ({ key, count, ...THEMES[key] }))
    .sort((a, b) => b.count - a.count);
}

const cut = (s, n = 60) => (s.length > n ? `${s.slice(0, n).trimEnd()}...` : s);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/*
  Describes which theme leads in a group of comments, honestly:
  one comment -> "about X"; a clear leader -> "mostly about X (3 of 5)";
  a tie -> "split between X and Y (2 each)".
*/
function themePhrase(list) {
  const counts = Object.entries(countBy(list, (c) => c.agent.theme)).sort((a, b) => b[1] - a[1]);
  if (list.length === 1) return `about ${themeLabel(counts[0][0])}`;
  const max = counts[0][1];
  const leaders = counts.filter(([, n]) => n === max).map(([k]) => themeLabel(k));
  if (max === list.length) return `all about ${leaders[0]}`;
  if (leaders.length === 1) return `mostly about ${leaders[0]} (${max} of ${list.length})`;
  if (max === 1) return `each about something different`;
  return `split between ${leaders.slice(0, -1).join(", ")} and ${leaders.at(-1)} (${max} each)`;
}

// 3 or 4 sentences built from the counts. Sentences with nothing to say are skipped.
export function summary(real, openQuestions, scope) {
  if (!real.length) return ["No viewer comments on this video in the last 7 days."];
  const out = [];
  const s = sentiment(real);
  out.push(`${plural(real.length, "viewer comment")} on ${scope} in the last 7 days: ${Math.round(s.positive * 100)}% positive, ${Math.round(s.negative * 100)}% negative, the rest neutral.`);

  const praise = real.filter((c) => c.agent.category === "praise");
  if (praise.length) {
    const best = [...praise].sort((a, b) => b.likes - a.likes)[0];
    out.push(
      praise.length === 1
        ? `The one praise comment, "${cut(best.text)}", got ${best.likes} likes.`
        : `Praise was ${themePhrase(praise)}; the most-liked, "${cut(best.text)}", got ${best.likes} likes.`
    );
  }

  const questions = real.filter((c) => c.agent.category === "question");
  if (questions.length) {
    out.push(`${plural(questions.length, "question")} came in, ${themePhrase(questions)}; ${openQuestions} still ${openQuestions === 1 ? "needs" : "need"} a reply.`);
  }

  const requests = real.filter((c) => c.agent.category === "topic-request");
  const complaints = real.filter((c) => c.agent.category === "complaint");
  const parts = [];
  if (requests.length) parts.push(`${plural(requests.length, "topic request")} ${themePhrase(requests)}`);
  if (complaints.length) parts.push(`${plural(complaints.length, "complaint")} ${themePhrase(complaints)}`);
  if (parts.length) out.push(`For what's next: ${parts.join("; ")}.`);
  return out;
}

// ---------- Judol Shield ----------
export const MODES = {
  auto: { label: "Auto-hide + ban", hint: "High confidence: hidden and author banned. Medium: held for you to review." },
  hold: { label: "Hold for review", hint: "Every flagged comment waits for you. Nothing is hidden automatically." },
  off: { label: "Off", hint: "The agent still flags spam, but nothing is hidden or held. It stays public." },
};

/*
  Where each spam comment ends up, given the mode and the buttons the
  user pressed. overrides: { [commentId]: "undo" | "ban" | "keep" }
  Returns { hidden, held, visible, banned } (banned = list of handles).
*/
export function moderate(spam, mode, overrides = {}) {
  const out = { hidden: [], held: [], visible: [] };
  const banned = new Set();
  for (const c of spam) {
    const o = overrides[c.id];
    let place;
    if (o === "undo" || o === "keep") place = "visible";
    else if (o === "ban") place = "hidden";
    else if (mode === "off") place = "visible";
    else if (mode === "hold") place = "held";
    else place = confidenceLevel(c) === "high" ? "hidden" : "held";
    out[place].push(c);
    if (place === "hidden") banned.add(c.author);
  }
  // A banned account's other comments are hidden too, unless you undid that one
  for (const c of [...out.held, ...out.visible]) {
    if (banned.has(c.author) && !overrides[c.id]) {
      out.held = out.held.filter((x) => x !== c);
      out.visible = out.visible.filter((x) => x !== c);
      out.hidden.push(c);
    }
  }
  return { ...out, banned: [...banned] };
}

export { COMMENTS, THEMES };
