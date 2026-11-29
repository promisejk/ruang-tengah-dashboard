import { useEffect, useRef, useState } from "react";
import { Copy, Check, ArrowUpRight, Sparkles } from "lucide-react";
import Card from "./Card.jsx";
import EmptyState from "./EmptyState.jsx";
import { int } from "../lib/format.js";

/*
  Right-hand card of every tool. Empty until a prompt is built, then
  shows the prompt, its length, a Copy button and a link to Claude.
*/
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers or pages where the Clipboard API is blocked
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export default function PromptPanel({ prompt, emptyHint }) {
  const [state, setState] = useState("idle"); // idle | copied | failed
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setState("idle"), [prompt]);

  const copy = async () => {
    const ok = await copyText(prompt);
    setState(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  };

  if (!prompt) {
    return (
      <Card className="h-full">
        <EmptyState icon={Sparkles} title="Nothing generated yet" hint={emptyHint} />
      </Card>
    );
  }

  return (
    <Card
      className="flex h-full flex-col"
      title="Your prompt is ready"
      insight="Copy it, open Claude or ChatGPT, paste and send."
    >
      <pre
        tabIndex={0}
        aria-label="Generated prompt"
        className="max-h-[520px] min-h-64 flex-1 overflow-auto whitespace-pre-wrap break-words rounded-2xl bg-page p-4 font-mono text-[12.5px] leading-relaxed text-ink"
      >
        {prompt}
      </pre>
      <p className="mt-2 text-xs text-muted">{int(prompt.length)} characters</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={copy}
          className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-field px-5 text-[15px] font-semibold text-white transition-colors duration-150 ${
            state === "copied" ? "bg-up" : "bg-accent hover:bg-accent-hover"
          }`}
        >
          {state === "copied" ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          {state === "copied" ? "Copied" : state === "failed" ? "Copy failed, select the text instead" : "Copy prompt"}
        </button>
        <a
          href="https://claude.ai/new"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-1.5 rounded-field border border-line bg-card px-5 text-[15px] font-semibold text-accent transition-colors hover:bg-accent-soft"
        >
          Open Claude <ArrowUpRight size={16} aria-hidden />
        </a>
      </div>
      <p className="sr-only" aria-live="polite">{state === "copied" ? "Prompt copied to clipboard" : ""}</p>
    </Card>
  );
}
