import { PillarBacklink } from "@/components/PillarBacklink";
import { Copy } from "@/components/Copy";
import { Breadcrumb, SectionNav } from "@/components/PageKit";
import "@/components/growth.css";
import { DetailLayout, Panel, LearningCTA } from "@/components/LibraryKit";
import { PageHero } from "@/components/PageKit";
import { base, pageInfo } from "@/lib";
import { Schema } from "@/components/Schema";
import { Featured } from "@/components/Featured";
export const metadata = pageInfo("/badges");
export default function BadgesWithGuide() {
  return (
    <>
      <Badges />
      <PillarBacklink path="/badges" />
    </>
  );
}

function Badges() {
  return (
    <div className="study study-page illustrated">
      <Schema
        path="/badges"
        objects={[
          {
            "@type": "WebPage",
            name: metadata.title,
            url: base + "/badges",
            description: metadata.description,
          },
        ]}
      />
      <Breadcrumb>Badges</Breadcrumb>
      <PageHero
        art="featured-collections"
        summary={
          <>
            {" "}
            Find your build in the <a href="/directory">hardware directory</a>.
            Open “Featured on ShipAtoms” near the end of its project page and
            choose a background that suits your README. Copy Markdown for GitHub
            or HTML for your site.{" "}
          </>
        }
      >
        Maintainer &amp; creator badges
      </PageHero>
      <SectionNav label="Project resources">
        <a href="/badge">Get a project badge</a>
        <a href="/catalog">Find your listing</a>
        <a href="/blueprint">Plan a build</a>
      </SectionNav>
      <div className="workbench badge-grid">
        {["Listed on", "Built with"].map((label, i) => {
          const alt = label + " ShipAtoms",
            src = base + "/badges/" + (i ? "built" : "listed") + ".svg";
          return (
            <Panel key={label} title={alt}>
              <div className="badge-stage">
                <img
                  src={src.slice(base.length)}
                  alt={alt}
                  width="215"
                  height="32"
                />
              </div>
              {Object.entries({
                Markdown: "[![" + alt + "](" + src + ")](" + base + ")",
                HTML:
                  '<a href="' +
                  base +
                  '"><img src="' +
                  src +
                  '" alt="' +
                  alt +
                  '"></a>',
              }).map(([k, v]) => (
                <div key={k} className="snippet">
                  <code>
                    {v.split(/(?<=\/)|(?=https:)/).map((part, index) => (
                      <span key={index}>
                        {index > 0 && <wbr />}
                        {part}
                      </span>
                    ))}
                  </code>
                  <Copy label={"Copy " + k} value={v} />
                </div>
              ))}
            </Panel>
          );
        })}
      </div>
      <DetailLayout
        aside={
          <>
            <LearningCTA
              href="/directory"
              title="Find your project"
              art="devices"
            >
              Search by project name or chip to get its own badge link.
            </LearningCTA>
            <Panel title="What the badge means">
              {" "}
              <p>
                Each badge links back to that project’s record. A listing
                indicates inclusion in the catalog. It carries no safety
                certification or manufacturing guarantee.
              </p>
            </Panel>
          </>
        }
      >
        <Panel title="Example for CadQuery">
          <Featured url={base + "/projects/cadquery--cadquery"} />
          <p>
            Prefer to host the image yourself? Save the{" "}
            <a href="/badges/dark.svg">dark SVG</a> or{" "}
            <a href="/badges/light.svg">light SVG</a> and update the image URL
            in your snippet. Neither file contains scripts or tracking pixels.
          </p>
        </Panel>
      </DetailLayout>
    </div>
  );
}
