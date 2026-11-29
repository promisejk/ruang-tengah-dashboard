import { useState } from "react";
import { Wand2, Inbox } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import FadeIn from "../components/FadeIn.jsx";
import PromptPanel from "../components/PromptPanel.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import ExampleOutput from "../components/ExampleOutput.jsx";
import { Field, TextArea, CheckboxGroup, Segmented, TextButton, PrimaryButton } from "../components/Form.jsx";
import { buildDmSummaryPrompt, DM_FOCUS, LANGUAGES } from "../lib/prompts.js";
import { SAMPLE_DMS } from "../content/sampleDms.js";
import { DM_SUMMARY_EXAMPLE } from "../content/exampleOutputs.js";

/*
  DM Summary: paste a batch of DMs and comments, get a prompt that sorts
  them by priority, finds recurring themes and drafts replies.
*/
const ALL_FOCUS = Object.keys(DM_FOCUS);
const opts = (obj) => Object.entries(obj).map(([value, o]) => ({ value, label: o.label }));
const ORDER = { "reply-today": 0, "this-week": 1, "no-reply": 2, scam: 3 };

export default function DmSummary({ page }) {
  const [messages, setMessages] = useState("");
  const [focus, setFocus] = useState(ALL_FOCUS);
  const [language, setLanguage] = useState("id");
  const [built, setBuilt] = useState(null);

  const input = { messages, focus, language };
  const key = JSON.stringify(input);
  const stale = built && built.key !== key;
  const canBuild = messages.trim().length > 0;
  const count = messages.split("\n").filter((l) => l.trim()).length;
  const build = () => setBuilt({ prompt: buildDmSummaryPrompt(input), key });

  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <FadeIn>
          <Card title="Messages" insight="Paste DMs and comments, one per line works best.">
            <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); if (canBuild) build(); }}>
              <Field label="DMs and comments" htmlFor="dm-messages" hint={canBuild ? `${count} line${count === 1 ? "" : "s"} pasted` : "Include the sender's handle so the summary can say who wants what."}>
                <TextArea id="dm-messages" rows={12} value={messages} onChange={(e) => setMessages(e.target.value)} placeholder="@handle: message" />
              </Field>
              <div className="-mt-3">
                <TextButton icon={Inbox} onClick={() => setMessages(SAMPLE_DMS)}>Load sample DMs</TextButton>
              </div>
              <CheckboxGroup legend="Focus on" options={opts(DM_FOCUS)} value={focus} onChange={setFocus} />
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Output language</p>
                <Segmented label="Output language" options={opts(LANGUAGES)} value={language} onChange={setLanguage} />
              </div>
              <div>
                {stale && <p className="mb-2 text-xs font-medium text-warn" role="status">The form changed since you built this prompt. Build again to update it.</p>}
                <PrimaryButton type="submit" disabled={!canBuild}>
                  <Wand2 size={18} aria-hidden /> Build prompt
                </PrimaryButton>
                {!canBuild && <p className="mt-2 text-center text-xs text-muted">Paste some messages to start.</p>}
              </div>
            </form>
          </Card>
        </FadeIn>
        <FadeIn i={1} className="lg:sticky lg:top-24">
          <PromptPanel prompt={built?.prompt} emptyHint="Paste messages and press Build prompt. Your ready-to-copy prompt shows up here." />
        </FadeIn>
      </div>

      <FadeIn i={2} className="mt-6">
        <ExampleOutput title="Example: the 18 sample DMs, sorted">
          <Example />
        </ExampleOutput>
      </FadeIn>
    </>
  );
}

function Example() {
  const ex = DM_SUMMARY_EXAMPLE;
  const rows = [...ex.priority].sort((a, b) => ORDER[a.priority] - ORDER[b.priority]);
  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">1. Priority list</h3>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
                <th scope="col" className="px-4 py-3 font-semibold">Sender</th>
                <th scope="col" className="px-4 py-3 font-semibold">What they want</th>
                <th scope="col" className="px-4 py-3 font-semibold">Priority</th>
                <th scope="col" className="px-4 py-3 font-semibold">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.sender}>
                  <td className="px-4 py-3 font-semibold text-ink">{r.sender}</td>
                  <td className="px-4 py-3 text-body">{r.want}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.priority} /></td>
                  <td className="px-4 py-3 text-body">{r.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted">
          Showing {rows.length} rows covering {rows.reduce((n, r) => n + r.sender.split(", ").length, 0)} of the {SAMPLE_DMS.split("\n").filter((l) => l.trim()).length} sample messages.
        </p>
      </section>

      <section className="border-t border-line pt-5">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">2. Recurring themes</h3>
        <ul className="mt-3 grid gap-3 md:grid-cols-3">
          {ex.themes.map((t) => (
            <li key={t.theme} className="rounded-2xl bg-page p-4">
              <p className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-ink">{t.theme}</span>
                <span className="shrink-0 text-xs font-semibold text-accent">{t.count} messages</span>
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-body"><span className="font-semibold text-ink">Idea: </span>{t.idea}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line pt-5">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">3. Draft replies</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {ex.replies.map((r) => (
            <div key={r.to} className="rounded-2xl border border-line p-4">
              <p className="text-xs font-semibold text-muted">To {r.to}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink">{r.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Showing 2 of the "Reply today" drafts. No rates, dates or slots promised.</p>
      </section>
    </div>
  );
}
