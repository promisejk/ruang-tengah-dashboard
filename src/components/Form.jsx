/*
  Form building blocks in the app's style: small uppercase label,
  large rounded field with a light fill, full-width accent button.
  Phase 1 only uses the button and segmented control; Phase 3 tools
  (paste a transcript, build a prompt, copy it) reuse the rest.
*/
export function Field({ label, htmlFor, hint, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

const fieldClass =
  "w-full rounded-field border border-transparent bg-field px-4 py-3.5 text-[15px] text-ink placeholder:text-muted transition-colors focus:border-accent focus:bg-card focus:outline-none";

export function TextInput(props) {
  return <input className={fieldClass} {...props} />;
}

export function TextArea({ rows = 8, ...props }) {
  return <textarea rows={rows} className={`${fieldClass} resize-y leading-relaxed`} {...props} />;
}

export function PrimaryButton({ children, className = "", ...props }) {
  return (
    <button
      type="button"
      className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-field bg-accent px-5 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// Pill-style toggle group, e.g. This week / This month / Last 30 days
export function Segmented({ label, options, value, onChange }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-field border border-line bg-card p-1 shadow-card">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`min-h-9 rounded-[0.65rem] px-3.5 text-sm transition-colors duration-150 ${
              active ? "bg-accent font-semibold text-white" : "text-body hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
