import { PillarBacklink } from "@/components/PillarBacklink";
import { pageInfo } from "@/lib";
import { Edition } from "./Edition";

export const metadata = pageInfo("/picks");
export default function PageWithGuide() {
  return (
    <>
      <Edition />
      <PillarBacklink path="/picks" />
    </>
  );
}
