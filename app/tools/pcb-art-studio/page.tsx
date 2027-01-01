import { Schema } from "@/components/Schema";
import { index, pageInfo } from "@/lib";
import { PageHero, Breadcrumb } from "@/components/PageKit";
import { PillarBacklink } from "@/components/PillarBacklink";
import Studio from "./Studio";
import "./studio.css";
const path = "/tools/pcb-art-studio",
  url = "https://shipatoms.com" + path;
export const metadata = pageInfo(path);
const guide = "/guides/pcb-art";
const links = [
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
        <PageHero
          art="featured-software"
          summary="Turn an image into copper, soldermask and ink. Preview the physical layers and download fabrication files in your browser."
        >
          PCB Art Studio
        </PageHero>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "SoftwareApplication",
                url,
                name: "PCB Art Studio",
                applicationCategory: "UtilitiesApplication",
                operatingSystem: "Any",
                isAccessibleForFree: true,
              },
              {
                "@context": "https://schema.org",
                "@type": "HowTo",
                name: "Make PCB art from an image",
                step: [
                  "Select a board outline and thickness.",
                  "Choose a sample or upload an image.",
                  "Map brightness to physical layers and inspect the preview.",
                  "Resolve fabrication errors and download the Gerber ZIP.",
                  "Upload the ZIP to a fabricator and confirm the settings.",
                ].map((text) => ({ "@type": "HowToStep", text })),
              },
            ]),
          }}
        />
        <Studio />
        <section id="layers" className="pcbLearn">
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
          <div className="pcbRow">
            {links
              .filter(([href]) => index.has(href))
              .map(([href, name]) => (
                <a key={href} href={href}>
                  {name}
                </a>
              ))}
            <a href="/submit">Submit your board to the gallery</a>
            <a href="/advertise">Sponsor this tool</a>
          </div>
        </section>
      </div>
      <PillarBacklink path={path} />
    </>
  );
}
