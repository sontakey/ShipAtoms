import { CategoryTrendingStrip } from "@/components/CategoryTrendingStrip";
import { DailyTeaser } from "@/components/DailyTeaser";
import Feed from "./Feed";
import { Hub } from "@/components/Hub";
import Trends from "./Trends";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/trends");
export default function Page() {
  return (
    <Hub path="/trends">
      <CategoryTrendingStrip group="all" expanded />
      <DailyTeaser />
      <Trends />
      <Feed />
    </Hub>
  );
}
