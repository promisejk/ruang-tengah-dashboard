import { Menu } from "lucide-react";
import { APP_TITLE, HONESTY_LABEL } from "../config.js";

// Thin bar above every page. On phones it also holds the menu button.
export default function TopBar({ onMenu }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 print:hidden items-center gap-3 border-b border-line bg-page/85 px-4 backdrop-blur sm:px-8">
      <button
        type="button"
        onClick={onMenu}
        className="grid h-11 w-11 place-items-center rounded-xl text-body hover:bg-card lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={20} aria-hidden />
      </button>
      <p className="text-sm font-semibold text-ink">{APP_TITLE}</p>
      <span className="ml-auto hidden rounded-full border border-line bg-card px-3 py-1 text-xs font-medium text-body sm:inline">
        {HONESTY_LABEL}
      </span>
    </header>
  );
}
