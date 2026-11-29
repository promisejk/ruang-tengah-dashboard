/*
  Retention and hook check. Episodes and Shorts get their own channel
  average, because a 60-minute episode and a 40-second Short lose
  viewers at very different rates.
*/
import { sum } from "./metrics.js";

export const POINTS = {
  episode: [["start", "0s"], ["s3", "3s"], ["s30", "30s"], ["p25", "25%"], ["p50", "50%"], ["p75", "75%"], ["p100", "End"]],
  // Shorts are often under 30s, so the 30s point is left out of their curve
  short: [["start", "0s"], ["s3", "3s"], ["p25", "25%"], ["p50", "50%"], ["p75", "75%"], ["p100", "End"]],
};

export function averageCurve(videos, type) {
  const list = videos.filter((v) => v.type === type);
  return Object.fromEntries(POINTS[type].map(([k]) => [k, sum(list, (v) => v.retention[k]) / list.length]));
}

export function curveRows(video, avg) {
  return POINTS[video.type].map(([k, label]) => ({ x: label, video: video.retention[k], average: avg[k] }));
}

// Green = 2+ points above the episode average at 30s, red = 2+ below
export const HOOK_BAND = 2;
export function hookRows(episodes) {
  const avg = sum(episodes, (e) => e.retention.s30) / episodes.length;
  const rows = episodes.map((e) => {
    const diff = e.retention.s30 - avg;
    return {
      episode: e,
      s30: e.retention.s30,
      diff,
      status: diff >= HOOK_BAND ? "strong" : diff <= -HOOK_BAND ? "weak" : "average",
      avgViewDurationSec: e.totals.avgViewDurationSec,
      durationSec: e.durationSec,
    };
  });
  const sorted = [...rows].sort((a, b) => b.s30 - a.s30);
  return { avg, rows, best: sorted[0], worst: sorted.at(-1) };
}
