import { PillarBacklink } from "@/components/PillarBacklink";
import { Hub } from "@/components/Hub";
import Pinouts from "./Pinouts";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/pinouts");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/pinouts" />
    </>
  );
}

function Page() {
  return (
    <Hub path="/pinouts">
      <a href="/build-packs">Browse project build packs</a>
      <Pinouts />
    </Hub>
  );
}
