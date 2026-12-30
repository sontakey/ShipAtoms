import { PillarBacklink } from "@/components/PillarBacklink";
import { pageInfo } from "@/lib";
import { Wire } from "./Wire";
export const metadata = pageInfo("/news");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/news" />
    </>
  );
}

function Page() {
  return <Wire />;
}
