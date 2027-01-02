import { Schema } from "@/components/Schema";
import { index, pageInfo } from "@/lib";
import { PageHero, Breadcrumb, SectionNav } from "@/components/PageKit";
import { PillarBacklink } from "@/components/PillarBacklink";
import Studio from "./Studio";
import "./studio.css";
const path = "/tools/pcb-art-studio",
  url = "https://shipatoms.com" + path;
export const metadata = pageInfo(path);
const guide = "/guides/pcb-art";
const links = [
  ["/pcb-art/marketplace", "PCB Art Marketplace"],
  [guide, "PCB art guide"],
  ...[
    ["business-cards", "Business cards"],
    ["wall-art", "Wall art"],
    ["badges", "Badges"],
    ["backlit-lamps", "Backlit lamps"],
    ["kicad", "KiCad"],
  ].map(([slug, name]) => [guide + "/" + slug, name]),
  ["/tools/pcb-art", "Quick converter"],
];
export default function Page() {
  return (
    <>
      <div className="wrap pcbStudio">
        <Schema path={path} />
        <Breadcrumb parent={["/pcb-tools", "PCB tools"]}>Art studio</Breadcrumb>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "HowTo",
                name: "Make PCB art from an image",
                step: [
                  "Remix a starter or upload your artwork.",
                  "Crop the image, adjust contrast and add lettering.",
                  "Choose the solder mask and map highlights to ink or metal.",
                  "Choose a board shape, thickness and finish.",
                  "Preview the board in 3D and inspect the layers.",
                  "Check the Gerber ZIP, then upload it to a fabricator.",
                ].map((text) => ({ "@type": "HowToStep", text })),
              },
            ]),
          }}
        />
        <Studio>
          <PageHero
            art="featured-software"
            summary="Turn your artwork into copper, ink and light."
          >
            PCB Art Studio
          </PageHero>
        </Studio>
        <section id="layers" className="pcbLearn">
          <a className="pcbGuideJump" href="#studio">
            Back to the studio
          </a>
          <h2>How PCB Art Works</h2>
          <p>
            A circuit board uses materials as colors. Read your image from
            shadow to highlight.
          </p>
          <dl>
            {[
              [
                "Bare soldermask",
                "The flat protective color sits directly over the fiberglass board.",
              ],
              [
                "Covered copper",
                "A thin metal step under the mask catches light without exposing metal.",
              ],
              [
                "Exposed copper",
                "An opening reveals the finish. ENIG deposits nickel and immersion gold. Lead-free HASL levels molten solder into a silver surface.",
              ],
              [
                "Silkscreen",
                "Printed ink draws labels and bright details. White boards use black ink.",
              ],
              [
                "Bare FR-4",
                "Removing copper and mask on both faces lets light diffuse through the glass and resin. Ask for translucent stock.",
              ],
            ].map(([name, info]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{info}</dd>
              </div>
            ))}
          </dl>
          <SectionNav label="More PCB art resources">
            {links
              .filter(([href]) => index.has(href))
              .map(([href, name]) => (
                <a key={href} href={href}>
                  {name}
                </a>
              ))}
            <a href="/submit">Submit your board to the gallery</a>
            <a href="/advertise">Sponsor this tool</a>
          </SectionNav>
        </section>
      </div>
      <PillarBacklink path={path} />
    </>
  );
}
