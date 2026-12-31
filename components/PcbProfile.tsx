import { Photo } from "@/components/Photo";
import { cardMedia } from "@/lib/cardMedia";
import { ReadingLayout } from "@/components/ReadingKit";
import { ActionLink } from "@/components/ShellKit";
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

const projectImages: Record<string, { caption: string; alt: string }> = {
  "pomelo-desktop": {
    caption: "3D view from HaiwenZhang/Pomelo-Desktop (Apache-2.0)",
    alt: "Eight-layer LPDDR4 board between the layer matrix and 3D display controls",
  },
  "ceda-studio": {
    caption: "editor showing the schematic and 3D board",
    alt: "Selected chip on a routed board beside its schematic pins and 3D footprint",
  },
  boardui: {
    caption: "3D board viewer",
    alt: "A circuit board with gold contacts beside the layer controls",
  },
  "universal-netlist": {
    caption: "2.0 project banner",
    alt: "Green terminal lettering describing schematic and PCB layout support",
  },
};

export function PcbProfile({ tool: t }: { tool: PcbTool }) {
  const image = cardMedia(t.href);
  const artwork = projectImages[t.slug];
  const peers = pcbTools.filter((x) => x.href !== t.href);
  const score = (x: PcbTool) =>
    x.formats.filter((f) => t.formats.includes(f)).length * 2 +
    Number(t.category === x.category);
  const matches = peers
    .filter((x) => score(x) > 0)
    .sort((a, b) => score(b) - score(a));
  const existing =
    matches.find((x) => x.existing) ?? peers.find((x) => x.slug === "pcbx")!;
  const related = [
    ...matches.filter((x) => x !== existing).slice(0, 2),
    existing,
  ];
  const sources = t.verificationSources.filter((url) => url !== t.officialUrl);
  return (
    <article className="wrap blockpad illustrated">
      <Schema path={t.href} />
      <Breadcrumb parent={[pcbHub.href, "PCB tools"]}>{t.name}</Breadcrumb>
      <PageHero
        detail
        art={
          t.category === "Fabrication viewers"
            ? "manufacturing"
            : t.category === "Boards and schematics"
              ? "devices"
              : "featured-software"
        }
        summary={t.summary}
        media={
          image?.startsWith("/card-media/") && artwork ? (
            <Photo
              priority
              src={image}
              alt={artwork.alt}
              caption={<a href={t.repoUrl ?? t.officialUrl}>{t.name} {artwork.caption}</a>}
            />
          ) : undefined
        }
        details={
          <div className="lead-actions">
            <ActionLink primary href={t.officialUrl}>
              {t.officialUrl === t.repoUrl
                ? "View repository"
                : "Visit tool site"}
            </ActionLink>
            {t.slug === "ceda-studio" && (
              <ActionLink href="https://web.ceda.studio/">Try the browser preview</ActionLink>
            )}
            {t.activityFlag && (
              <strong style={{ fontSize: 15 }}>{t.maintenance}</strong>
            )}
          </div>
        }
      >
        {t.name}
      </PageHero>

      <ReadingLayout
        items={[
          ["review", "Get started"],
          ["files", "File formats"],
          ["handling", "File handling"],
          ["details", "Tool details"],
          ["related-tools", "Related tools"],
        ]}
      >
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
          <div style={{ display: "grid", gap: 20, minWidth: 0 }}>
            <Panel id="review" title={"Get started with " + t.name}>
              <p>{t.start}</p>
              <p>
                <strong>What to watch for. </strong>
                {t.limitations}
              </p>
            </Panel>
            <Panel id="files" title="Input and output">
              <Specs
                rows={[
                  ["Start with", t.input],
                  ["Result", t.output],
                ]}
              />
              <ActionLink
                style={{ marginTop: 20 }}
                href={
                  "/pcb-tools?category=" +
                  encodeURIComponent(t.category) +
                  "#compare"
                }
              >
                Compare this category
              </ActionLink>
            </Panel>
            <Panel id="handling" title="Where your files go">
              <p>{t.privacyNote}</p>
              {t.delivery.includes("MCP") && (
                <p>
                  Model Context Protocol (MCP) lets an assistant call this tool.
                  Start with a copy of a public project and check which folders
                  the client can read.
                </p>
              )}
              {t.activityFlag && (
                <p>
                  {t.maintenance}. Test the documented version on a copy before
                  using it with a current editor.
                </p>
              )}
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
            <SectionHeading id="related-tools">Related tools</SectionHeading>
            <CardGrid
              items={related.map((x) => ({
                href: x.href,
                title: x.name,
                description: x.summary,
              }))}
            />
          </>
        )}
        <SectionNav label="Tool guide">
          {t.slug === "ceda-studio" && (
            <a href="/guides/vibe-manufacturing-platforms#ceda-studio">Compare AI EDA platforms</a>
          )}
          <a href="/pcb-tools">All PCB tools</a>
          <a href="/pcb-tools#checks">Conversion guide</a>
          {t.delivery.includes("MCP") && <a href="/mcp">MCP guide</a>}
        </SectionNav>
      </ReadingLayout>
    </article>
  );
}
