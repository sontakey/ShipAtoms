import { PageHero } from "@/components/PageKit";
import { base, pageInfo } from "@/lib";
import { Schema } from "@/components/Schema";
import { Featured } from "@/components/Featured";
export const metadata = pageInfo("/badges");
export default function Badges() {
  return (
    <div className="study study-page">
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
      <small>Maintainer resources</small>
      <PageHero
        art="projects"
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
        Project badges
      </PageHero>
      <p>
        Each badge links back to that project’s record. A listing indicates
        inclusion in the catalog. It carries no safety certification or
        manufacturing guarantee.
      </p>
      <h2>Example for CadQuery</h2>
      <Featured url={base + "/projects/cadquery--cadquery"} />
      <p>
        Prefer to host the image yourself? Save the{" "}
        <a href="/badges/dark.svg">dark SVG</a> or{" "}
        <a href="/badges/light.svg">light SVG</a> and update the image URL in
        your snippet. Neither file contains scripts or tracking pixels.
      </p>
    </div>
  );
}
