// Centered icon, short title, one-line hint. Used by placeholder pages
// now, and by Phase 3 tools before anything has been generated.
export default function EmptyState({ icon: Icon, title, hint, children }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft text-accent">
        <Icon size={26} strokeWidth={1.8} aria-hidden />
      </span>
      <p className="mt-4 text-base font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-body">{hint}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
