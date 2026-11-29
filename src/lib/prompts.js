/*
  Prompt builders for the Tools pages ("Build Prompt" pattern, no API).
  The form collects the inputs, these functions turn them into one
  ready-made prompt, and the user pastes it into Claude or ChatGPT.

  Pure functions: same input, same prompt, nothing else touched. That
  makes them easy to test in Node (see scripts/test-prompts.mjs).

  The prompts are written in English (AI models follow English
  instructions most reliably) and ask for output in Bahasa Indonesia or
  English, depending on the toggle.
*/

export const CHANNEL_CONTEXT = [
  "Ruang Tengah Podcast is an Indonesian podcast about careers and life for Gen Z (roughly 18 to 28 years old).",
  "It publishes full episodes and Shorts on YouTube, and Reels and carousels on Instagram (@ruangtengah.pod).",
  "Episodes are long, honest conversations between a host and one guest. The audience comes for relatable stories and practical takeaways, not lectures.",
];

export const TONES = {
  santai: {
    label: "Santai",
    hint: "Like friends talking. Light slang is fine, never cringe.",
    rule: "Santai (casual): sounds like friends talking. Light slang is fine (gue/lu, nggak, banget) but never cringe, never forced, and no slang the audience would roll their eyes at.",
  },
  informative: {
    label: "Informative",
    hint: "Clear and direct. Every option promises a specific takeaway.",
    rule: "Informative: clear and direct. Every option promises one specific takeaway the viewer will get.",
  },
  bold: {
    label: "Bold / Curiosity",
    hint: "Strong hook and an open loop. Never misleading clickbait.",
    rule: "Bold / Curiosity: a strong hook and an open loop that makes people want the rest. Never misleading clickbait: the episode must actually deliver what the hook promises.",
  },
};

export const LANGUAGES = {
  id: {
    label: "Bahasa Indonesia",
    rule: "Write all of your output in Bahasa Indonesia, the way Indonesian Gen Z writes online. Common English words are fine where Indonesians naturally use them (burnout, career, overthinking). Section headings may stay in English.",
  },
  en: { label: "English", rule: "Write all of your output in English." },
};

const SHARED_RULES = [
  "Only use what is in the pasted text. Never invent quotes, facts, numbers, names or stories. If the text doesn't contain enough for a section, say so in one line instead of guessing.",
  "Use clear headings for each section and number every option (1, 2, 3).",
  "End each section with one line saying which option you would pick and why.",
  "No em dashes. No emoji unless the section asks for them.",
];

const bullets = (lines) => lines.map((l) => `- ${l}`).join("\n");

// ---------- Content Package ----------

export const CONTENT_OUTPUTS = {
  titles: { label: "Titles" },
  thumbnail: { label: "Thumbnail text" },
  clips: { label: "Teaser clips" },
  description: { label: "Description + tags" },
  caption: { label: "Instagram caption" },
};

function outputSpec(key, ep, hasTemplate) {
  switch (key) {
    case "titles":
      return [
        "YouTube titles",
        [
          "Give 3 title options.",
          "Each title is at most 70 characters in total.",
          ep
            ? "Put the hook first in the <title> part: the most interesting part of the conversation goes right after the episode number."
            : "Put the hook first: the most interesting part of the conversation goes at the start.",
          ep
            ? `Keep the channel format exactly: "Eps ${ep.number}: <title> ft. ${ep.guest}". The 70 characters include the "Eps ${ep.number}: " prefix and the " ft. ${ep.guest}" ending.`
            : "Show the character count after each title.",
        ],
      ];
    case "thumbnail":
      return [
        "Thumbnail text",
        [
          "Give 3 options, each at most 4 words.",
          "The text must add something the title doesn't say. Don't repeat the title's words.",
          "Say in one short line which title option each one pairs best with.",
        ],
      ];
    case "clips":
      return [
        "Teaser clips for Shorts and Reels",
        [
          "Give 3 clip ideas taken from moments in the transcript.",
          "For each: the timestamp range (15 to 45 seconds long), why it hooks in the first 3 seconds, and on-screen hook text (max 8 words).",
          "Only pick moments that work without the rest of the episode.",
          "If the transcript has no timestamps, quote the first and last line of the moment instead.",
        ],
      ];
    case "description":
      return [
        "YouTube description and tags",
        [
          hasTemplate
            ? "Fill in the description template below 3 times (3 options). Keep every fixed part of the template exactly as written; only fill or rewrite the parts meant to change."
            : "Write 3 description options.",
          "The first 2 lines of each must work as a hook on their own, because that is all viewers see above the fold.",
          "If the transcript has timestamps, add chapters (00:00 format) to each option.",
          "After the 3 options, give one list of 10 to 15 tags, mixing broad and specific search terms.",
        ],
      ];
    case "caption":
      return [
        "Instagram Reel captions",
        [
          "Give 3 caption options for a Reel cut from this episode.",
          "The hook goes in the first line.",
          "2 to 4 short lines in total.",
          "End with a call to action to watch the full episode via the link in bio.",
          "Add 3 to 5 hashtags on the last line. Emoji are allowed here, at most 2.",
        ],
      ];
    default:
      return null;
  }
}

