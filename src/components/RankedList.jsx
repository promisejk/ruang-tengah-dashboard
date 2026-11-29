/*
  Numbered list for "top 5" style cards.
  rows: [{ key, title, meta, value, sub, badge }]
*/
export default function RankedList({ rows, empty = "Nothing to show for this week." }) {
  if (!rows.length) return <p className="py-6 text-center text-sm text-muted">{empty}</p>;
  return (
    <ol className="divide-y divide-line">
      {rows.map((r, i) => (
        <li key={r.key} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${i === 0 ? "bg-accent text-white" : "bg-page text-body"}`}>
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink" title={r.title}>{r.title}</p>
            <p className="mt-0.5 flex items-center gap-2 truncate text-xs text-muted">
              {r.badge && <span className="rounded-md bg-page px-1.5 py-0.5 font-medium text-body">{r.badge}</span>}
              {r.meta}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm font-bold tabular-nums text-ink">{r.value}</p>
            {r.sub && <p className={`text-xs tabular-nums ${r.subTone === "up" ? "text-up" : r.subTone === "down" ? "text-down" : "text-muted"}`}>{r.sub}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
