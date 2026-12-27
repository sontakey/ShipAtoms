import Lesson from "./Lesson";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/lessons");
export default function Page() {
  return <Lesson />;
}
