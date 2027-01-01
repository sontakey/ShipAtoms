import { PillarBacklink } from "@/components/PillarBacklink";
import { LeadersLink } from "@/components/LeadersLink";
import { CollectionHighlights } from "@/components/CollectionHighlights";
import { ActionLink } from "@/components/ShellKit";
import { pageInfo, base } from "@/lib";
import { hub, learn } from "@/lib/physical-ai";
import entries from "@/data/physical-ai.json";
import { Schema } from "@/components/Schema";
import { PageHero, Breadcrumb, SectionNav } from "@/components/PageKit";
import { SignalLoop } from "@/components/RobotLab";
import { deviceProjects } from "@/lib/physical-projects";
import { CardGrid, SectionHeading } from "@/components/LibraryKit";
import Directory from "./Directory";
export const metadata = pageInfo(hub);
export default function Hub() {
  return (<>
    <>
      <Schema
        path={hub}
        objects={[
          {
            "@type": "ItemList",
            name: "Physical AI directory",
            itemListElement: entries.map((x, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: x.name,
              url: base + x.href,
            })),
          },
        ]}
      />
      <Breadcrumb>Physical AI</Breadcrumb>
      <PageHero
        art="abstract"
        summary="Physical AI senses the real world, makes decisions and acts. Learn to build these devices with vibe manufacturing, from a design in chat to a robot that moves."
        details={
          <>
            <div className="pa-actions">
              <ActionLink className="pa-primary" href={learn}>
                Build your first robot <span>→</span>
              </ActionLink>
              <a href="#directory">Browse {entries.length} resources</a>
            </div>
            <SignalLoop />
          </>
        }
      >
        Physical AI
      </PageHero>
      <SectionNav label="Physical AI">
        <a href="/collections/ai-drones-rovers">Drones &amp; rovers</a>
        <a href="/pcb-tools">PCB tools</a>
        <a href="/software/solidcraft">CAD</a>
        <a href="/additive-manufacturing">3D printing</a>
        <a href="/blueprint">Hardware Blueprint</a>
        <a href="/build-finder">Build Finder</a>
        <a href="/collections/voice-assistants">Voice assistants</a>
        <a href="/collections/ai-underwater-robots">Underwater robots</a>
        <a href="/collections/ai-precision-agriculture">Crop monitoring</a>
        <a href="/collections/ai-audio-dsp">Audio &amp; DSP</a>
        <a href="/collections/ai-3d-printing">3D printing</a>
        <a href="/collections/open-biosignal-ai">Biosignals</a>
        <a href="/collections/open-wearables">Wearables</a>
        <a href="/vibe-manufacturing">Vibe manufacturing</a>
      </SectionNav>
      <CollectionHighlights group="physical-ai" category="physical-ai" />
      <Directory catalog={deviceProjects()} />
      <SectionHeading>Choose a first experiment</SectionHeading>
      <div className="pa-photos">
        <CardGrid
          items={[
            {
              href: "/products/pollen-robotics-reachy-mini",
              image: "/products/reachy-mini-cutout.webp",
              title: "Follow a face",
              description: "Use a camera to steer Reachy Mini’s gaze.",
            },
            {
              href: "/products/m5stack-stackchan",
              image: "/products/m5stack-stackchan.webp",
              title: "Change an expression",
              description: "Make StackChan react before enabling its motors.",
            },
            {
              href: "/microduck",
              image: "/products/pollen-robotics-microduck.webp",
              title: "Balance a biped",
              description:
                "Try Microduck poses and inspect the walking build pack.",
            },
          ]}
        />
      </div>
      <p className="pa-credit">
        Official hardware references from Pollen Robotics and M5Stack.
      </p>
    </>
  <PillarBacklink path="/physical-ai" /><LeadersLink from="/physical-ai" /></>);
}
