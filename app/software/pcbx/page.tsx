import { Connections } from "@/components/Connections";
import { PageHero, Breadcrumb, SectionNav } from "@/components/PageKit";
import { Panel, Specs, Questions, CardGrid } from "@/components/LibraryKit";
import { Table } from "@/components/Table";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/software/pcbx");
export default function Page() {
  return (
    <article className="wrap blockpad illustrated">
      <Breadcrumb parent={["/catalog", "Catalog"]}>PCBX</Breadcrumb>
      <PageHero
        art="featured-software"
        summary={metadata.description}
        details={<a href="https://pcbx.tools/">Open PCBX</a>}
      >
        PCBX
      </PageHero>
      <SectionNav label="PCBX guide">
        <a href="#exports">Choose an export</a>
        <a href="#limits">Format limits</a>
        <a href="#checks">Safety checks</a>
        <a href="#automation">Automation</a>
        <a href="/catalog?topic=pcb">PCB tools</a>
        <a href="/catalog?topic=eda">EDA tools</a>
      </SectionNav>
      <Panel title="Start with a board you can share">
        <p>
          PCBX is a free online viewer and converter for printed circuit boards
          and schematics. You can use the browser converter without an account.
          If you inherit a Protel, P-CAD, OrCAD Layout or EAGLE project, start
          by finding the power connector and tracing its supply pin to the first
          capacitor. That gives you a connection to check after moving the
          design into another editor. PCBX dates EAGLE’s shutdown to June 2026.
        </p>
        <p>
          <strong>Keep confidential designs offline.</strong> PCBX uploads files
          to its servers. Anyone with the job link can view, download or delete
          the job. Keep the link private even when sharing a public design.
          Links expire after seven days.
        </p>
        <Specs
          rows={[
            ["Operator", "UAB DANNIE LT, Vilnius, Lithuania"],
            [
              "Source access",
              "Treat this as a closed hosted service. We found no public source repository or open-source license.",
            ],
            [
              "Upload limits",
              "64 MiB per file, 200 MiB total, up to 500 files and eight levels of nested archives.",
            ],
            [
              "Format coverage",
              <a key="formats" href="https://pcbx.tools/capabilities.json">
                50 source families and 33 output profiles as of December 27,
                2026
              </a>,
            ],
          ]}
        />
      </Panel>
      <Panel
        id="exports"
        title="Choose an export by the question you want to answer"
      >
        <p>
          For a first pass, find the same part reference, such as C1, in several
          files. The bill of materials tells you what belongs there. The
          placement file tells you where it goes.
        </p>
        <Table
          grouped
          headers={["Question", "Try this output", "What to inspect"]}
          rows={[
            [
              "What should I fit?",
              "BOM and pick-and-place CSV",
              "Match the reference, value and footprint to the side, coordinates and rotation.",
            ],
            [
              "What will the fabricator see?",
              "Gerber and Excellon",
              "Overlay copper and drill files. Check that holes land in the pads.",
            ],
            [
              "Will it fit the enclosure?",
              "STEP, STL or glTF",
              "Check connector clearance and board height. Look for missing component bodies.",
            ],
            [
              "How is it wired?",
              "PDF and KiCad netlist",
              "Follow a signal on the drawing and compare the pins grouped on its net.",
            ],
            [
              "Can I edit the layout?",
              "KiCad project",
              "Open the board and inspect tracks, zones and footprints before editing.",
            ],
          ]}
        />
        <p>
          Other listed profiles include EAGLE/Fusion, EasyEDA Pro, PADS,
          OrCAD/Specctra DSN, HyperLynx, IDF, IPC-D-356, IPC-2581, ODB++,
          GenCAD, DXF, SVG, SPICE and EDA42 projects. Check the specific input
          and output pair before planning a migration.
        </p>
      </Panel>
      <Panel id="limits" title="What a format name can hide">
        <p>
          The homepage lists more destinations than the converter can fully
          write. Read the{" "}
          <a href="https://pcbx.tools/capabilities.json">
            individual profile notes
          </a>{" "}
          and the job’s list of preserved and lost features before downloading.
        </p>
        <Specs
          rows={[
            [
              "KiCad",
              "The board writer is experimental. Inspect the result in KiCad.",
            ],
            [
              "Altium documents",
              "The writer lacks a complete native model. Conversion from other format families is disabled.",
            ],
            [
              "Allegro",
              "Exchange uses Specctra DSN. PCBX cannot write a native .brd file.",
            ],
            [
              "Xpedition HKP",
              "Native database writing is unavailable. On import, PCBX does not extract native board geometry.",
            ],
          ]}
        />
      </Panel>
      <Panel id="checks" title="Check the conversion before fabrication">
        <ol>
          <li>
            Keep the original project intact. Upload a copy only if you can
            share it.
          </li>
          <li>
            Read the limitations before download. Stop if a required layer or
            feature is missing.
          </li>
          <li>
            Open the result in the destination editor. Run electrical rules
            checks (ERC) on the schematic and design rules checks (DRC) on the
            board.
          </li>
          <li>
            Compare nets and layer order with the original. Trace that supply
            pin again, then inspect the outline and drill alignment before
            sending files to a fabricator.
          </li>
        </ol>
        <p>
          A completed job or a downloadable ZIP certifies neither CAD accuracy
          nor readiness for fabrication.
        </p>
      </Panel>
      <Panel id="automation" title="Automate a conversion">
        <p>
          With the <a href="https://pcbx.tools/developers">REST API</a>, submit
          a job with <code>POST /jobs</code>, poll its status and download the
          result. For a Model Context Protocol (MCP) client, use Streamable HTTP
          at <code>https://pcbx.tools/mcp</code>. Treat job links in agent logs
          as private.
        </p>
        <p>
          Guests share two actions per UTC day across both interfaces.
          Conversion, translation and printing or publishing count toward that
          limit. Registration provides access to a free key.
        </p>
        <CardGrid
          compact
          items={[
            {
              href: "https://pcbx.tools/openapi.json",
              title: "OpenAPI specification",
            },
            { href: "https://pcbx.tools/mcp.md", title: "MCP setup" },
            {
              href: "https://pcbx.tools/llms.txt",
              title: "Agent documentation",
            },
            { href: "/mcp", title: "ShipAtoms MCP" },
            {
              href: "/compare/ai-schematic-generators",
              title: "Compare schematic generators",
            },
            { href: "/software/esphub", title: "ESP32 firmware with EspHub" },
            { href: "/blog/kicad-mcp", title: "Using MCP with KiCad" },
          ]}
        />
      </Panel>
      <Questions
        items={[
          [
            "Can I run PCBX locally?",
            "The homepage mentions a command-line interface, but we found no CLI download or instructions. Assume the documented workflows require a server upload.",
          ],
          [
            "Which other services does PCBX mention?",
            "PCBX names EDA42 as a browser editor and also lists gerber.tools, bomprice.com and pcb.market.",
          ],
        ]}
      />
      <Connections href="/software/pcbx" />
    </article>
  );
}
