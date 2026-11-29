import { useState } from "react";
import { Wand2, FileText } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import FadeIn from "../components/FadeIn.jsx";
import PromptPanel from "../components/PromptPanel.jsx";
import ExampleOutput, { ExampleSection } from "../components/ExampleOutput.jsx";
import { Field, Select, TextArea, CheckboxGroup, Segmented, TextButton, PrimaryButton } from "../components/Form.jsx";
import { episodes, videoById } from "../lib/data.js";
import { buildContentPackagePrompt, CONTENT_OUTPUTS, TONES, LANGUAGES } from "../lib/prompts.js";
import { SAMPLE_EPISODE_ID, SAMPLE_TRANSCRIPT } from "../content/sampleTranscript.js";
import { CONTENT_PACKAGE_EXAMPLE } from "../content/exampleOutputs.js";

/*
  Content Package: transcript in, ready-made prompt out.
  Each form field is "state": React remembers it and redraws the page
  when it changes. The prompt is built only when you press the button,
  and a note appears if you change the form after that.
*/
const EP_OPTIONS = [...episodes].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
const ALL_OUTPUTS = Object.keys(CONTENT_OUTPUTS);
const opts = (obj) => Object.entries(obj).map(([value, o]) => ({ value, label: o.label }));

export default function ContentPackage({ page }) {
  const [episodeId, setEpisodeId] = useState("");
  const [transcript, setTranscript] = useState("");
  const [outputs, setOutputs] = useState(ALL_OUTPUTS);
  const [tone, setTone] = useState("santai");
  const [language, setLanguage] = useState("id");
  const [template, setTemplate] = useState("");
  const [built, setBuilt] = useState(null); // { prompt, key }

  const ep = episodeId ? videoById.get(episodeId) : null;
  const input = {
    episode: ep && { number: ep.episodeNumber, topic: ep.topic, guest: ep.guest.name, guestRole: ep.guest.role },
    transcript,
    outputs,
    tone,
    language,
    descriptionTemplate: template,
  };
  const key = JSON.stringify(input);
  const stale = built && built.key !== key;
  const canBuild = transcript.trim().length > 0 && outputs.length > 0;
  const descOn = outputs.includes("description");

  const loadSample = () => {
    setEpisodeId(SAMPLE_EPISODE_ID);
    setTranscript(SAMPLE_TRANSCRIPT);
  };
  const build = () => setBuilt({ prompt: buildContentPackagePrompt(input), key });

  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <FadeIn>
          <Card title="Episode input" insight="Paste the transcript, pick what you need, then build the prompt.">
            <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); if (canBuild) build(); }}>
              <Field label="Episode (optional)" htmlFor="cp-episode" hint="Adds the episode number, topic and guest, and keeps the channel's title format.">
                <Select id="cp-episode" value={episodeId} onChange={(e) => setEpisodeId(e.target.value)}>
                  <option value="">No episode selected</option>
                  {EP_OPTIONS.map((e) => (
                    <option key={e.id} value={e.id}>Eps {e.episodeNumber}: {e.topic}</option>
                  ))}
                </Select>
              </Field>

              <Field label="Transcript" htmlFor="cp-transcript" hint="Timestamps help: the AI can then suggest exact clip ranges and chapters.">
                <TextArea id="cp-transcript" rows={9} value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder="[12:04] Host: ..." />
              </Field>
              <div className="-mt-3">
                <TextButton icon={FileText} onClick={loadSample}>Try with sample transcript</TextButton>
              </div>

              <CheckboxGroup legend="Outputs" options={opts(CONTENT_OUTPUTS)} value={outputs} onChange={setOutputs} />

              <div className="flex flex-wrap gap-x-8 gap-y-5">
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted" id="cp-tone">Tone</p>
                  <Segmented label="Tone" options={opts(TONES)} value={tone} onChange={setTone} />
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Output language</p>
                  <Segmented label="Output language" options={opts(LANGUAGES)} value={language} onChange={setLanguage} />
                </div>
              </div>
              <p className="-mt-3 text-xs text-muted">{TONES[tone].rule.split(": ").slice(1).join(": ")}</p>

              <Field
                label="Description template (optional)"
                htmlFor="cp-template"
                hint={descOn ? "If filled, the AI fills in your template and keeps its fixed parts (links, credits, socials)." : "Turn on Description + tags to use a template."}
              >
                <TextArea id="cp-template" rows={4} value={template} disabled={!descOn} onChange={(e) => setTemplate(e.target.value)} placeholder={"{hook}\n\nDengarkan juga di Spotify: ...\nIkuti @ruangtengah.pod"} />
              </Field>

              <div>
                {stale && <p className="mb-2 text-xs font-medium text-warn" role="status">The form changed since you built this prompt. Build again to update it.</p>}
                <PrimaryButton type="submit" disabled={!canBuild}>
                  <Wand2 size={18} aria-hidden /> Build prompt
                </PrimaryButton>
                {!canBuild && <p className="mt-2 text-center text-xs text-muted">{transcript.trim() ? "Pick at least one output." : "Paste a transcript to start."}</p>}
              </div>
            </form>
          </Card>
        </FadeIn>
        <FadeIn i={1} className="lg:sticky lg:top-24">
          <PromptPanel prompt={built?.prompt} emptyHint="Fill in the form and press Build prompt. Your ready-to-copy prompt shows up here." />
        </FadeIn>
      </div>

      <FadeIn i={2} className="mt-6">
        <ExampleOutput title={`Example: ${CONTENT_PACKAGE_EXAMPLE.episode}`}>
          <div className="space-y-5">
            {CONTENT_PACKAGE_EXAMPLE.sections.map((s) => (
              <ExampleSection
                key={s.heading}
                heading={s.heading}
                options={s.options}
                pick={s.pick}
                extra={s.tags && <p className="mt-3 text-sm text-body"><span className="font-semibold text-ink">Tags: </span>{s.tags}</p>}
              />
            ))}
          </div>
        </ExampleOutput>
      </FadeIn>
    </>
  );
}
