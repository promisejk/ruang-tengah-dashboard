// Reads the generated JSON for the Node scripts (the app uses src/lib/data.js).
import { readFileSync } from "node:fs";
const read = (name) => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url), "utf8"));
export const meta = read("meta");
export const channelDaily = read("youtube_channel_daily");
export const videos = read("youtube_videos");
export const igDaily = read("instagram_account_daily");
export const igPosts = read("instagram_posts");
export const igStories = read("instagram_stories");
export const trends = read("trends");
export const kpiTargets = read("kpi_targets");
export const abTests = read("ab_tests");
export const scheduled = read("scheduled_content");
