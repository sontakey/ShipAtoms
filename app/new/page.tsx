import { CollectionPage } from "@/components/Content";
import { Schema } from "@/components/Schema";
import { SectionNav } from "@/components/PageKit";
import { pageInfo, base } from "@/lib";
import { additions } from "@/lib/new";
import List from "./List";
const info = pageInfo("/new");
export const metadata = {
  ...info,
  alternates: {
    ...info.alternates,
    types: { "application/rss+xml": "/new/feed.xml" },
  },
};
export default function NewPage() {
  return (
    <CollectionPage path="/new">
      <Schema
        path="/new"
        objects={[
          {
            "@type": "ItemList",
            itemListElement: additions.map((x, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: base + x.href,
            })),
          },
        ]}
      />
      <SectionNav label="Follow additions">
        <a href="/new/feed.xml">RSS feed</a>
        <a href="/submit">Submit a build</a>
        <a href="/directory">Full directory</a>
      </SectionNav>
      <List items={additions} />
    </CollectionPage>
  );
}
