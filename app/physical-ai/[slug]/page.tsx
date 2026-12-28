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
        art={
          /model|Dataset|Simulator/.test(x.type)
            ? "research"
            : /Actuator|Sensor|Control/.test(x.type)
              ? "platforms"
              : "featured-hero"
        }
        summary={x.summary}
        details={
          <small>
            {x.type} · {x.difficulty}
          </small>
        }
      >
        {x.name}
      </PageHero>
      <SectionNav label="Build resources">
        <a href="#experiment">First experiment</a>
        <a href={x.source}>Official reference</a>
        <a href={learn}>Beginner path</a>
        <a href={hub + "?type=" + encodeURIComponent(x.type) + "#directory"}>
          All {x.type.toLowerCase()} resources
        </a>
      </SectionNav>
      <DetailLayout
        aside={
          <Panel title="Reference">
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
              Terms apply to repository code unless specified. Confirm separate
              rights for designs, weights and recordings.
            </p>
          </Panel>
        }
      >
        <Panel id="experiment" title="First experiment">
          <p>{x.exercise}</p>
          <p>{x.check}</p>
          <blockquote>{prompt}</blockquote>
          <Copy label="Copy experiment prompt" value={prompt} />
        </Panel>
      </DetailLayout>
      <SectionHeading>Continue building</SectionHeading>
      <CardGrid
        items={[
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
    </>
  );
}
