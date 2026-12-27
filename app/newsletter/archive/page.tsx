import Subscribe from "@/components/Subscribe";
import { pageInfo } from "@/lib";
import { issues, issuePath } from "@/lib/newsletter/issues";
export const metadata = pageInfo("/newsletter/archive");
export default function Page() {
  return (
    <section className="wrap notes">
      <a href="/newsletter">ShipAtoms Field Notes</a>
      <h1>Issue archive</h1>
      {issues.map((i) => (
        <a className="note-card" key={i.slug} href={issuePath(i.slug)}>
          <small>
            ISSUE {i.number} / {i.date}
          </small>
          <h2>{i.title}</h2>
          <p>{i.intro}</p>
        </a>
      ))}
      <Subscribe source="content" />
    </section>
  );
}
