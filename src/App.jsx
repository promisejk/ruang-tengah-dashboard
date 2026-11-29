import { lazy, Suspense, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router";
import { MotionConfig } from "motion/react";
import { PAGES } from "./config.js";
import Sidebar from "./components/Sidebar.jsx";
import TopBar from "./components/TopBar.jsx";
import WelcomeDialog, { hasSeenWelcome } from "./components/WelcomeDialog.jsx";
import PlaceholderPage from "./pages/PlaceholderPage.jsx";
// The landing page loads right away; every other page is its own file,
// downloaded the first time someone opens it
import Overview from "./pages/Overview.jsx";
const YouTube = lazy(() => import("./pages/YouTube.jsx"));
const Instagram = lazy(() => import("./pages/Instagram.jsx"));
const Calendar = lazy(() => import("./pages/Calendar.jsx"));
const Trends = lazy(() => import("./pages/Trends.jsx"));
const Clips = lazy(() => import("./pages/Clips.jsx"));
const ABTesting = lazy(() => import("./pages/ABTesting.jsx"));
const ContentPackage = lazy(() => import("./pages/ContentPackage.jsx"));
const Comments = lazy(() => import("./pages/Comments.jsx"));
const Report = lazy(() => import("./pages/Report.jsx"));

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
        <Suspense fallback={<PageLoading />}>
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
        </Suspense>
      </main>
    </div>
  );
}

// Shown for the split second while a page's file downloads
function PageLoading() {
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center text-sm text-muted">
      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-hidden />
      Loading page
    </div>
  );
}
