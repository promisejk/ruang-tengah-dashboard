import { BookOpen } from "lucide-react";
import Card from "./Card.jsx";

// Wrapper for the example outputs under each tool. The label makes clear
// these were written for the demo, not produced live by an AI.
export default function ExampleOutput({ title, children }) {
  return (
    <Card
      title={title}
      insight="What a good answer to this prompt looks like, based on the sample text."
      action={
        <span className="inline-flex items-center gap-1.5 rounded-full bg-page px-3 py-1 text-xs font-semibold text-body">
          <BookOpen size={13} aria-hidden /> Example output, written for this demo
        </span>
      }
    >
      {children}
    </Card>
  );
}

// One section: heading, numbered options, and the "pick" line
export function ExampleSection({ heading, options, extra, pick, note }) {
  return (
    <section className="border-t border-line pt-5 first:border-t-0 first:pt-0">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{heading}</h3>
      <ol className="mt-3 space-y-2">
        {options.map((o, i) => (
          <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-page text-xs font-bold text-body">{i + 1}</span>
            <span className="whitespace-pre-line">{o}</span>
          </li>
        ))}
      </ol>
      {extra}
      {pick && <p className="mt-3 rounded-xl bg-accent-soft px-3.5 py-2.5 text-sm text-accent">{pick}</p>}
      {note && <p className="mt-2 text-xs text-muted">{note}</p>}
    </section>
  );
}
