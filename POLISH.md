# Polish List

Things to fix or add before going live. Add anything postponed here.

## Before going live
- [x] "Fictional podcast · Simulated data" visible on every page (top bar and sidebar)
- [x] Every insight line computed from the data at runtime; `npm run patterns` 21/21
- [x] Copy passes anti-ai-style.md, no em dashes (grep over src, scripts, README, 29 Nov 2026)
- [x] Every page fits a 390px screen with no sideways scroll (emulated on the production build, 29 Nov 2026), incl. welcome popup, Content Package with a built prompt, and the Report in Present mode
- [ ] Mobile check on a real phone (390px). Headless Chrome stops at about 500px; at 600px everything stacks into one column.
- [x] Vercel rewrite for deep links (vercel.json); checked on the production preview
- [x] Favicon (SVG + 180px apple-touch-icon), share image 1200x630 with Open Graph and Twitter tags, meta description, robots.txt
- [ ] After deploy: check og:url and og:image point at the real Vercel domain (set to ruang-tengah-dashboard.vercel.app), and test the preview with LinkedIn Post Inspector
- [ ] Search that no real Indonesian podcast uses the fictional names in trends.json
- [x] Lighthouse on the production build (29 Nov 2026): Overview performance 84, accessibility 100, best practices 100, SEO 100; Report 84 / 100 / 100 / 100. Pages lazy-loaded except Overview.

- [x] PORTFOLIO_URL set to https://darrel-portfolio-psi.vercel.app (darreljk.vercel.app returned 404, fixed 2026-11-29)
- [ ] Search that the fictional judol site names in src/content/comments.js (TEHMANIS88, PISANGGORENG303, MANGGAWIN 818, RUKO777) aren't real sites
- [ ] Try the Content Package prompt in Claude and ChatGPT once with the sample text, and adjust wording if an answer breaks a rule

## Postponed
- [ ] Comments page state (done questions, edited replies, shield clicks) resets on reload. Save it in localStorage if that matters for the demo.
- [ ] Clips and A/B pages cover the whole period and ignore the Overview date filter (on purpose: clips keep sending viewers for weeks). Add a period selector if needed.
- [x] KPI row month picker (Jun to Nov), same months as the Monthly Report
- [ ] Hook check table could be sortable like the Clips table.
- [ ] Insight sentences are English templates filled with numbers. If the data changes a lot, reread them once.
- [ ] Screenshots from the style references (Phases 1 to 3, incl. Thumbnail Studio) never reached Claude; the UI follows the written brief. Compare side by side and list differences.
- [ ] Upcoming Content: "View Calendar" wraps under the title on mid-size screens.
- [ ] Weekly Engagement compares two different formulas (IG uses reach, YouTube uses views). The insight says so; consider splitting into two small charts.
- [ ] 16 of 56 heatmap squares have fewer than 8 posts and stay blank.
- [ ] Refresh button can only confirm the static data is current. Replace with a real refresh if the data ever comes from an API.
- [ ] Performance 84 on simulated slow 4G: remaining cost is React + Motion + Recharts in the first load. Next step would be replacing Motion with CSS transitions on the landing page.
