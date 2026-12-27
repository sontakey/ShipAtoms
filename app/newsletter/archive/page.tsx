import Subscribe from "@/components/Subscribe";
import { pageInfo } from "@/lib";
import { Preview } from "../Preview";
import { issues } from "@/lib/newsletter/issues";
export const metadata = pageInfo("/newsletter/archive");
export default function Page() {
  return (
    <section className="wrap notes">
      <a href="/newsletter">ShipAtoms Field Notes</a>
      <h1>Issue archive</h1>
      {issues.map((i) => (
        <Preview key={i.slug} issue={i} />
      ))}
      <Subscribe source="content" />
    </section>
  );
}
