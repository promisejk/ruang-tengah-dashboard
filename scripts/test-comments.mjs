/*
  Checks the simulated comments: the agent's pre-written fields must
  match the comment text, and the moderation logic must do what the
  page says. Run: npm run comments
*/
import { readFileSync } from "node:fs";
import { COMMENTS, THEMES, AGENT_RUN } from "../src/content/comments.js";
import { isSpam, confidenceLevel, moderate, summary, forVideo } from "../src/lib/comments.js";

const videos = JSON.parse(readFileSync(new URL("../src/data/youtube_videos.json", import.meta.url), "utf8"));
const byId = new Map(videos.map((v) => [v.id, v]));
const spam = COMMENTS.filter(isSpam);
const real = COMMENTS.filter((c) => !isSpam(c));
const run = Date.parse(AGENT_RUN);

// What a keyword rule would see: fancy letters turned into plain ones, spaced letters joined
const plain = (t) => t.normalize("NFKC").replace(/\b(\w) (?=\w\b)/g, "$1");
const FANCY = /[\u{1D400}-\u{1D7FF}\u{1D00}-\u{1D7F}\u{0250}-\u{02AF}]/u;
const GAMBLING = /gacor|maxwin|\bwd\b|slot|depo\b/i;
const SITE = /[^\s\d]{4,}\s?\d{2,}/u;
const has = (c, s) => c.agent.spam?.signals.includes(s);

const tests = [
  ["About 60 comments, 15 of them spam", COMMENTS.length >= 55 && COMMENTS.length <= 65 && spam.length === 15],
  ["3 or 4 spam comments are medium confidence", [3, 4].includes(spam.filter((c) => confidenceLevel(c) === "medium").length)],
  ["Exactly one real fan among the flagged, at medium confidence", spam.filter((c) => c.demoNote === "real fan").length === 1 && confidenceLevel(spam.find((c) => c.demoNote)) === "medium"],
  ["Unique comment ids", new Set(COMMENTS.map((c) => c.id)).size === COMMENTS.length],
  ["Every comment is on a known video, after it was published", COMMENTS.every((c) => byId.has(c.videoId) && Date.parse(c.at) > Date.parse(byId.get(c.videoId).publishedAt))],
  ["Every comment is in the 7 days before the agent ran", COMMENTS.every((c) => Date.parse(c.at) < run && Date.parse(c.at) >= run - 7 * 86400000)],
  ["Questions have a draft reply, nothing else does", COMMENTS.every((c) => (c.agent.category === "question") === Boolean(c.agent.draftReply))],
  ["Real comments have a known theme, spam has none", real.every((c) => THEMES[c.agent.theme]) && spam.every((c) => !c.agent.theme)],
  ["'Unicode letters' signal matches the text", spam.every((c) => has(c, "Unicode letters") === FANCY.test(c.text)) && real.every((c) => !FANCY.test(c.text))],
  ["'Gambling keyword' signal matches the text", spam.every((c) => has(c, "Gambling keyword") === GAMBLING.test(plain(c.text))) && real.every((c) => !GAMBLING.test(plain(c.text)))],
  ["'Site name with numbers' signal matches the text", spam.every((c) => has(c, "Site name with numbers") === SITE.test(plain(c.text)))],
  ["'Repeated text across accounts' only when another account posted it", spam.every((c) => has(c, "Repeated text across accounts") === spam.some((o) => o.text === c.text && o.author !== c.author))],
  ["'Same text posted twice' only when the same account did", spam.every((c) => has(c, "Same text posted twice") === spam.some((o) => o.id !== c.id && o.text === c.text && o.author === c.author))],
  ["No em dashes in comments or replies", COMMENTS.every((c) => !(c.text + (c.agent.draftReply ?? "")).includes(String.fromCharCode(0x2014)))],
];

// Moderation behaviour
const auto = moderate(spam, "auto");
tests.push(
  ["Default mode: high confidence hidden, medium held", auto.hidden.every((c) => confidenceLevel(c) === "high") && auto.held.length === spam.filter((c) => confidenceLevel(c) === "medium").length],
  ["Default mode: the real fan is held, not hidden", auto.held.some((c) => c.demoNote === "real fan")],
  ["Hold mode hides nothing", moderate(spam, "hold").hidden.length === 0],
  ["Off mode leaves everything visible", moderate(spam, "off").visible.length === spam.length],
  ["Undo restores a hidden comment and unbans its author", (() => { const c = auto.hidden.find((x) => x.author === "@ayu_sari8821"); const m = moderate(spam, "auto", { [c.id]: "undo" }); return m.visible.includes(c) && !m.banned.includes(c.author); })()],
  ["Hide + ban moves a held comment to hidden", (() => { const c = auto.held[0]; return moderate(spam, "auto", { [c.id]: "ban" }).hidden.includes(c); })()],
  ["Summary sentences for every video", ["all", ...new Set(COMMENTS.map((c) => c.videoId))].every((v) => { const r = forVideo(v).filter((c) => !isSpam(c)); return summary(r, 0, "x").length >= 1; })],
);

let failed = 0;
for (const [name, ok] of tests) { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}`); }
console.log(`\n${tests.length - failed}/${tests.length} passed`);
process.exit(failed ? 1 : 0);