/*
  input: {
    episode: { number, topic, guest, guestRole } | null,
    transcript: string,
    outputs: ["titles", "thumbnail", "clips", "description", "caption"],
    tone: "santai" | "informative" | "bold",
    language: "id" | "en",
    descriptionTemplate: string (optional),
  }
*/
export function buildContentPackagePrompt(input) {
  const { episode: ep, transcript, outputs, tone, language, descriptionTemplate = "" } = input;
  const template = descriptionTemplate.trim();
  const order = Object.keys(CONTENT_OUTPUTS).filter((k) => outputs.includes(k));

  const sections = order.map((key, i) => {
    const [heading, rules] = outputSpec(key, ep, Boolean(template));
    return `### ${i + 1}. ${heading}\n${bullets(rules)}`;
  });

  return [
    "You are a senior social media strategist for an Indonesian podcast. Turn the episode transcript below into a ready-to-use content package.",
    "",
    "## Channel context",
    bullets(CHANNEL_CONTEXT),
    "",
    "## This episode",
    ep
      ? bullets([`Episode number: ${ep.number}`, `Topic: ${ep.topic}`, `Guest: ${ep.guest}${ep.guestRole ? ` (${ep.guestRole})` : ""}`])
      : "- Not specified. Work it out from the transcript, and don't guess the episode number or the guest's name if they aren't in it.",
    "",
    "## Rules",
    bullets([LANGUAGES[language].rule, `Tone: ${TONES[tone].rule}`, ...SHARED_RULES]),
    "",
    "## What to produce",
    sections.join("\n\n"),
    ...(template && order.includes("description") ? ["", "## Description template", '"""', template, '"""'] : []),
    "",
    "## Transcript",
    '"""',
    transcript.trim(),
    '"""',
  ].join("\n");
}

// ---------- DM Summary ----------

export const DM_FOCUS = {
  collab: { label: "Collab requests", rule: "collaboration and sponsorship requests from brands or other creators" },
  questions: { label: "Questions", rule: "questions from listeners (about the podcast, careers or jobs)" },
  feedback: { label: "Feedback", rule: "feedback and topic requests" },
  complaints: { label: "Complaints", rule: "complaints (audio, video, schedule, guests)" },
};

/*
  input: {
    messages: string,
    focus: ["collab", "questions", "feedback", "complaints"],
    language: "id" | "en",
  }
*/
export function buildDmSummaryPrompt(input) {
  const { messages, focus, language } = input;
  const focusLines = Object.keys(DM_FOCUS).filter((k) => focus.includes(k)).map((k) => DM_FOCUS[k].rule);

  return [
    "You are the community manager of an Indonesian podcast. Sort the batch of Instagram DMs and comments below so the team knows what to answer first.",
    "",
    "## Channel context",
    bullets(CHANNEL_CONTEXT),
    "",
    "## Focus",
    focusLines.length
      ? `Pay most attention to: ${focusLines.join("; ")}. Put anything else under "Other" in the priority list.`
      : "No focus selected: treat every type of message equally.",
    "",
    "## Rules",
    bullets([
      LANGUAGES[language].rule,
      ...SHARED_RULES,
      "Flag every message that looks like spam or a scam (fake verification links, requests for passwords or payment, too-good-to-be-true offers). Never draft a reply to those, and say why they look suspicious.",
    ]),
    "",
    "## What to produce",
    [
      "### 1. Priority list",
      bullets([
        "A table with the columns: Sender, What they want, Priority, Reason.",
        'Priority is exactly one of: "Reply today", "This week", "No reply needed". Scams and spam get "No reply needed" and the word SCAM or SPAM in the Reason column.',
        "Reason is one short line.",
        "Order the table by priority, most urgent first.",
      ]),
      "",
      "### 2. Recurring themes",
      bullets([
        "List the themes that come up more than once, with how many messages mention each.",
        "For each theme, suggest one content idea (an episode topic, a Short or a carousel) that answers it.",
      ]),
      "",
      '### 3. Draft replies for every "Reply today" message',
      bullets([
        "Short (2 to 4 sentences), warm, in the podcast's voice.",
        "Never promise rates, fees, guest slots, dates or anything the team hasn't decided. Say the team will follow up instead.",
        "For job or career questions, don't give advice that sounds official; point to a relevant episode only if one is named in the messages.",
      ]),
    ].join("\n"),
    "",
    "## Messages",
    '"""',
    messages.trim(),
    '"""',
  ].join("\n");
}
