/*
  A/B test helpers. Like YouTube's Test & Compare, the winner is the
  variant with the most watch time share, not the most clicks.
*/
import { pct } from "./format.js";

export const STATUS = {
  running: { label: "Running" },
  winner: { label: "Winner found" },
  inconclusive: { label: "Inconclusive" },
};
export const TITLE_STYLE = { question: "Question", statement: "Statement", number: "Number", quote: "Quote" };
export const THUMB_STYLE = { "guest-closeup": "Guest close-up", "text-heavy": "Text-heavy", "no-text": "No text" };

const winnerOf = (t) => t.variants.find((v) => v.id === t.winner);
const finished = (tests) => tests.filter((t) => t.status !== "running");

const OTHER = { titleStyle: "thumbnailStyle", thumbnailStyle: "titleStyle" };
const styleCount = (t, trait) => new Set(t.variants.map((v) => v.traits[trait])).size;
// A clean test changes one thing. If both title and thumbnail changed, we
// can't tell which one won, so those tests are left out of the learnings.
export const mixedTests = (tests) => finished(tests).filter((t) => styleCount(t, "titleStyle") > 1 && styleCount(t, "thumbnailStyle") > 1);

/*
  For one trait (title style or thumbnail style): in finished clean tests
  of that trait, how often did each style win? Inconclusive tests count
  as played but not won.
*/
function traitRecord(tests, trait) {
  const record = {};
  for (const t of finished(tests)) {
    const styles = new Set(t.variants.map((v) => v.traits[trait]));
    if (styles.size < 2 || styleCount(t, OTHER[trait]) > 1) continue;
    for (const s of styles) {
      record[s] ??= { played: 0, won: 0 };
      record[s].played++;
      if (t.status === "winner" && winnerOf(t).traits[trait] === s) record[s].won++;
    }
  }
  return Object.entries(record).map(([style, r]) => ({ style, ...r })).sort((a, b) => b.won - a.won || a.played - b.played);
}

export function learnings(tests) {
  const done = finished(tests);
  const out = [];

  const titles = traitRecord(tests, "titleStyle");
  if (titles.length && titles[0].won > 0) {
    const t = titles[0];
    out.push({
      headline: `${TITLE_STYLE[t.style]}-style titles won ${t.won} of ${t.played} title tests`,
      body: `Finished tests where only the title changed. ${titles.slice(1).filter((x) => x.played).map((x) => `${TITLE_STYLE[x.style]}: ${x.won} of ${x.played}`).join(", ")}.`,
    });
  }

  const thumbs = traitRecord(tests, "thumbnailStyle");
  if (thumbs.length && thumbs[0].won > 0) {
    const t = thumbs[0];
    out.push({
      headline: `${THUMB_STYLE[t.style]} thumbnails won ${t.won} of ${t.played} thumbnail tests`,
      body: `Finished tests where only the thumbnail changed. ${thumbs.slice(1).filter((x) => x.played).map((x) => `${THUMB_STYLE[x.style]}: ${x.won} of ${x.played}`).join(", ")}.`,
    });
  }

  // Did the most-clicked variant also win on watch time?
  const decided = done.filter((t) => t.status === "winner");
  const sameAsCtr = decided.filter((t) => [...t.variants].sort((a, b) => b.ctr - a.ctr)[0].id === t.winner).length;
  out.push({
    headline: `The highest CTR also won on watch time in ${sameAsCtr} of ${decided.length} decided tests`,
    body:
      sameAsCtr === decided.length
        ? "In these tests, more clicks also meant more watch time. Keep judging by watch time share anyway: a clickbait title can win the click and lose the viewer."
        : `In ${decided.length - sameAsCtr} test${decided.length - sameAsCtr === 1 ? "" : "s"} the most-clicked variant lost on watch time, which is why YouTube picks winners by watch time share.`,
  });

  const mixed = mixedTests(tests);
  if (mixed.length) {
    out.push({
      headline: `${mixed.length} test${mixed.length === 1 ? "" : "s"} changed title and thumbnail at once`,
      body: "When both change, nobody can tell which one made the difference, so these are left out of the counts above. Test one thing at a time.",
    });
  }

  const inconclusive = done.filter((t) => t.status === "inconclusive").length;
  if (inconclusive) {
    out.push({
      headline: `${inconclusive} of ${done.length} finished tests had no clear winner`,
      body: `No variant led by 3 or more points of watch time share. When variants are this close, keep the one that fits the channel's look.`,
    });
  }
  return out;
}

export const lift = (t) => {
  if (t.status !== "winner") return null;
  const w = winnerOf(t);
  const others = t.variants.filter((v) => v.id !== t.winner);
  const avgOther = others.reduce((s, v) => s + v.watchTimeShare, 0) / others.length;
  return { winner: w, pts: w.watchTimeShare - avgOther, label: `${pct(w.watchTimeShare, 0)} of watch time` };
};
