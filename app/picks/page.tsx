import { PillarBacklink } from "@/components/PillarBacklink";
import { base, pageInfo } from "@/lib";
import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { Schema } from "@/components/Schema";
import { Picks, picks } from "./Picks";
export const metadata = pageInfo("/picks");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/picks" />
    </>
  );
}

function Page() {
  return (
    <CollectionPage path="/picks">
      <Schema
        path="/picks"
        objects={[
          {
            "@type": "ItemList",
            itemListElement: picks.items.map((i) => ({
              name: i.name,
              url: base + "/projects/" + i.slug,
            })),
          },
        ]}
      />
      <SectionNav label="Project selections" wrap>
        <a href="/picks" aria-current="page">
          Monthly picks
        </a>
        <a href="/top">Weekly Top 10</a>
      </SectionNav>
      <Picks />
    </CollectionPage>
  );
}
