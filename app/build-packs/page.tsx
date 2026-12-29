import { Schema } from "@/components/Schema";
import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { packRows } from "@/lib/packRows";
import { pageInfo } from "@/lib";
import Index from "./Index";
export const metadata = pageInfo("/build-packs");
export default function Page() {
  const rows = packRows();
  return (
    <CollectionPage path="/build-packs">
      <Schema path="/build-packs" />
      <SectionNav label="Build resources">
        <a href="#packs">Browse packs</a>
        <a href="/build-finder">Build finder</a>
        <a href="/pinouts">Pinouts</a>
        <a href="/flash">Flash tools</a>
        <a href="/mcp">MCP tools</a>
      </SectionNav>
      <Index rows={rows.slice(0, 24)} total={rows.length} />
    </CollectionPage>
  );
}
