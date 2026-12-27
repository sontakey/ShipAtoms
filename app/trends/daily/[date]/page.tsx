import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { Panel } from "@/components/LibraryKit";
import { pageInfo } from "@/lib";
import editions from "@/data/daily/editions.json";
import products from "@/data/products.json";
import { notFound } from "next/navigation";
import "./daily.css";
type Props = { params: Promise<{ date: string }> };
export const dynamicParams = false;
export const generateStaticParams = () =>
  editions.map(({ date }) => ({ date }));
const path = "/trends/daily/";
export async function generateMetadata({ params }: Props) {
  return pageInfo(path + (await params).date);
}
export default async function Edition({ params }: Props) {
  const { date } = await params;
  const edition = editions.find((e) => e.date === date) ?? notFound();
  return (
    <CollectionPage path={path + date}>
      <SectionNav label="Daily five">
        <a href="/trends/daily">Archive</a>
        <a href="#pick-1">Five projects</a>
        <a href="#method">How we chose</a>
        <a href="/trends">All trends</a>
        <a href="/newsletter">Field Notes</a>
      </SectionNav>
      <div className="daily-list">
        {edition.items.map((i, k) => {
          const board = products.find((p) => p.slug === i.device)!;
          return (
            <article key={i.repo} id={"pick-" + (k + 1)}>
              <a className="daily-photo" href={"/products/" + i.device}>
                <img
                  src={board.image.path}
                  alt={board.image.alt}
                  width="220"
                  height="180"
                  loading={k ? "lazy" : "eager"}
                />
                <span>Hardware reference · {board.name}</span>
              </a>
              <div>
                <small className="mono">
                  0{k + 1} / {i.stars} sampled star events
                </small>
                <h2>{i.name}</h2>
                <p>{i.what}</p>
                <p>
                  <strong>Try this</strong> · {i.hack}
                </p>
                <div className="pills">
                  <a href={"/projects/" + i.project}>Project guide</a>
                  <a href={"/products/" + i.device}>Device specs</a>
                  <a href={"https://github.com/" + i.repo}>Original source</a>
                </div>
                <small>
                  <a href={i.url}>GitHub events</a> · {i.at}
                </small>
                {i.mentions.map((m) => (
                  <small key={m.url}>
                    <a href={m.url}>
                      {m.source} · {m.detail}
                    </a>{" "}
                    · {m.at}
                  </small>
                ))}
              </div>
            </article>
          );
        })}
        <Panel id="method" title="How we chose">
          <p>
            We start with a curated list of AI builds that have a device
            reference, source code and an experiment you can try. A reference
            board may need extra parts. We haven’t bench-tested these builds.
          </p>
          <p>
            We count star events from the past seven days in each repository’s
            latest 100 public GitHub events. Busy projects can hit the cap
            quickly. These samples measure attention, not net growth or lifetime
            stars.
          </p>
          <p>
            We require at least one star event, halve the count for picks in
            either of the previous two editions, then add three points for a
            matching community observation with a recorded metric. Ties go in
            repository name order. The top five come from this shortlist.
            Edition dates follow Chicago time. Observations use UTC.
          </p>
          <details>
            <summary>
              Source checks and availability ({edition.checks.length})
            </summary>
            {edition.checks.map((c) => (
              <p key={c.url}>
                <a href={c.url}>{c.source}</a> · {c.status}
                <small>{c.at}</small>
              </p>
            ))}
          </details>
        </Panel>
      </div>
    </CollectionPage>
  );
}
