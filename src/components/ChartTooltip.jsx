// Shared hover box for Recharts. `rows(payload, label)` returns
// { title, items: [{ label, value, color }] }.
export default function ChartTooltip({ active, payload, label, rows }) {
  if (!active || !payload?.length) return null;
  const lines = rows(payload, label);
  return (
    <div className="rounded-xl border border-line bg-card px-3.5 py-2.5 text-xs shadow-pop">
      <p className="mb-1 font-semibold text-ink">{lines.title ?? label}</p>
      {lines.items.map((item) => (
        <p key={item.label} className="flex items-center gap-2 text-body">
          {item.color && <span className="inline-block h-2 w-2 rounded-full" style={{ background: item.color }} />}
          <span>{item.label}</span>
          <span className="ml-auto pl-4 font-semibold tabular-nums text-ink">{item.value}</span>
        </p>
      ))}
    </div>
  );
}
