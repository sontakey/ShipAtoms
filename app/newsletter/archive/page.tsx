import Subscribe from "@/components/Subscribe";
import { pageInfo } from "@/lib";
import { Preview, Picks } from "../Preview";
import { issues } from "@/lib/newsletter/issues";
export const metadata = pageInfo("/newsletter/archive");
export default function Page() {
  return (
    <section className="wrap notes">
      <a href="/newsletter">ShipAtoms Field Notes</a>
      <h1>Field Notes archive</h1>
      <p>
        Explore every edition of our weekly guide to vibe-manufacturing
        projects. Each issue pairs real hardware with a test you can try
        yourself.
      </p>
      {issues.map((i) => (
        <Preview key={i.slug} issue={i} />
      ))}
      <Picks slug={issues[0].slug} />
      <Subscribe source="content" closing />
    </section>
  );
}
