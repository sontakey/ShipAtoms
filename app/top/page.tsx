import { PillarBacklink } from "@/components/PillarBacklink";
import { LeadersLink } from "@/components/LeadersLink";
import { pageInfo } from "@/lib";
import { Top } from "./Top";
export const metadata = pageInfo("/top");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/top" /><LeadersLink from="/top" />
    </>
  );
}

function Page() {
  return <Top />;
}
