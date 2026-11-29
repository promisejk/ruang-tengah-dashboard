/*
  Form building blocks in the app's style: small uppercase label,
  large rounded field with a light fill, full-width accent button.
  Used by the date filter, the retention picker and the Phase 3 tools.
*/
import { Check } from "lucide-react";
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

// onPage: white fill + border, for selects placed on the grey page instead of inside a card
export function Select({ children, onPage = false, ...props }) {
  return (
    <select className={`${fieldClass} cursor-pointer appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%238a929c%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10 text-sm ${onPage ? "border-line !bg-card shadow-card" : ""}`} {...props}>
      {children}
    </select>
  );
}

/*
  A group of checkboxes as pill-shaped toggles.
  options: [{ value, label }], value: array of selected values.
*/
export function CheckboxGroup({ legend, options, value, onChange }) {
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <fieldset>
      <legend className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o.value);
          return (
            <label
              key={o.value}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                on ? "border-accent bg-accent-soft font-semibold text-accent" : "border-line bg-card text-body hover:text-ink"
              }`}
            >
              <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(o.value)} />
              <span className={`grid h-4 w-4 place-items-center rounded-[5px] border ${on ? "border-accent bg-accent text-white" : "border-grey-2 bg-card"}`} aria-hidden>
                {on && <Check size={11} strokeWidth={3} />}
              </span>
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

// Low-key text button, e.g. "Try with sample transcript"
export function TextButton({ children, icon: Icon, ...props }) {
  return (
    <button type="button" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-accent transition-colors hover:bg-accent-soft" {...props}>
      {Icon && <Icon size={15} aria-hidden />}
      {children}
    </button>
  );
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
