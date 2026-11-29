import { NavLink } from "react-router";
import { Mic, Info } from "lucide-react";
import { NAV, PODCAST, HONESTY_LABEL } from "../config.js";

/*
  Left menu. NavLink is a link from react-router that knows when its page
  is open, so the active item can get the soft accent background.
  `onNavigate` closes the menu on phones after a tap.
*/
export default function Sidebar({ onNavigate, onAbout }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-6 pt-6">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-white">
          <Mic size={18} strokeWidth={2.2} aria-hidden />
        </span>
        <div className="leading-tight">
          <p className="text-[15px] font-bold tracking-tight text-ink">{PODCAST}</p>
          <p className="text-xs text-muted">Podcast social team</p>
        </div>
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3">
        {NAV.map((group) => (
          <div key={group.group} className="mb-5">
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{group.group}</p>
            <ul className="space-y-0.5">
              {group.items.map(({ path, label, icon: Icon, empty }) => (
                <li key={path}>
                  <NavLink
                    to={path}
                    end={path === "/"}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150 ${
                        isActive ? "bg-accent-soft font-semibold text-accent" : "text-body hover:bg-page hover:text-ink"
                      }`
                    }
                  >
                    <Icon size={18} strokeWidth={1.8} aria-hidden />
                    <span className="flex-1">{label}</span>
                    {empty && (
                      <span className="rounded-md bg-page px-1.5 py-0.5 text-[10px] font-medium text-muted">Soon</span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line px-5 py-4 text-xs text-muted">
        <p className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
          <span>Data through 30 Nov 2026 · WIB</span>
        </p>
        <p className="mt-1 pl-4">{HONESTY_LABEL}</p>
        <button
          type="button"
          onClick={onAbout}
          className="-ml-2 mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 font-semibold text-accent transition-colors hover:bg-accent-soft"
        >
          <Info size={14} aria-hidden /> About this project
        </button>
      </div>
    </div>
  );
}
