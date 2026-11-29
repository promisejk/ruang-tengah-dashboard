import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { PORTFOLIO_URL } from "../config.js";

/*
  First-visit welcome popup, built on the browser's <dialog> element.
  showModal() gives us for free: Escape to close, the page behind made
  unclickable, and Tab kept inside the popup. We add: close on outside
  click, focus back to where it was, and the "seen" flag in localStorage.
*/
const KEY = "rt-welcome-seen";

// localStorage can throw (private mode, blocked storage), so every access is guarded
export function hasSeenWelcome() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
function markSeen() {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    /* storage blocked: the popup just shows again next visit */
  }
}

export default function WelcomeDialog({ open, onClose }) {
  const ref = useRef(null);
  const returnTo = useRef(null);
  const exploreBtn = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement;
      d.showModal();
      exploreBtn.current?.focus();
      markSeen();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const close = () => {
    onClose();
    // Give focus back to whatever had it before (e.g. the sidebar link)
    requestAnimationFrame(() => returnTo.current?.focus?.());
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="welcome-title"
      aria-describedby="welcome-body"
      onCancel={(e) => {
        e.preventDefault(); // Escape: let React state close it
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close(); // click on the dimmed area around the box
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-[30rem] print:hidden overflow-visible bg-transparent p-0 backdrop:bg-ink/25 backdrop:backdrop-blur-[6px]"
    >
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[2rem] bg-card px-7 pb-8 pt-10 text-center shadow-pop sm:px-10"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-page hover:text-ink"
          >
            <X size={18} aria-hidden />
          </button>

          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-card shadow-pop">
            <motion.span
              aria-hidden
              className="inline-block text-3xl leading-none"
              style={{ transformOrigin: "70% 75%" }}
              initial={{ rotate: 0 }}
              animate={{ rotate: [0, 16, -8, 16, -4, 10, 0] }}
              transition={{ duration: 1.4, delay: 0.35, ease: "easeInOut" }}
            >
              👋
            </motion.span>
          </div>

          <h2 id="welcome-title" className="mt-6 text-[1.75rem] font-bold tracking-tight text-ink">
            Hi, I'm Darrel
          </h2>
          <div id="welcome-body" className="mt-4 space-y-3 text-[15px] leading-relaxed text-body">
            <p>
              This dashboard is one of my first projects built with Claude Code. It's based on my real experience working at a media company, so every
              feature here reflects something a social media manager actually needs in their day-to-day workflow.
            </p>
            <p>
              The case study (Ruang Tengah Podcast) is fictional and runs on mock data. Some features, like live analytics and AI generators, would need
              API access in a real setup, so here they use simulated data or a ready-to-copy prompt instead.
            </p>
          </div>

          <button
            ref={exploreBtn}
            type="button"
            onClick={close}
            className="mt-8 flex min-h-12 w-full items-center justify-center rounded-field bg-accent px-5 text-[15px] font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            Explore the dashboard
          </button>
          <a
            href={PORTFOLIO_URL}
            className="mt-3 inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold text-accent transition-colors hover:bg-accent-soft"
          >
            Back to portfolio
          </a>
        </motion.div>
      )}
    </dialog>
  );
}
