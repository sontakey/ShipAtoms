import { PillarBacklink } from "@/components/PillarBacklink";
import { ReadingLayout } from "@/components/ReadingKit";
import { Schema } from "@/components/Schema";
import { ActionLink } from "@/components/ShellKit";
import { Connections } from "@/components/Connections";
import { PageHero, Breadcrumb, SectionNav } from "@/components/PageKit";
import { Panel, Specs, Questions, CardGrid } from "@/components/LibraryKit";
import { Table } from "@/components/Table";
import { index, pageInfo } from "@/lib";
import { Icon } from "@/components/Icon";

export const metadata = pageInfo("/software/solidcraft");

export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/software/solidcraft" />
    </>
  );
}

function Page() {
  return (
    <article className="wrap blockpad illustrated">
      <Schema path="/software/solidcraft" />
      <Breadcrumb parent={["/catalog", "Catalog"]}>SolidCraft</Breadcrumb>
      <PageHero
        detail
        image="/card-media/solidcraft.webp"
        art="featured-software"
        summary={index.get("/software/solidcraft")!.summary}
        details={
          <div className="lead-actions">
            <ActionLink primary href="https://docs.solidcraft.io/">
              <Icon kind="docs" />
              Docs
            </ActionLink>
            <ActionLink href="https://solidcraft.io/">
              <Icon kind="website" />
              Website
            </ActionLink>
            <ActionLink href="https://github.com/tangency-labs/solidcraft">
              <Icon kind="github" />
              GitHub
            </ActionLink>
          </div>
        }
      >
        SolidCraft
      </PageHero>

      <ReadingLayout
        items={[
          ["overview", "Overview"],
          ["enclosure", "Enclosure"],
          ["formats", "File formats"],
          ["automation", "Automation"],
          ["limits", "Checks"],
          ["cad", "Related tools"],
        ]}
      >
        <Panel id="overview" title="What makes a design parametric?">
          <p>
            Imagine your circuit board gets 4 mm wider. In a parametric design,
            you can name the inside width of the case and use it to position the
            walls. Change that one number and the features tied to it move
            together. Constraints are rules that keep edges parallel or holes
            centered as the dimensions change.
          </p>
          <p>
            SolidCraft is a free, open-source 3D computer-aided design (CAD)
            tool from{" "}
            <a href="https://github.com/tangency-labs">Tangency Labs</a>. You
            can edit sketches and revisit individual steps in the feature
            history.
          </p>
          <Specs
            rows={[
              ["Platforms", "Windows, macOS, Linux and the browser"],
              [
                "Stable release",
                "v0.75.0 on December 27, 2026. Releases are frequent before 1.0.",
              ],
              [
                "GitHub on December 27, 2026",
                "Rust, 23,226 stars and 3,426 forks",
              ],
              [
                "Code license",
                "MIT OR Apache-2.0. Both files are present even though GitHub detects Apache-2.0. Brand artwork has separate terms.",
              ],
            ]}
          />
        </Panel>
        <Panel
          id="enclosure"
          title="Sketch a case that can grow with the board"
        >
          <p>
            Try an open tray in the{" "}
            <a href="https://app.solidcraft.io/">browser editor</a>. These
            example dimensions leave room to experiment. Measure your board and
            connectors before choosing the final clearances.
          </p>
          <Table
            stackOnMobile
            headers={["Step", "What to do", "What to check"]}
            rows={[
              [
                "1. Sketch",
                "Draw two centered rectangles for the outer rim and inner opening.",
                "Keep the long edges horizontal and the short edges vertical.",
              ],
              [
                "2. Constrain",
                "Set the opening to 60 mm long and name its 40 mm width insideWidth. Constrain the gap to 2 mm on each side.",
                "The outside measures 64 by 44 mm.",
              ],
              [
                "3. Extrude",
                "Extrude both regions together by 2 mm for the floor. Extrude the rim another 12 mm for the walls.",
                "The tray is 14 mm tall with a solid base.",
              ],
              [
                "4. Resize",
                "Change insideWidth from 40 to 44 mm.",
                "The outside width should grow to 48 mm. Both walls should still be 2 mm thick.",
              ],
              [
                "5. Export",
                "Save the .sc design, then export STEP for another CAD tool or 3MF for printing.",
                "Reopen the export and measure the opening before you make the part.",
              ],
            ]}
          />
        </Panel>
        <Panel id="formats" title="Which file should you hand off?">
          <p>
            Keep the original <code>.sc</code> file for future edits.
            Interchange formats preserve different parts of a design. Check what
            survived the transfer before discarding any working files.
          </p>
          <Specs
            rows={[
              [
                "CAD exchange",
                "Import or export STEP and IGES. For a case with a lid, use assembly joints and motion studies to check how it opens. Check interference and review the bill of materials.",
              ],
              [
                "3D printing",
                "Export STL or 3MF. On desktop, Send to Slicer saves selected bodies as 3MF and opens an installed slicer.",
              ],
              [
                "Fabrication",
                "Export a sheet metal flat pattern as DXF or a 2D drawing as PDF, SVG, PNG or DXF.",
              ],
              ["Other mesh exports", "OBJ and glTF"],
            ]}
          />
        </Panel>
        <Panel id="automation" title="Choose how to work">
          <p>
            <strong>Graphical editor (GUI).</strong> Start here to sketch the
            tray and inspect corners, wall thickness and connector access from
            several angles.
          </p>
          <p>
            <strong>Command line (CLI).</strong> Use the headless{" "}
            <code>solidcraft-cli</code> for repeatable work without opening the
            editor. The{" "}
            <a href="/projects/mfranzon--print3d">mfranzon/print3d</a> tool can
            use it as an optional CAD engine through{" "}
            <code style={{ overflowWrap: "anywhere" }}>SOLIDCRAFT_CLI_BIN</code>
            . Blender remains the default.
          </p>
          <p>
            <strong>Model Context Protocol (MCP).</strong> To connect an
            assistant locally, run <code>uvx solidcraft mcp</code>. Choose auto
            mode, bridge to the desktop app or run headless. Streamable HTTP is
            also available on the local loopback interface. SolidCraft does not
            host a cloud MCP service.
          </p>
        </Panel>
        <Panel id="limits" title="Check the model before manufacturing">
          <p>
            SolidCraft is provided as is. Geometry can be wrong. Verify
            dimensions, fit and clearances independently before relying on a
            result for manufacturing or safety.
          </p>
          <Specs
            rows={[
              [
                "Corner blends",
                "G2 fillets require a straight edge between two planar faces.",
              ],
              [
                "Repeated shelling",
                "After shelling an already shelled body, you cannot identify faces individually.",
              ],
              [
                "Contact checks",
                "The check uses tessellated bodies, which approximate surfaces with small flat facets. Verify tight fits separately.",
              ],
            ]}
          />
        </Panel>
        <Questions
          items={[
            [
              "Why does the documentation introduction differ from the app?",
              "The introduction still lists only Windows and Linux and defers surfaces, drawings, CAM and simulation. The current README, roadmap and homepage include macOS, surfaces and drawings. Computer-aided manufacturing (CAM) is still planned for the CamCraft workspace.",
            ],
            [
              "Is SolidCraft affiliated with other CAD vendors?",
              "SolidCraft is independent of Autodesk, Dassault Systemes, PTC and other CAD vendors.",
            ],
          ]}
        />
        <Panel id="cad" title="Try the same tray in code">
          <p>
            In build123d, CadQuery or OpenSCAD, express the same rule in code.
            Set the outer width to the inside width plus twice the wall
            thickness. Compare changing that variable in a script with editing a
            sketch constraint in SolidCraft.
          </p>
          <CardGrid
            compact
            items={[
              { href: "/projects/build123d--build123d", title: "build123d" },
              { href: "/projects/cadquery--cadquery", title: "CadQuery" },
              { href: "/projects/openscad--openscad", title: "OpenSCAD" },
              { href: "/software/wrong-nebula--sculta", title: "Sculta" },
            ]}
          />
        </Panel>
        <Connections embedded href="/software/solidcraft" />
        <SectionNav label="SolidCraft guide">
          <a href="/physical-ai">Physical AI</a>
        </SectionNav>
      </ReadingLayout>
    </article>
  );
}
