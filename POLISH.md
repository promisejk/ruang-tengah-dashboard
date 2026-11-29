# Polish List

Things to fix or add before going live. Add anything postponed here.

## Before going live
- [x] "Fictional podcast · Simulated data" visible on every page (top bar and sidebar)
- [x] Every insight line computed from the data at runtime; `npm run patterns` 21/21
- [x] Copy passes anti-ai-style.md, no em dashes (grep over src, scripts, README, 29 Nov 2026)
- [x] Every page fits a 390px screen with no sideways scroll (emulated, 29 Nov 2026; fixed with `.grid > * { min-width: 0 }`)
- [ ] Mobile check on a real phone (390px). Headless Chrome stops at about 500px; at 600px everything stacks into one column.
- [ ] Vercel: add a rewrite so deep links (/youtube) don't 404 on refresh
- [ ] Favicon and social share image
- [ ] Search that no real Indonesian podcast uses the fictional names in trends.json
- [ ] Lighthouse check

- [ ] Fill in PORTFOLIO_URL in src/config.js (welcome popup "Back to portfolio" link is "#" for now)
- [ ] Search that the fictional judol site names in src/content/comments.js (TEHMANIS88, PISANGGORENG303, MANGGAWIN 818, RUKO777) aren't real sites
- [ ] Try the Content Package prompt in Claude and ChatGPT once with the sample text, and adjust wording if an answer breaks a rule

## Postponed
- [ ] Comments page state (done questions, edited replies, shield clicks) resets on reload. Save it in localStorage if that matters for the demo.
- [ ] Clips and A/B pages cover the whole period and ignore the Overview date filter (on purpose: clips keep sending viewers for weeks). Add a period selector if needed.
- [ ] KPI row always shows November, because every filter option ends on 30 Nov. A month picker would let you look back at Jun to Oct.
- [ ] Hook check table could be sortable like the Clips table.
- [ ] Insight sentences are English templates filled with numbers. If the data changes a lot, reread them once.
- [ ] Screenshots from the style references (Phases 1 to 3, incl. Thumbnail Studio) never reached Claude; the UI follows the written brief. Compare side by side and list differences.
- [ ] Upcoming Content: "View Calendar" wraps under the title on mid-size screens.
- [ ] Weekly Engagement compares two different formulas (IG uses reach, YouTube uses views). The insight says so; consider splitting into two small charts.
- [ ] 16 of 56 heatmap squares have fewer than 8 posts and stay blank.
- [ ] Refresh button can only confirm the static data is current. Replace with a real refresh if the data ever comes from an API.
- [ ] JS bundle size (Recharts): lazy-load pages if Lighthouse complains.
