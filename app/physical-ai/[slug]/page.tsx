import { ReadingLayout } from "@/components/ReadingKit";
import { ShareKit } from "@/components/ShareKit";
import { droneLinks } from "@/lib/drone-links";
import { ActionLink } from "@/components/ShellKit";
import { Checklist, KnowledgeCheck, RobotScene } from "@/components/RobotLab";
import { media, ResourceMedia } from "../Media";
import lessons from "@/data/physical-lessons.json";
import { Mark, stage } from "../Signals";
import { base, pageInfo } from "@/lib";
import { hub, learn, guides } from "@/lib/physical-ai";
import entries from "@/data/physical-ai.json";
import { Schema } from "@/components/Schema";
import { PageHero, Breadcrumb, SectionNav } from "@/components/PageKit";
import {
  CardGrid,
  Panel,
  Specs,
  SectionHeading,
  DetailLayout,
} from "@/components/LibraryKit";
import { Copy } from "@/components/Copy";
const stages = {
  sense: [
    "Sense",
    "Start with the readings or recordings. Check what each value means before using it to make decisions.",
    "/physical-ai?type=Sensor#directory",
    "Explore sensors",
  ],
  think: [
    "Think",
    "Use a recorded example to check the decision your program makes. Compare it with the expected action before connecting a motor.",
    "/physical-ai?type=Dataset#directory",
    "Find practice data",
  ],
  make: [
    "Build",
    "Use the design to check fit and joint clearance before assembling a powered mechanism.",
    "/physical-ai/learn#step-3",
    "Design the board and body",
  ],
  test: [
    "Simulate",
    "Use a virtual trial to find collisions and bad assumptions before testing the same motion on hardware.",
    "/physical-ai/learn#step-5",
    "Plan a simulation",
  ],
  act: [
    "Act",
    "Trace a command from the program to the device. Check that a stop request takes priority over new movement.",
    "/physical-ai/learn#step-7",
    "Plan a safe deployment",
  ],
};
export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  return pageInfo(hub + "/" + (await params).slug);
}
export default async function Guide({ params }: Props) {
  const { slug } = await params;
  const x = guides.find((v) => v.slug === slug)!;
  const [intro, setup] = lessons[slug as keyof typeof lessons];
  const [phase, context, url, label] = stages[stage(x.type)];
  const score = (v: typeof x) =>
    v.hardware.filter((tag) => x.hardware.includes(tag)).length * 2 +
    Number(v.type === x.type);
  const peers = entries
    .filter((v) => v !== x && v.href !== x.href && score(v))
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3);
  const prompt =
    "Help me learn " +
    x.name +
    " using " +
    x.source +
    ". " +
    x.summary +
    " " +
    x.exercise +
    " Start with a simulation or a disconnected bench test. Cite the exact source revision, identify missing inputs and define a pass condition and a safe stop. Do not invent wiring or limits.";
  return (
    <>
      <Schema
        path={x.href}
        objects={[
          {
            "@type": "LearningResource",
            name: x.name,
            url: base + x.href,
            description: x.summary,
            educationalLevel: x.difficulty,
            isBasedOn: x.source,
          },
        ]}
      />
      <Breadcrumb parent={[hub, "Physical AI"]}>{x.name}</Breadcrumb>
      <PageHero
        detail
        art={
          /model|Dataset|Simulator/.test(x.type)
            ? "research"
            : /Actuator|Sensor|Control/.test(x.type)
              ? "platforms"
              : "featured-hero"
        }
        summary={intro}
        details={
          <>
            <div className="pa-actions">
              <ActionLink primary className="pa-primary" href="#experiment">
                Try the experiment <span>→</span>
              </ActionLink>
              <small>
                {x.type} · {x.difficulty}
              </small>
            </div>
            {media(slug, x.type).ref ? (
              <div className="pa-loop">
                <ResourceMedia {...x} priority />
              </div>
            ) : (
              <RobotScene art={media(slug, x.type).art} />
            )}
          </>
        }
      >
        {x.name}
      </PageHero>

      <ReadingLayout
        items={[
          ["start", "Get started"],
          ["experiment", "First experiment"],
          ["reference", "Reference"],
          ["more", "Continue building"],
        ]}
      >
        <DetailLayout
          aside={
            <Panel id="reference" title="Reference">
              <Specs
                rows={[
                  ["Setup", x.hardware.join(" · ")],
                  ["Access", x.openness.join(" · ")],
                  ["Terms", x.license],
                  [
                    "Source",
                    <a key="source" href={x.source}>
                      {new URL(x.source).hostname} / {x.name}
                    </a>,
                  ],
                ]}
              />
              <p>
                Terms apply to repository code unless specified. Confirm
                separate rights for designs, weights and recordings.
              </p>
            </Panel>
          }
        >
          <div>
            <Panel id="start" title="What you can try">
              <p>{x.summary}</p>
              <div className="pa-phase">
                <Mark type={x.type} />
                <div>
                  <strong>{phase}</strong>
                  <p>{context}</p>
                  <a href={url}>{label} →</a>
                </div>
              </div>
              <h3>Before you start</h3>
              <p>{setup}</p>
            </Panel>
            <Panel id="experiment" title="First experiment">
              <p>{x.exercise}</p>
              <p>{x.check}</p>
              <Checklist
                id={slug}
                tasks={[
                  "Check the source revision and setup",
                  "Run the experiment with motion isolated",
                  "Record the result and the stop condition",
                ]}
              />
              <KnowledgeCheck phase={stage(x.type)} />
              <blockquote>{prompt}</blockquote>
              <Copy label="Copy experiment prompt" value={prompt} />
            </Panel>
          </div>
        </DetailLayout>
        <SectionHeading id="more">Continue building</SectionHeading>
        <CardGrid
          items={[
            ...x.hardware.slice(0, 2).map((tag) => ({
              title: tag + " projects",
              href: hub + "?hardware=" + encodeURIComponent(tag) + "#directory",
            })),
            ...entries
              .filter(
                (v) =>
                  [
                    "mujoco",
                    "lerobot",
                    "solidcraft",
                    "smolvla-base",
                    "lekiwi",
                  ].includes(v.slug) &&
                  v.slug !== slug &&
                  !peers.includes(v),
              )
              .map((v) => ({
                title: v.name,
                href: v.href,
                description: v.summary,
              })),
            ...peers.map((v) => ({
              title: v.name,
              href: v.href,
              description: v.summary,
            })),
            {
              title: "Hardware Blueprint",
              href: "/blueprint",
              description:
                "Turn your constraints into a parts and test checklist.",
            },
          ]}
        />
        <div className="wrap">
          <ShareKit slug={slug} />
        </div>
        <SectionNav label="Build resources">
          {droneLinks.has(x.href) && (
            <a href="/collections/ai-drones-rovers">Drones &amp; rovers</a>
          )}
          <a href={x.source}>Official reference</a>
          <a href={learn}>Beginner path</a>
          <a href={hub + "?type=" + encodeURIComponent(x.type) + "#directory"}>
            All {x.type.toLowerCase()} resources
          </a>
        </SectionNav>
      </ReadingLayout>
    </>
  );
}
