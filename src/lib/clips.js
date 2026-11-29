/*
  Episode-to-clips tracking. A clip is a YouTube Short or an Instagram
  Reel cut from a full episode (linked by parentEpisodeId). Carousels
  are not clips, so they are left out here.
*/
import { sum, median } from "./metrics.js";
import { addDays, TODAY } from "./dates.js";
import { compact, pct } from "./format.js";

export const MIN_AGE_DAYS = 14; // episodes younger than this haven't had time to get clips

export function clipList(videos, igPosts) {
  return [
    ...videos.filter((v) => v.type === "short").map((v) => ({
      id: v.id, platform: "youtube", format: "Short", title: v.title, publishedAt: v.publishedAt,
      parentEpisodeId: v.parentEpisodeId, views: v.totals.views, clicks: v.clicksToEpisode,
    })),
    ...igPosts.filter((p) => p.type === "reel" && p.parentEpisodeId).map((p) => ({
      id: p.id, platform: "instagram", format: "Reel", title: p.caption, publishedAt: p.publishedAt,
      parentEpisodeId: p.parentEpisodeId, views: p.views, clicks: p.clicksToEpisode,
    })),
  ];
}

// One row per episode with its clips and totals
export function episodeRows(episodes, clips) {
  return episodes.map((ep) => {
    const own = clips.filter((c) => c.parentEpisodeId === ep.id).sort((a, b) => b.clicks - a.clicks);
    return {
      episode: ep,
      clips: own,
      best: own[0] ?? null,
      clipCount: own.length,
      clipViews: sum(own, (c) => c.views),
      clicks: sum(own, (c) => c.clicks),
      episodeViews: ep.totals.views,
      mature: ep.publishedAt.slice(0, 10) <= addDays(TODAY, -MIN_AGE_DAYS),
    };
  });
}

export const clickRate = (list) => {
  const views = sum(list, (c) => c.views);
  return views ? sum(list, (c) => c.clicks) / views : null;
};

/*
  2 or 3 plain-language takeaways, each built from the numbers. The
  wording follows the result (more/fewer), so it stays true if the data
  is regenerated.
*/
export function clipInsights(rows, clips, viralId) {
  const out = [];

  // 1. Clip count vs episode views (old enough episodes, viral left out)
  const fair = rows.filter((r) => r.mature && r.episode.id !== viralId);
  const many = fair.filter((r) => r.clipCount >= 4);
  const few = fair.filter((r) => r.clipCount < 4);
  if (many.length >= 3 && few.length >= 3) {
    const a = median(many.map((r) => r.episodeViews));
    const b = median(few.map((r) => r.episodeViews));
    const ratio = a / b;
    out.push({
      headline: ratio >= 1 ? `Episodes with 4+ clips got ${ratio.toFixed(1)}x the views` : `Episodes with 4+ clips got fewer views`,
      body: `Median ${compact(a)} views for the ${many.length} episodes with 4 or more clips, against ${compact(b)} for the ${few.length} with fewer. Part of this is the team clipping episodes that already do well, so treat it as a link, not proof that clips cause views.`,
    });
  }

  // 2. Which clip format sends more viewers to the episode
  const shorts = clips.filter((c) => c.format === "Short");
  const reels = clips.filter((c) => c.format === "Reel");
  const rs = clickRate(shorts);
  const rr = clickRate(reels);
  const shortsWin = rs >= rr;
  out.push({
    headline: `${shortsWin ? "Shorts" : "Reels"} send ${(Math.max(rs, rr) / Math.min(rs, rr)).toFixed(1)}x more viewers per view to the episode`,
    body: `${pct(rs, 2)} of Short views turn into a click to the full episode, against ${pct(rr, 2)} for Reels, where the only route is the link in bio. Reels still bring ${compact(sum(reels, (c) => c.clicks))} clicks in total.`,
  });

  // 3. How concentrated clip clicks are
  const byClicks = [...rows].sort((a, b) => b.clicks - a.clicks);
  const total = sum(rows, (r) => r.clicks);
  const top = byClicks[0];
  out.push({
    headline: `Eps ${top.episode.episodeNumber} alone drove ${pct(top.clicks / total, 0)} of all clip clicks`,
    body: `Its ${top.clipCount} clips sent ${compact(top.clicks)} viewers to the full episode. The top 5 episodes account for ${pct(sum(byClicks.slice(0, 5), (r) => r.clicks) / total, 0)} of clicks from all ${rows.length} episodes.`,
  });
  return out;
}
