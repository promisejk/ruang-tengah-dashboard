import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import FadeIn from "../components/FadeIn.jsx";
import WeekCalendar from "../components/WeekCalendar.jsx";
import PostingHeatmap from "../components/PostingHeatmap.jsx";
import { Segmented } from "../components/Form.jsx";
import { videos, igPosts, igStories } from "../lib/data.js";
import { TODAY } from "../lib/dates.js";
import { performanceItems, hoursIndex } from "../lib/metrics.js";

const ALL = performanceItems({ videos, posts: igPosts, stories: igStories }, TODAY);
const vsNormal = (x) => `${Math.round(Math.abs(x - 1) * 100)}% ${x >= 1 ? "above" : "below"}`;

export default function Calendar({ page }) {
  const [platform, setPlatform] = useState("all");
  const items = platform === "all" ? ALL : ALL.filter((i) => i.platform === platform);
  const evening = hoursIndex(items, [19, 20]);
  const morning = hoursIndex(items, [7, 8, 9, 10]);

  return (
    <>
      <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle} />
      <div className="space-y-6">
        <FadeIn>
          <Card title="Content calendar" insight="Each week by the hour. The 19:00 to 21:00 band is shaded because it's the best window to post (see heatmap below).">
            <WeekCalendar />
          </Card>
        </FadeIn>
        <FadeIn i={1}>
          <Card
            title={`Posts at 19:00 to 21:00 WIB do ${vsNormal(evening)} normal. Mornings do ${vsNormal(morning)}.`}
            insight={`Average performance per day and time slot, ${items.length} posts and stories since June. 1.00 = a normal post for its format (YouTube: views in the first 7 days, Instagram: reach). One viral post counts as 3x at most.`}
            action={
              <Segmented
                label="Platform"
                value={platform}
                onChange={setPlatform}
                options={[{ value: "all", label: "All" }, { value: "youtube", label: "YouTube" }, { value: "instagram", label: "Instagram" }]}
              />
            }
          >
            <PostingHeatmap items={items} />
          </Card>
        </FadeIn>
      </div>
    </>
  );
}
