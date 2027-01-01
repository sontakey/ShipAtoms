import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { Schema } from "@/components/Schema";
import { index, pageInfo } from "@/lib";
import { demos, options } from "@/lib/demos";
import Browser from "./Browser";
export const metadata = pageInfo("/demos");
const curatedDemos = demos.filter((d) => d.poster.startsWith("/demos/"));
export default function Demos() {
  return (
    <div className="wrap unified">
      <Schema path="/demos" />
      <Breadcrumb parent={["/catalog", "Catalog"]}>Real demos</Breadcrumb>
      <PageHero art="featured-robots" summary={index.get("/demos")!.summary}>
        Real demos from X
      </PageHero>
      <SectionNav label="Explore hardware">
        <a href="#videos">Videos</a>
        <a href="/reels">Reels feed ({demos.length} clips)</a>
        <a href="/collections">Collections</a>
        <a href="/directory">Project library</a>
      </SectionNav>
      <Browser demos={curatedDemos} options={options} />
    </div>
  );
}
