// Big page title with its icon, a one-line subtitle, and an optional
// slot on the right (used for the date filter on Overview).
export default function PageHeader({ icon: Icon, title, subtitle, children }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="flex items-center gap-3 text-[1.75rem] font-bold tracking-tight text-ink sm:text-[2rem]">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent">
            <Icon size={20} strokeWidth={2} aria-hidden />
          </span>
          {title}
        </h1>
        <p className="mt-2 text-[15px] text-body">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
