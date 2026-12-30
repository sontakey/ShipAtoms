import { PillarBacklink } from "@/components/PillarBacklink";
import Lesson from "../Lesson";
import Lab from "./Lab";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/lessons/stackchan");
export default function Page() {
  return (<>
    <Lesson robot="stackchan">
      <Lab />
    </Lesson>
  <PillarBacklink path="/lessons/stackchan" /></>);
}
