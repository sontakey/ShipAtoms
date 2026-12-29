import { ReadingLayout } from "@/components/ReadingKit";
import { Schema } from "@/components/Schema";
import { ActionLink } from "@/components/ShellKit";
import { Connections } from "@/components/Connections";
import { PageHero, Breadcrumb, SectionNav } from "@/components/PageKit";
import { Panel, Specs, Questions, CardGrid } from "@/components/LibraryKit";
import { Table } from "@/components/Table";
import { index, pageInfo } from "@/lib";
export const metadata = pageInfo("/software/pcbx");
export default function Page() {
  return (
    <article className="wrap blockpad illustrated">
      <Schema path="/software/pcbx" />
      <Breadcrumb parent={["/catalog", "Catalog"]}>PCBX</Breadcrumb>
      <PageHero
        detail
        art="featured-software"
        summary={index.get("/software/pcbx")!.summary}
        details={
          <div className="lead-actions">
            <ActionLink primary href="https://pcbx.tools/">
              Open PCBX
            </ActionLink>
          </div>
        }
      >
        PCBX
      </PageHero>

      <ReadingLayout
        items={[
          ["overview", "Overview"],
          ["exports", "Choose an export"],
          ["limits", "Format limits"],
          ["checks", "Safety checks"],
          ["automation", "Automation"],
        ]}
      >
        <Panel id="overview" title="What can you do with PCBX?">
          <p>
            PCBX is a free online viewer and converter for printed circuit board
            (PCB) layouts and schematics. You can open a design in your browser
            without an account, inspect the board and export files for assembly,
            fabrication or editing. It also reads older projects from Protel,
            P-CAD, OrCAD Layout and EAGLE.
          </p>
          <p>
            <strong>Keep confidential designs offline.</strong> PCBX uploads
            your files to its servers. Anyone with the job link can view,
            download or delete the job. Keep the link private until it expires
            after seven days.
          </p>
          <Specs
            rows={[
              ["Operator", "UAB DANNIE LT, Vilnius, Lithuania"],
              [
                "Source access",
                "PCBX is a hosted service. We found no public source repository or open-source license.",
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
        <Panel id="exports" title="Choose an export">
          <p>
            Choose the output that matches your next step. For assembly, look up
            a part such as C1 in both files. The bill of materials (BOM) tells
            you which part to use, and the pick-and-place file shows where it
            goes.
          </p>
          <Table
            grouped
            stackOnMobile
            headers={["Question", "Try this output", "What to inspect"]}
            rows={[
              [
                "Which parts go where?",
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
        <Panel id="limits" title="Format limits">
          <p>
            PCBX can read some formats that it cannot fully write. Check the{" "}
            <a href="https://pcbx.tools/capabilities.json">
              individual profile notes
            </a>{" "}
            and review which features your job kept or lost before downloading.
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
              Compare nets and layer order with the original. Trace a
              connection, such as the power connector’s supply pin to the first
              capacitor, in both designs. Check the board outline and drill
              alignment.
            </li>
          </ol>
          <p>
            A successful export can still contain errors. Verify the design
            before you send it to a fabricator.
          </p>
        </Panel>
        <Panel id="automation" title="Automate a conversion">
          <p>
            With the <a href="https://pcbx.tools/developers">REST API</a>,
            submit a job with <code>POST /jobs</code>, poll its status and
            download the result. For a Model Context Protocol (MCP) client, use
            Streamable HTTP at <code>https://pcbx.tools/mcp</code>. Treat job
            links in agent logs as private.
          </p>
          <p>
            As a guest, you get two actions per UTC day across the API and MCP
            combined. Conversion, translation and printing or publishing count
            toward that limit. Registered users can get a free key.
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
        <Connections embedded href="/software/pcbx" />
        <SectionNav label="PCBX guide">
          <a href="/pcb-tools">Compare PCB tools</a>
          <a href="/catalog?topic=pcb">PCB catalog</a>
          <a href="/catalog?topic=eda">EDA tools</a>
          <a href="/physical-ai">Physical AI</a>
        </SectionNav>
      </ReadingLayout>
    </article>
  );
}
