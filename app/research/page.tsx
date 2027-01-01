import { PillarBacklink } from "@/components/PillarBacklink";
import { LeadersLink } from "@/components/LeadersLink";
import { Breadcrumb, PageHero } from "@/components/PageKit";
import { ResearchIndex } from "@/components/ResearchIndex";
import records from "@/data/research.json";
import { base, pageInfo } from "@/lib";
import { Schema } from "@/components/Schema";
export const metadata = pageInfo("/research");
export default function ResearchWithGuide() {
  return (
    <>
      <Research />
      <PillarBacklink path="/research" /><LeadersLink from="/research" />
    </>
  );
}

function Research() {
  return (
    <div className="study study-page">
      <Schema
        path="/research"
        objects={[
          {
            "@type": "ItemList",
            name: metadata.title,
            itemListElement: records.map((r, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: r.name,
              url: base + "/research/" + r.slug,
            })),
          },
        ]}
      />
      <Breadcrumb>Research</Breadcrumb>
      <PageHero details={<small>FIELD LIBRARY / {records.length} RECORDS</small>}
        kinetic="orbit"
        art="research"
        summary={
          <>
            {" "}
            What can a model actually build? Follow a circuit from a prompt to a
            netlist, or take a CAD model apart one feature at a time. Each entry
            includes a check to try on a real project.{" "}
          </>
        }
      >
        Hardware research
      </PageHero>
      <a href="/catalog">Search the unified catalog</a>
      <ResearchIndex
        rows={records
          .map(({ name, slug, kind, topic, summary, date, authors }) => ({
            name,
            slug,
            kind,
            topic,
            summary,
            date,
            authors,
          }))
          .sort((a, b) => b.date.localeCompare(a.date))}
      />
    </div>
  );
}
