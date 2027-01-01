import { PillarBacklink } from "@/components/PillarBacklink";
import { LeadersLink } from "@/components/LeadersLink";
import { DemoStrip } from "@/components/DemoStrip";
import { CategoryTrendingStrip } from "@/components/CategoryTrendingStrip";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { Panel, Specs, CardGrid } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { pcbHub, pcbTools } from "@/lib/pcb";
import Directory from "./Directory";
import "./pcb.css";
export const metadata = pageInfo(pcbHub.href);
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/pcb-tools" /><LeadersLink from="/pcb-tools" />
      <p style={{ marginBlock: "12px 20px" }}>Looking to turn graphics into copper and ENIG gold? Try the <a href="/tools/pcb-art">Image to PCB Art &amp; Business Card Generator</a> or read the <a href="/guides/pcb-art">PCB Art Guide</a>.</p>
    </>
  );
}

function Page() {
  return (
    <article className="wrap blockpad illustrated">
      <Schema path={pcbHub.href} />
      <Breadcrumb parent={["/catalog", "Catalog"]}>{pcbHub.name}</Breadcrumb>
      <PageHero art="featured-software" summary={pcbHub.summary}>
        {pcbHub.name}
      </PageHero>
      <SectionNav label="PCB tools">
        <a href="/collections/ai-lab-instruments">Lab instruments</a>
        <a href="/collections/x-hardware-discoveries?topic=pcb">
          More PCB discoveries
        </a>
        <a href="#compare">Compare {pcbTools.length} tools</a>
        <a href="#formats">Identify a file</a>
        <a href="#checks">Safe conversion</a>
        <a href="/software/pcbx">PCBX guide</a>
        <a href="/mcp">MCP guide</a>
      </SectionNav>
      <CategoryTrendingStrip group="pcb-tools" />
      <DemoStrip category="pcb-tools" />
      <Directory />
      <nav className="pcb-start" aria-label="Start by task">
        <CardGrid
          items={[
            ["AI PCB design agent", "Design with an AI agent", "devices"],
            ["Boards and schematics", "Open a design", "devices"],
            ["Design conversion", "Convert files", "featured-software"],
            ["Fabrication viewers", "Inspect layers", "manufacturing"],
            ["Libraries and automation", "Automate a check", "software-alt"],
          ].map(([category, title, art]) => ({
            title,
            art,
            href:
              "/pcb-tools?category=" +
              encodeURIComponent(category) +
              "#compare",
            meta:
              pcbTools.filter((t) => t.category === category).length + " tools",
          }))}
        />
      </nav>
      <Panel id="formats" title="What did you receive?">
        <Specs
          rows={[
            [
              "Design files",
              "A schematic describes electrical connections. A board layout adds footprints and tracks. Keep the project, sheets and libraries together. Ask which editor wrote a .brd file.",
            ],
            [
              "Gerber and Excellon",
              "A Gerber usually draws one layer, such as copper or solder mask. Excellon lists holes and tool sizes. Overlay the drill file on copper and check that holes land in pads.",
            ],
            [
              "ODB++ and IPC-2581",
              "These manufacturing packages can carry layers, nets and components together. ODB++ usually arrives as an archive and IPC-2581 as XML. Check what the exporter included.",
            ],
            [
              "BOM and placement",
              "A bill of materials lists parts. A pick-and-place file gives positions, sides and rotations. Match them by reference, such as R12, and check whether optional parts should be fitted.",
            ],
            [
              "STEP and SVG",
              "STEP gives mechanical geometry for a fit check. SVG gives scalable artwork. Neither can replace a schematic for tracing a power net.",
            ],
          ]}
        />
      </Panel>
      <Panel id="checks" title="Try one known connection first">
        <ol className="pcb-steps">
          <li>
            Keep the originals untouched. Try a public example first. Use a
            verified offline workflow for confidential boards. Unknown means the
            sources did not establish where files go.
          </li>
          <li>
            Record the original board dimensions, layer order and mounting hole
            spacing. Trace one connector pin to a known component and write down
            both pin numbers.
          </li>
          <li>
            Convert a copy. Open the result in the destination editor, check
            that connection and compare the full netlist. Run electrical and
            layout rule checks with the intended fabrication rules.
          </li>
          <li>
            Plot fresh Gerbers and drills. Inspect them in a second viewer,
            including slots and bottom-side orientation. Resolve unexplained
            differences before release.
          </li>
        </ol>
        <p>
          An archive badge means GitHub marks the repository as archived. A
          two-year inactivity flag only measures time since the last push as of
          December 27, 2026. A quiet project may still work.
        </p>
        <p>
          Formats include both inputs and outputs. Check the direction and
          version on each profile. Web delivery and open-source licensing can
          overlap. Local processing refers to the documented workflow. Sharing,
          cloud sync and AI clients can send data elsewhere.
        </p>
      </Panel>
    </article>
  );
}
