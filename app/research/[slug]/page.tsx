import { EditorialDates } from "@/components/EditorialDates";
import { paperUrl } from "@/lib/paper";
import { ActionLink } from "@/components/ShellKit";
import { ReadingLayout } from "@/components/ReadingKit";
import {
  SectionHeading,
  DetailLayout,
  Panel,
  Specs,
  CardGrid,
} from "@/components/LibraryKit";
import { PageHero, Breadcrumb } from "@/components/PageKit";
import { Connections } from "@/components/Connections";
import records from "@/data/research.json";
import { base, pageInfo } from "@/lib";
import { projects } from "@/lib/catalog";
import { owner } from "@/lib/source";
import { Schema } from "@/components/Schema";
const comparisons = [
  ["cadre", "cad-recode"],
  ["mate-cad", "omnicad"],
  ["vista-cad", "cadflow"],
  ["pcbrouteagent", "omnirouting"],
];

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return records.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  return pageInfo("/research/" + (await params).slug);
}
export default async function Entry({ params }: Props) {
  const { slug } = await params,
    r = records.find((x) => x.slug === slug)!,
    cad = r.topic === "CAD",
    path = "/research/" + slug,
    source = paperUrl(r.paper);
  return (
    <article className="study study-page">
      <Schema
        path={path}
        objects={[
          {
            "@type": "Article",
            headline: r.name,
            description: r.summary,
            url: base + path,
            citation: source,
            about: {
              "@type": "ScholarlyArticle",
              "@id": source,
              name: r.title,
              url: source,
              datePublished: r.date,
              author: r.authors.map((name) => ({ "@type": "Person", name })),
            },
          },
        ]}
      />
      <Breadcrumb parent={["/research", "Research"]}>
        {r.topic} / {r.kind}
      </Breadcrumb>
      <PageHero
        detail
        details={
          <div className="lead-actions">
            <EditorialDates path={path} />
            <ActionLink primary href={source}>
              Read paper
            </ActionLink>
            {r.code && <ActionLink href={r.code}>Code</ActionLink>}
          </div>
        }
        image={r.lead?.image}
        caption={r.lead && <a href={r.lead.source}>{r.lead.caption}</a>}
        art="research"
        summary={r.summary}
      >
        {r.name}
      </PageHero>
      <ReadingLayout
        items={[
          ["method", "How it works"],
          ["paper", "Paper details"],
          ["experiment", "Try it"],
          ["more", "Related research"],
          ["sources", "Sources"],
        ]}
      >
        <DetailLayout
          aside={
            <Panel id="paper" title="Paper details">
              <Specs
                rows={[
                  [r.date.length === 4 ? "Publication year" : "First posted on arXiv", r.date],
                  ["Authors", r.authors.join(", ")],
                  ["Paper", <a href={source}>{r.paper.startsWith("https") ? "Proceedings" : r.paper}</a>],
                ]}
              />
            </Panel>
          }
        >
          <Panel id="method" title="How it works">
            <p>{r.method}</p>
            <h3>What the evidence covers</h3>
            <p>{r.limits}</p>
          </Panel>
        </DetailLayout>
        <Panel id="experiment" title="Try it at the bench" art="research">
          <p>{r.check}</p>
          <p>{r.exercise}</p>
          {slug === "toward-intelligent-wearables" && (
            <p>
              <a href="/collections/open-wearables?q=Taiting+Lu">Compare the ring designs</a> or explore how moving a sensor to the ear or head changes what it can measure.
            </p>
          )}
          {slug === "toward-intelligent-wearables" && (
            <ul>
              <li><a href="https://doi.org/10.1145/3614438">EARFace</a> measures ear canal acoustics. <a href="https://proceedings.iclr.cc/paper_files/paper/2026/file/3a5abb38fcb597bff82f481c8f1fedca-Paper-Conference.pdf">Beyond Hearing</a> uses NeuroBuds electrodes to record electrical activity.</li>
              <li><a href="https://doi.org/10.1145/3772318.3790774">Toward Scalable ASL Education</a> and <a href="https://doi.org/10.1109/FG67764.2026.11556962">EgoSSA</a> use a head-mounted stereo camera to study signing.</li>
              <li><a href="https://doi.org/10.1145/3831968">PPG as a Bridge</a> compares pulse signals across devices.</li>
            </ul>
          )}
          <h3>Related tools and maintainers</h3>
          <ul className="study-tools">
          {r.projects.map((slug) => {
            const p = projects.find((x) => x.slug === slug)!;
            return (
              <li key={slug}>
                <a href={"/projects/" + slug}>{p.name}</a> ·{" "}
                <a href={"/authors/" + owner(p)}>{owner(p)}</a>
                <br />
                {p.summary}
              </li>
            );
          })}
          </ul>
          {cad ? (
            <p>
              <a href="/blog/text-to-cad">Text to CAD guide</a> ·{" "}
              <a href="/blog/ai-cad-benchmarks-beyond-single-parts">AI CAD benchmarks</a> ·{" "}
              <a href="/blog/3d-printed-enclosure">Design an enclosure</a>
            </p>
          ) : (
            <p>
              <a href="/blog/prompt-to-pcb-design">Prompt to PCB guide</a> ·{" "}
              <a href="/blog/ai-pcb-design-tools">Compare PCB tools</a>
            </p>
          )}
        </Panel>
        <section>
          <SectionHeading id="more">Continue exploring</SectionHeading>
          {cad ? (
            <p>
              <a href="/tools/heat-set-insert-calculator">
                Calculate insert depth and wall thickness
              </a>
            </p>
          ) : (
            <p>
              <a href="/charts/pcb-trace-width-current-chart">
                Calculate PCB trace width
              </a>{" "}
              · <a href="/tools/fab-estimator">Check fabrication clearances</a>
            </p>
          )}
          <CardGrid
            items={records
              .filter((x) => x.slug !== slug && x.topic === r.topic)
              .sort(
                (a, b) =>
                  Number(comparisons.some(pair => pair.includes(slug) && pair.includes(b.slug))) -
                  Number(comparisons.some(pair => pair.includes(slug) && pair.includes(a.slug))) ||
                  Number(b.projects.some((p) => r.projects.includes(p))) -
                  Number(a.projects.some((p) => r.projects.includes(p))),
              )
              .slice(0, 2)
              .map((x) => ({
                href: "/research/" + x.slug,
                title: x.name,
                description: x.summary,
              }))}
          />
        </section>
        <section>
          <small>Sources checked {r.verified}</small>
          <SectionHeading id="sources">Sources and reuse</SectionHeading>
          <p>
            <a href={source}>{r.title}</a>
          </p>
          <p>Paper · {r.paperLicense}</p>
          {r.code && (
            <p>
              <a href={r.code}>Code repository</a> · {r.codeLicense}
            </p>
          )}
          {r.dataset && (
            <p>
              <a href={r.dataset}>Dataset documentation</a> · {r.dataLicense}
            </p>
          )}
          {slug === "omnirouting" && (
            <p><a href="/research/bluefruit-notice.txt">Adafruit board credit and license</a></p>
          )}
          {!r.code && !r.lead && <p>No separate code release verified for this entry.</p>}
          <p>
            The paper license applies to the manuscript. Check separate terms
            for weights, component libraries and third-party designs before
            reuse. Missing terms give no permission to redistribute.
          </p>
        </section>
        <Connections embedded href={path} />
      </ReadingLayout>
    </article>
  );
}
