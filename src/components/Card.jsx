/*
  The white rounded card everything sits in.
  `title` is an action title (states the takeaway), `insight` is one line
  with the numbers behind it, `action` sits top right (toggles, links).
*/
export default function Card({ title, insight, action, className = "", children }) {
  return (
    <section className={`rounded-card border border-line bg-card p-6 shadow-card ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 grow basis-64">
            {title && <h2 className="text-[17px] font-bold leading-snug tracking-tight text-ink">{title}</h2>}
            {insight && <p className="mt-1 text-sm leading-relaxed text-body">{insight}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
