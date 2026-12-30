import { PillarBacklink } from "@/components/PillarBacklink";
import { Platforms } from "@/components/Platforms";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/platforms");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/platforms" />
    </>
  );
}

function Page() {
  return <Platforms />;
}
