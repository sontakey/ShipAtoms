import Lesson from "../Lesson";
import Lab from "./Lab";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/lessons/microduck");
export default function Page() {
  return (
    <Lesson robot="microduck">
      <Lab />
    </Lesson>
  );
}
