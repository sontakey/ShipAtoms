import { edition } from "@/lib/top";
import { readableDay } from "@/lib/daily";
import { TopBadge } from "@/components/TopBadge";
import { FlashButtonPicker } from "@/components/FlashButtonPicker";
import { browserProjects, appPath } from "@/lib/flash";
import { SectionHeading } from "@/components/LibraryKit";
import { BadgePicker } from "@/components/BadgePicker";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { listings } from "@/lib/sharing";
export const metadata = pageInfo("/badge");
export default async function BadgePage() {
  const winners = await edition();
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
        <a href="#flash-button">Flash in browser</a>
        <a href="#top-badges">Weekly Top 10</a>
        <a href="/submit">Build missing? Submit it</a>
        <a href="/badges">More badges</a>
        <a href="/directory">Browse builds</a>
      </SectionNav>
      <BadgePicker
        total={listings.length} items={listings.slice(0,12).map(({ name, slug, href }) => ({ name, slug, href }))}
      />
      <SectionHeading id="flash-button">Flash in browser</SectionHeading>
      <FlashButtonPicker
        options={Object.fromEntries(
          [...browserProjects]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((p) => [appPath(p), p.name]),
        )}
      />
      {winners && (
        <section id="top-badges">
          <SectionHeading>Top 10 badges</SectionHeading>
          <p>
            Week of {readableDay(winners.week)}.{" "}
            <a href="/top">See what each project teaches</a> or{" "}
            <a href="/top#archive">find a past week</a>.
          </p>
          {winners.items.map((p) => (
            <TopBadge
              key={p.slug}
              week={winners.week}
              name={p.name}
              slug={p.slug}
            />
          ))}
        </section>
      )}
    </div>
  );
}
