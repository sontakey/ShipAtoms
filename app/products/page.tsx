import { PillarBacklink } from "@/components/PillarBacklink";
import { LeadersLink } from "@/components/LeadersLink";
import { Catalog } from "@/components/Bench";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/products");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/products" /><LeadersLink from="/products" />
    </>
  );
}

function Page() {
  return <Catalog hardware />;
}
