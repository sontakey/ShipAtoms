import { PillarBacklink } from "@/components/PillarBacklink";
import { InlineNotes } from "@/components/Subscribe";
import { Schema } from "@/components/Schema";
import ShareBar from "@/components/ShareBar";
import FilteredArchive from "./Archive";
import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { SectionHeading } from "@/components/LibraryKit";
import { pageInfo } from "@/lib";
import editions from "@/data/daily/editions.json";
const path = "/trends/daily";
export const metadata = pageInfo(path);
export default function ArchiveWithGuide() {
  return (
    <>
      <Archive />
      <PillarBacklink path="/trends/daily" />
    </>
  );
}

function Archive() {
  return (
    <CollectionPage path={path}>
      <Schema path={path} />
      <SectionNav label="Daily five">
        <a href="/news">Hardware news</a>
        <a href={path + "/" + editions[0].date}>Latest edition</a>
        <a href="#archive">Archive</a>
        <a href="/trends/daily/feed.xml">RSS feed</a>
        <a href="/trends">All trends</a>
        <a href="/newsletter">Field Notes</a>
      </SectionNav>
      <ShareBar title={"ShipAtoms Daily Five"} /><SectionHeading id="archive">Edition archive</SectionHeading>
      <FilteredArchive
        editions={editions.map(({ date, items }) => ({
          date,
          items: items.map(({ name, category, device, what, repo, project }) => ({
            name,
            category,
            device,
            repo,
            project,
            what,
          })),
        }))}
      />
      <InlineNotes />
    </CollectionPage>
  );
}
