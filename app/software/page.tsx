import { PillarBacklink } from "@/components/PillarBacklink";
import { Catalog } from "@/components/Bench";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/software");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/software" />
    </>
  );
}

function Page() {
  return <Catalog />;
}
