import { PillarBacklink } from "@/components/PillarBacklink";
import { ReadingLayout } from "@/components/ReadingKit";
import { Schema } from "@/components/Schema";
import { ActionLink } from "@/components/ShellKit";
import { PageHero, Breadcrumb } from "@/components/PageKit";
import { Panel, CardGrid } from "@/components/LibraryKit";
import { index, pageInfo } from "@/lib";

const path = "/software/electronic-parts-3d";
const repo = "https://github.com/sin1n24/electronic-parts-3d";
const site = "https://sin1.studio/electronic-parts-3d/";
export const metadata = pageInfo(path);

export default function Page() {
  return (
    <>
      <article className="wrap blockpad illustrated">
        <Schema path={path} />
        <Breadcrumb parent={["/software", "Software"]}>
          Electronic Parts 3D
        </Breadcrumb>
        <PageHero
          detail
          image="/card-media/electronic-parts-3d.webp"
          art="featured-software"
          summary={index.get(path)!.summary}
          details={
            <div className="lead-actions">
              <ActionLink primary href={site + "en/"}>
                Search the catalog
              </ActionLink>
              <ActionLink href={site}>Showcase</ActionLink>
              <ActionLink href={repo}>GitHub</ActionLink>
            </div>
          }
        >
          Electronic Parts 3D
        </PageHero>
        <p>
          Image from{" "}
          <a href={repo}>Electronic Parts 3D Library by sin1’s studio</a> under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        </p>
        <ReadingLayout
          items={[
            ["files", "Find a model"],
            ["fit", "Check the fit"],
            ["rights", "Licenses"],
            ["tools", "Local tools"],
            ["next", "Related guides"],
          ]}
        >
          <Panel id="files" title="Which file should you download?">
            <p>
              Search by name, model number or Akizuki code. Rotate the part in
              your browser and compare the ports and mounting holes with your
              board. The free catalog held 514 parts on December 31, 2026
              (version 1.18.1).
            </p>
            <p>
              Choose STEP when available. In computer-aided design (CAD)
              software you can select a flat face or the center of a round hole
              to position the part precisely. The 252 parts drawn from public
              datasheets and some of sin1’s own designs include STEP.
            </p>
            <p>
              Vendor models, including the 64 M5Stack parts, come as STL and
              color 3MF meshes here. Use these triangle surfaces to see where a
              board might hit the lid. Check the imported width in millimeters
              against the drawing.
            </p>
          </Panel>
          <Panel id="fit" title="Will the USB cable go all the way in?">
            <p>
              Start with the case floor. Import the part as a separate component
              and align the mounting holes with the screw posts. For datasheet
              models, Z = 0 is the mounting surface. Pins point toward negative
              Z and the front faces negative Y.
            </p>
            <p>
              Project the socket outline onto the case wall. Now measure the
              widest part of the plug that needs to enter the opening. For
              example, a 12 mm plug centered in a 13 mm opening leaves just 0.5
              mm per side. Check that the plug seats fully before its shoulder
              hits the wall.
            </p>
            <p>
              The models show the part at actual size. Add clearance yourself.
              Print a short section of wall with the nearest support, then try
              the real board and cable before printing the whole case.
            </p>
            <p>
              This unofficial library has no manufacturer affiliation. Most
              models have yet to be checked against physical parts. For
              datasheet models, grade A uses drawings for the main dimensions. B
              includes some measurements read off a drawing or estimated. C
              means important dimensions were estimated. Measure those first.
            </p>
          </Panel>
          <Panel id="rights" title="Which license applies?">
            <p>
              Keep the license and attribution with each download. Datasheet
              models and sin1’s seven boards and kits use CC BY 4.0, except
              mega2560, which uses CC BY-SA 4.0. NodeMCU draws on MIT-licensed
              board drawings.
            </p>
            <p>
              M5Stack (64, copyright 2021 M5Stack), Adafruit (70) and LILYGO (2)
              use MIT. Waveshare (20) and SO-ARM100 (1) use Apache-2.0.
              Espressif (35), Arduino (30) and KiCad (33) use CC BY-SA 4.0. The
              KiCad library exception applies to the KiCad files.
            </p>
          </Panel>
          <Panel id="tools" title="Look up mounting holes locally">
            <p>
              With Node.js 20 or later, you can run the optional{" "}
              <a href={site + "llms.txt"}>Model Context Protocol server</a>{" "}
              locally without an account. Its four read-only tools are{" "}
              <code>search_parts</code>, <code>get_part</code>,{" "}
              <code>get_holes</code> and <code>get_files</code>. The server code
              uses MIT. Use it for mechanical layout. It cannot generate circuit
              board footprints or wire a circuit.
            </p>
          </Panel>
          <Panel id="next" title="Design the rest of the case">
            <CardGrid
              compact
              items={[
                { href: "/directory/body", title: "CAD and enclosures" },
                {
                  href: "/platforms/m5stack",
                  title: "M5Stack boards and projects",
                },
                {
                  href: "/blog/3d-printed-enclosure",
                  title: "Test an enclosure",
                },
                {
                  href: "/blog/text-to-cad",
                  title: "AI CAD with a board model",
                },
                {
                  href: "/additive-manufacturing",
                  title: "3D printing resources",
                },
                {
                  href: "/discoveries/sin1n24--electronic-parts-3d",
                  title: "Original project discovery",
                },
              ]}
            />
          </Panel>
        </ReadingLayout>
      </article>
      <PillarBacklink path={path} />
    </>
  );
}
