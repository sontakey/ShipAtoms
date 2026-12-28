import { pageInfo, base } from "@/lib";
import { hub, learn, physicalPages } from "@/lib/physical-ai";
import entries from "@/data/physical-ai.json";
import { Schema } from "@/components/Schema";
import { PageHero, Breadcrumb, SectionNav } from "@/components/PageKit";
import { CardGrid, LearningCTA, SectionHeading } from "@/components/LibraryKit";
import Directory from "./Directory";
export const metadata = pageInfo(hub);
export default function Hub() {
  return (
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
      <PageHero art="featured-robots" summary={physicalPages[0].summary}>
        Physical AI
      </PageHero>
      <SectionNav label="Physical AI">
        <a href={learn}>Start building</a>
        <a href="#directory">Browse {entries.length} resources</a>
        <a href="/blueprint">Hardware Blueprint</a>
        <a href="/build-finder">Build Finder</a>
        <a href="/collections/open-wearables">Wearables</a>
        <a href="/vibe-manufacturing">Vibe manufacturing</a>
      </SectionNav>
      <LearningCTA
        href={learn}
        art="featured-hero"
        title="From a chat to a moving robot"
      >
        Vibe manufacturing means describing what you want to make and using AI
        to design and build it. Try an arm, a rover or a walking duck in eight
        steps.
      </LearningCTA>
      <SectionHeading>Choose a first experiment</SectionHeading>
      <CardGrid
        eagerCount={3}
        items={[
          {
            href: "/products/pollen-robotics-reachy-mini",
            image: "/products/pollen-robotics-reachy-mini.webp",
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
      <p>Official hardware references from Pollen Robotics and M5Stack.</p>
      <Directory />
    </>
  );
}
