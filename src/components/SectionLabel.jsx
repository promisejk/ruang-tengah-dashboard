export default function SectionLabel({ children, note }) {
  return (
    <div className="mb-3 mt-8 flex items-baseline gap-3 first:mt-0">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{children}</h2>
      {note && <p className="text-xs text-muted">{note}</p>}
    </div>
  );
}
