import { Schema } from "@/components/Schema";
import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { packProjects, packData } from "@/lib/buildPacks";
import { projectCard, projects } from "@/lib/catalog";
import { pageInfo } from "@/lib";
import Index from "./Index";
export const metadata = pageInfo("/build-packs");
export default function Page() {
  const catalog = new Map(projects.map((p) => [p.slug, p]));
  const rows = packProjects
    .map((p) => {
      const { g, devices, path, hardware } = packData(p.slug)!;
      const project = catalog.get(p.slug);
      const img = project && projectCard(project).img;
      return {
        image: img?.startsWith("/products/") ? img : undefined,
        repo: p.repo,
        path,
        checked: !!g,
        description: g?.board || hardware[0] || p.summary,
        devices: devices.map((d) => d.label),
      };
    })
    .sort((a, b) => Number(b.checked) - Number(a.checked));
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
      <Index rows={rows} />
    </CollectionPage>
  );
}
