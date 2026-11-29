/*
  Checks the prompt builders: every rule the brief asks for ends up in
  the prompt, and nothing appears that wasn't asked for.
  Run: npm run prompts
*/
import { buildContentPackagePrompt, buildDmSummaryPrompt } from "../src/lib/prompts.js";
import { SAMPLE_TRANSCRIPT } from "../src/content/sampleTranscript.js";
import { SAMPLE_DMS } from "../src/content/sampleDms.js";

const ep = { number: 138, topic: "Burnout di umur 24", guest: "Arief Nugroho", guestRole: "civil servant" };
const all = ["titles", "thumbnail", "clips", "description", "caption"];
const full = buildContentPackagePrompt({ episode: ep, transcript: SAMPLE_TRANSCRIPT, outputs: all, tone: "santai", language: "id", descriptionTemplate: "" });
const some = buildContentPackagePrompt({ episode: null, transcript: "hello", outputs: ["caption"], tone: "bold", language: "en", descriptionTemplate: "Fixed line\n{hook}" });
const withTpl = buildContentPackagePrompt({ episode: ep, transcript: "x", outputs: ["description"], tone: "informative", language: "id", descriptionTemplate: "Fixed line\n{hook}" });
const dm = buildDmSummaryPrompt({ messages: SAMPLE_DMS, focus: ["collab", "questions"], language: "id" });

const tests = [
  ["Channel context in both prompts", [full, dm].every((p) => p.includes("Ruang Tengah Podcast") && p.includes("@ruangtengah.pod") && p.includes("Gen Z"))],
  ["Never-invent rule in both prompts", [full, dm].every((p) => p.includes("Never invent quotes, facts"))],
  ["Numbered options + pick line in both", [full, dm].every((p) => p.includes("number every option") && p.includes("which option you would pick and why"))],
  ["Episode format and 70 chars", full.includes('"Eps 138: <title> ft. Arief Nugroho"') && full.includes("at most 70 characters")],
  ["All 5 sections, numbered in order", ["1. YouTube titles", "2. Thumbnail text", "3. Teaser clips", "4. YouTube description", "5. Instagram Reel captions"].every((h) => full.includes(h))],
  ["Thumbnail max 4 words, clips 15 to 45s, 10 to 15 tags", full.includes("at most 4 words") && full.includes("15 to 45 seconds") && full.includes("10 to 15 tags")],
  ["Indonesian by default, English when toggled", full.includes("Bahasa Indonesia") && some.includes("Write all of your output in English.")],
  ["Only checked outputs appear", some.includes("1. Instagram Reel captions") && !some.includes("YouTube titles")],
  ["Template ignored when description is off", !some.includes("Description template")],
  ["Template included and fixed parts kept when description is on", withTpl.includes("## Description template") && withTpl.includes("Keep every fixed part")],
  ["No episode picked: don't guess", some.includes("don't guess the episode number")],
  ["Tone rules", full.includes("never cringe") && some.includes("Never misleading clickbait")],
  ["Transcript pasted verbatim", full.includes(SAMPLE_TRANSCRIPT.trim())],
  ["DM: three priority labels, scam flag, no promises", dm.includes('"Reply today", "This week", "No reply needed"') && dm.includes("spam or a scam") && dm.includes("Never promise rates")],
  ["DM: focus list follows checkboxes", dm.includes("collaboration and sponsorship") && !dm.includes("complaints (audio")],
  ["No em dashes in prompts", ![full, some, withTpl, dm].some((p) => p.includes(String.fromCharCode(0x2014)))],
];
let failed = 0;
for (const [name, ok] of tests) { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}`); }
console.log(`\n${tests.length - failed}/${tests.length} passed`);
process.exit(failed ? 1 : 0);
