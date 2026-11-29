/*
  Loads every data file once and builds quick lookups.
  Pages import from here and pass the data to functions in metrics.js.
*/
import meta from "../data/meta.json";
import channelDaily from "../data/youtube_channel_daily.json";
import videos from "../data/youtube_videos.json";
import igDaily from "../data/instagram_account_daily.json";
import igPosts from "../data/instagram_posts.json";
import igStories from "../data/instagram_stories.json";
import trends from "../data/trends.json";
import kpiTargets from "../data/kpi_targets.json";
import abTests from "../data/ab_tests.json";
import scheduled from "../data/scheduled_content.json";

export { meta, channelDaily, videos, igDaily, igPosts, igStories, trends, kpiTargets, abTests, scheduled };

export const videoById = new Map(videos.map((v) => [v.id, v]));
export const episodes = videos.filter((v) => v.type === "episode");
export const shorts = videos.filter((v) => v.type === "short");
export const viralEpisode = videoById.get(meta.viralEpisodeId);
