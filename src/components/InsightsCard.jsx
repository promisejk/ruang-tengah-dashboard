import { Lightbulb } from "lucide-react";
import Card from "./Card.jsx";

// Numbered takeaways. Every headline and body is built from the data
// by a function in lib/, never typed in by hand.
export default function InsightsCard({ title = "Insights", insight, items }) {
  return (
    <Card title={title} insight={insight}>
      <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((it, i) => (
          <li key={i} className="rounded-2xl bg-page p-5">
            <span className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-accent-soft text-accent">
              {i === 0 ? <Lightbulb size={16} aria-hidden /> : <span className="text-sm font-bold">{i + 1}</span>}
            </span>
            <p className="text-[15px] font-bold leading-snug text-ink">{it.headline}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-body">{it.body}</p>
          </li>
        ))}
      </ol>
    </Card>
  );
}
