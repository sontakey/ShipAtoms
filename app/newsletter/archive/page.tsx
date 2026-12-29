import { Schema } from "@/components/Schema";
import { PageHero, Breadcrumb } from "@/components/PageKit";
import Subscribe from "@/components/Subscribe";
import { pageInfo } from "@/lib";
import { Preview, Picks } from "../Preview";
import { issues } from "@/lib/newsletter/issues";
export const metadata = pageInfo("/newsletter/archive");
export default function Page() {
  return (
    <section className="wrap notes">
      <Schema path="/newsletter/archive" />
      <Breadcrumb parent={["/newsletter", "Field Notes"]}>Archive</Breadcrumb>
      <PageHero
        art="blog"
        summary="Explore every edition of our weekly guide to vibe-manufacturing projects. Each issue pairs real hardware with a test you can try yourself."
      >
        Field Notes archive
      </PageHero>
      {issues.map((i) => (
        <Preview key={i.slug} issue={i} />
      ))}
      <a href="/newsletter/pack">Field Notes build-guide pack</a>
      <Picks slug={issues[0].slug} />
      <Subscribe source="content" closing />
    </section>
  );
}
