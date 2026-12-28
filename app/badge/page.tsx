import { BadgePicker } from "@/components/BadgePicker";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { listings } from "@/lib/sharing";
export const metadata = pageInfo("/badge");
export default function BadgePage() {
  return (
    <div className="study study-page illustrated">
      <Schema path="/badge" />
      <Breadcrumb>Project badge</Breadcrumb>
      <PageHero
        art="featured-collections"
        summary="Help readers find your project notes. Choose a listing and a background, then paste Markdown into your README or HTML into your site. The badge links directly to your project on ShipAtoms."
      >
        Featured on ShipAtoms
      </PageHero>
      <SectionNav label="Creator resources">
        <a href="/submit">Build missing? Submit it</a>
        <a href="/badges">More badges</a>
        <a href="/directory">Browse builds</a>
      </SectionNav>
      <BadgePicker
        items={listings.map(({ name, slug, href }) => ({ name, slug, href }))}
      />
    </div>
  );
}
