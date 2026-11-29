import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router";
import { MotionConfig } from "motion/react";
import { PAGES } from "./config.js";
import Sidebar from "./components/Sidebar.jsx";
import TopBar from "./components/TopBar.jsx";
import WelcomeDialog, { hasSeenWelcome } from "./components/WelcomeDialog.jsx";
import PlaceholderPage from "./pages/PlaceholderPage.jsx";
import Overview from "./pages/Overview.jsx";
import YouTube from "./pages/YouTube.jsx";
import Instagram from "./pages/Instagram.jsx";
import Calendar from "./pages/Calendar.jsx";
import Trends from "./pages/Trends.jsx";
import Clips from "./pages/Clips.jsx";
import ABTesting from "./pages/ABTesting.jsx";
import ContentPackage from "./pages/ContentPackage.jsx";
import Comments from "./pages/Comments.jsx";
import Report from "./pages/Report.jsx";

/*
  App = the frame (sidebar + top bar) plus the router.
  The router swaps the page inside the frame based on the URL, so every
  page has its own link (/youtube, /calendar) that can be shared.
*/
const BUILT = { "/": Overview, "/youtube": YouTube, "/instagram": Instagram, "/calendar": Calendar, "/trends": Trends, "/clips": Clips, "/ab-testing": ABTesting, "/tools/content-package": ContentPackage, "/tools/comments": Comments, "/report": Report };

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <Frame />
      </MotionConfig>
    </BrowserRouter>
  );
}

function Frame() {
  const [menuOpen, setMenuOpen] = useState(false);
  // Welcome popup: open on the first visit only, reopened from the sidebar
  const [welcomeOpen, setWelcomeOpen] = useState(() => !hasSeenWelcome());
  const openAbout = () => {
    setMenuOpen(false);
    setWelcomeOpen(true);
  };
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen lg:pl-64 print:p-0">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-card lg:block print:!hidden">
        <Sidebar onAbout={openAbout} />
      </aside>

      {/* Phone/tablet sidebar, slides over the page */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-ink/30" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <aside className="relative h-full w-72 bg-card shadow-pop">
            <Sidebar onNavigate={() => setMenuOpen(false)} onAbout={openAbout} />
          </aside>
        </div>
      )}

      <TopBar onMenu={() => setMenuOpen(true)} />
      <WelcomeDialog open={welcomeOpen} onClose={() => setWelcomeOpen(false)} />

      <main key={pathname} className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10 print:m-0 print:max-w-none print:p-0">
        <Routes>
          {PAGES.map((page) => {
            const Page = BUILT[page.path];
            return (
              <Route
                key={page.path}
                path={page.path}
                element={Page ? <Page page={page} /> : <PlaceholderPage page={page} />}
              />
            );
          })}
          <Route path="/tools/dm-summary" element={<Navigate to="/tools/comments" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
