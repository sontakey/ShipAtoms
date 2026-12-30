import { PillarBacklink } from "@/components/PillarBacklink";
import Lesson from "./Lesson";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/lessons");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/lessons" />
    </>
  );
}

function Page() {
  return <Lesson />;
}
