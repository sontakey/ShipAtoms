import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import {
  Panel,
  Specs,
  CardGrid,
  DetailLayout,
  SectionHeading,
} from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { pcbTools, pcbHub, type PcbTool } from "@/lib/pcb";
const checks: Record<string, string> = {
  "Boards and schematics":
    "Locate pin 1 on a connector and follow its supply net to the first capacitor. Compare the reference and pin numbers against a known schematic.",
  "Fabrication viewers":
    "Start with the outline and measure the board width. If the format includes drills, check holes at opposite corners. A growing offset often indicates a unit or scale mismatch.",
  "Design conversion":
    "Convert a copy and inspect one known feature in the target editor. Compare dimensions for geometry, pin numbers for footprints and net names for connected circuits.",
  "Drawings and 3D":
    "Measure a known feature in the source and output. Check which side faces up and confirm that an asymmetric feature has not been mirrored.",
  "Revision comparison":
    "Start with two identical files to establish a clean baseline. Move one part in a copy and confirm the report highlights that change before reviewing a large revision.",
  "Libraries and automation":
    "Use a small public fixture with a known part count or layer count. Compare the parsed result with a trusted viewer and keep that fixture as a regression test.",
  "Assembly and fabrication":
    "Match the job to the saved board revision. For parts lists, check quantities and omitted components. For machine files, verify units, origin and board side.",
};
export function PcbProfile({ tool: t }: { tool: PcbTool }) {
  const related = pcbTools
    .filter((x) => x !== t && x.formats.some((f) => t.formats.includes(f)))
    .sort(
      (a, b) =>
        Number(b.category === t.category) - Number(a.category === t.category),
    )
    .slice(0, 3);
  const sources = t.verificationSources.filter((url) => url !== t.officialUrl);
  return (
    <article className="wrap blockpad illustrated">
      <Schema path={t.href} />
      <Breadcrumb parent={[pcbHub.href, "PCB tools"]}>{t.name}</Breadcrumb>
      <PageHero
        art="featured-software"
        summary={t.summary}
        details={
          <a
            style={{ marginTop: 20 }}
            className="btn primary"
            href={t.officialUrl}
          >
            {t.officialUrl === t.repoUrl
              ? "View repository"
              : "Visit tool site"}
          </a>
        }
      >
        {t.name}
      </PageHero>
      <SectionNav label="Tool guide">
        <a href="/pcb-tools">All PCB tools</a>
        <a href="#review">First check</a>
        <a href="#details">File handling</a>
        <a href="/pcb-tools#checks">Conversion guide</a>
        {t.delivery.includes("MCP") && <a href="/mcp">MCP guide</a>}
      </SectionNav>
      <DetailLayout
        aside={
          <Panel id="details" title="Tool details">
            <Specs
              rows={[
                ["Task", t.category],
                ["Formats", t.formats.join(", ")],
                ["Delivery", t.delivery.join(", ")],
                ["File handling", t.filePrivacy],
                ["Source", t.source],
                ["License", t.license],
                ["Cost", t.pricing],
                ["Maintenance", t.maintenance],
              ]}
            />
          </Panel>
        }
      >
        <Panel id="review" title="First check">
          <p>{t.limitations}</p>
          <p>{checks[t.category]}</p>
        </Panel>
        <div style={{ marginTop: 20 }}>
          <Panel title="Before opening a design">
            <p>
              {t.filePrivacy === "Upload"
                ? "This workflow sends files to a service. Check retention and link access before submitting anything."
                : t.filePrivacy === "Local or upload"
                  ? "This tool offers more than one processing path. Confirm the selected mode before loading private files."
                  : t.filePrivacy === "Unknown"
                    ? "We could not confirm where files are processed. Use a public example until you have verified the data path."
                    : "The documented local workflow applies to the viewing or processing step. Check sharing and synchronization settings separately."}{" "}
              {t.delivery.includes("MCP") &&
                "Model Context Protocol (MCP) lets an assistant call tools. Check what the client forwards to its model provider."}
            </p>
            <a
              className="btn"
              href={
                "/pcb-tools?category=" +
                encodeURIComponent(t.category) +
                "#compare"
              }
            >
              Compare this category
            </a>
          </Panel>
        </div>
      </DetailLayout>
      {sources.length > 0 && (
        <>
          <SectionHeading>Source notes</SectionHeading>
          <CardGrid
            compact
            items={sources.map((url) => ({
              href: url,
              title:
                url === t.repoUrl
                  ? "Source repository"
                  : url.includes("LICENSE")
                    ? "License"
                    : new URL(url).host,
              description: new URL(url).pathname,
            }))}
          />
        </>
      )}
      {related.length > 0 && (
        <>
          <SectionHeading>Tools for similar files</SectionHeading>
          <CardGrid
            items={related.map((x) => ({
              href: x.href,
              title: x.name,
              description: x.summary,
            }))}
          />
        </>
      )}
    </article>
  );
}
