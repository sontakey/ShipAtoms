import Feed from "./Feed";
import { Hub } from "@/components/Hub";
import Trends from "./Trends";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/trends");
export default function Page() {
  return (
    <Hub path="/trends">
      <Trends />
      <Feed />
    </Hub>
  );
}
