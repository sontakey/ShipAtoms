import { notFound } from "next/navigation";
import { Breadcrumb, PageHero } from "@/components/PageKit";
import { Schema } from "@/components/Schema";
import { base, pageInfo } from "@/lib";
import { formatDay, getStaticLeaders, loadLeaders } from "@/lib/leaders";
import { LeadersTable } from "../LeadersTable";
import styles from "../leaders.module.css";

export const revalidate = 900;
export const dynamicParams = false;

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return getStaticLeaders().categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props) {
  return pageInfo("/leaders/" + (await params).category);
}

export default async function CategoryLeaders({ params }: Props) {
  const { category } = await params;
  const data = await loadLeaders();
  const c = data.categories.find((x) => x.slug === category);
  if (!c) notFound();
  const top = c.leaders.slice(0, 10);
  const boards = c.kind === "boards";
  const others = data.categories.filter((x) => x.slug !== c.slug);
  return (
    <div className={"wrap " + styles.page}>
      <Schema
        path={"/leaders/" + c.slug}
        objects={[
          {
            "@type": "ItemList",
            name: c.name + " leaders",
            url: base + "/leaders/" + c.slug,
            numberOfItems: top.length,
            itemListOrder: "https://schema.org/ItemListOrderDescending",
            itemListElement: top.map((l) => ({
              "@type": "ListItem",
              position: l.rank,
              name: l.name,
              url: l.href.startsWith("/") ? base + l.href.split("#")[0] : l.href,
            })),
          },
        ]}
      />
      <Breadcrumb parent={["/leaders", "Leaders"]}>{c.short}</Breadcrumb>
      <PageHero art="trends" summary={c.about}>{c.name} leaders</PageHero>
      <p className={styles.updated}>
        <span><span className={styles.dot} aria-hidden="true" />Updated <strong><time dateTime={data.day}>{formatDay(data.day)}</time></strong></span>
        <span>{c.count} ranked</span>
        {c.leaders[0] && <span>Leader: <strong>{c.leaders[0].name}</strong></span>}
      </p>

      <section className={styles.section} id="why" aria-labelledby="why-title">
        <h2 id="why-title">Why these lead</h2>
        <p>{c.why}</p>
        {c.leaders[0] && (
          <p>
            Today, <b>{c.leaders[0].name}</b> leads with a score of {c.leaders[0].score}
            {boards
              ? ", based on " + c.leaders[0].signals.catalogUses + " catalog uses"
              : ", with " + (c.leaders[0].signals.stars ?? 0).toLocaleString("en-US") + " GitHub stars"}
            {c.leaders[1] ? ". " + c.leaders[1].name + " is second at " + c.leaders[1].score + "." : "."}
          </p>
        )}
        <p className={styles.note}>{data.growth.note}. Scores blend momentum (35%), adoption (40%) and quality (25%) within this category. <a href="/leaders#method">Read the full method</a>.</p>
      </section>

      <section className={styles.section} id="top-10" aria-labelledby="top-title">
        <h2 id="top-title">Top {Math.min(10, top.length)}</h2>
        <LeadersTable rows={top.map((l) => ({ ...l, boards }))} day={data.day} />
      </section>

      {(c.excluded.length > 0 || c.unranked.length > 0) && (
        <section className={styles.section} id="not-ranked" aria-labelledby="not-ranked-title">
          <h2 id="not-ranked-title">Not in the ranking</h2>
          {c.excluded.length > 0 && (
            <>
              <p>Excluded because the repository is archived or has had no push or release in 180 days or more:</p>
              <ul className={styles.excluded}>
                {c.excluded.map((l) => (
                  <li key={l.id}><a href={l.href}>{l.name}</a>: {l.status}{l.signals.pushedAt ? ", last push " + l.signals.pushedAt : ""}</li>
                ))}
              </ul>
            </>
          )}
          {c.unranked.length > 0 && (
            <>
              <p>Listed without a rank because they have no public GitHub repository to measure:</p>
              <ul className={styles.excluded}>
                {c.unranked.map((l) => (
                  <li key={l.name}>{l.href ? <a href={l.href}>{l.name}</a> : l.name}: {l.kind ?? "closed source"}; missing {l.missingSignals.join(", ")}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <section className={styles.section} id="learn" aria-labelledby="learn-title">
        <h2 id="learn-title">Learn this category</h2>
        <div className={styles.links}>
          {c.links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          <a href="/leaders">All category leaders</a>
        </div>
      </section>

      <section className={styles.section} id="other" aria-labelledby="other-title">
        <h2 id="other-title">Other categories</h2>
        <nav className={styles.jump} aria-label="Other leader categories">
          {others.map((x) => <a key={x.slug} href={"/leaders/" + x.slug}>{x.short}</a>)}
        </nav>
      </section>
    </div>
  );
}
