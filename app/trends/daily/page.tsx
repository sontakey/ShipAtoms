import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { CardGrid, SectionHeading } from "@/components/LibraryKit";
import { pageInfo } from "@/lib";
import editions from "@/data/daily/editions.json";
const path = "/trends/daily";
export const metadata = pageInfo(path);
export default function Archive() {
  return (
    <CollectionPage path={path}>
      <SectionNav label="Daily five">
        <a href={path + "/" + editions[0].date}>Latest edition</a>
        <a href="#archive">Archive</a>
        <a href="/trends">All trends</a>
        <a href="/newsletter">Field Notes</a>
      </SectionNav>
      <SectionHeading id="archive">Edition archive</SectionHeading>
      <CardGrid
        items={editions.map(({ date, items }) => ({
          title: date,
          href: path + "/" + date,
          description: items.map((i) => i.name).join(" · "),
          image: "/products/" + items[0].device + ".webp",
        }))}
      />
    </CollectionPage>
  );
}
