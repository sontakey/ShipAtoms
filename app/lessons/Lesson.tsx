import ShareBar from "@/components/ShareBar";
import { Purchase } from "@/components/Purchase";
import { products } from "@/lib/bench";
import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { CardGrid } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { index } from "@/lib";
import { sceneFor } from "@/lib/sceneFor";
import "./lesson.css";
const robots = {
  microduck: "pollen-robotics-microduck",
  stackchan: "m5stack-stackchan",
};
export default function Lesson({
  robot,
  children,
}: {
  robot?: keyof typeof robots;
  children?: React.ReactNode;
}) {
  const path = robot ? "/lessons/" + robot : "/lessons";
  return (
    <CollectionPage path={path}>
      <SectionNav label="Hardware lessons">
        {robot && <a href="/lessons">All lessons</a>}
        {robot === "microduck" && (
          <>
            <a href="#servo">Servo map</a>
            <a href="#gait">Gait</a>
            <a href="#sequence">Sequence</a>
          </>
        )}
        {robot === "stackchan" && (
          <>
            <a href="#face">Face editor</a>
            <a href="#sketch">Arduino sketch</a>
          </>
        )}
        {robot !== "microduck" && <a href="/lessons/microduck">Microduck</a>}
        {robot !== "stackchan" && <a href="/lessons/stackchan">StackChan</a>}
        {robot && <a href={"/products/" + robots[robot]}>Hardware guide</a>}
        <a href="/showcase">Hardware studio</a>
      </SectionNav>
      <Schema path={path} />
      {robot && <ShareBar title={robot === "microduck" ? "Microduck lesson" : "StackChan lesson"} />}{children || (
        <div className="lesson-cards">
          <CardGrid
            eagerCount={2}
            items={Object.entries(robots).map(([key, slug]) => {
              const href = "/lessons/" + key,
                page = index.get(href)!;
              return {
                href,
                title: page.name,
                description: page.summary,
                photoArt: sceneFor(href),
                image: "/products/" + slug + ".webp",
                meta: "Official hardware reference",
              };
            })}
          />
        </div>
      )}
    {robot && <Purchase boards={products.filter(p => p.slug === robots[robot])} />}
    </CollectionPage>
  );
}
