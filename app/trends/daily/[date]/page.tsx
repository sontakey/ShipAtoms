import { Schema } from "@/components/Schema";
import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { Panel } from "@/components/LibraryKit";
import { DailyArt } from "@/components/DailyCover";
import { pageInfo } from "@/lib";
import { observed, readableDay } from "@/lib/daily";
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
  return {
    ...pageInfo(path + (await params).date),
    alternates: {
      canonical: path + (await params).date,
      types: { "application/rss+xml": path + "feed.xml" },
    },
  };
}
export default async function Edition({ params }: Props) {
  const { date } = await params;
  const index = editions.findIndex((e) => e.date === date);
  const edition = editions[index] ?? notFound();
  const older = editions[index + 1],
    newer = editions[index - 1];
  return (
    <CollectionPage path={path + date}>
      <Schema path={path + date} />
      <SectionNav label="Daily five">
        <a href="/trends/daily">Archive</a>
        {older && (
          <a href={path + older.date}>Previous · {readableDay(older.date)}</a>
        )}
        {newer && (
          <a href={path + newer.date}>Next · {readableDay(newer.date)}</a>
        )}
        <a href="#pick-1">Five projects</a>
        <a href="#method">How we chose</a>
        <a href="/trends">All trends</a>
        <a href={path + "feed.xml"}>RSS feed</a>
        <a href="/newsletter">Field Notes</a>
      </SectionNav>
      <div className="daily-list">
        {edition.items.map((i, k) => {
          const board = products.find((p) => p.slug === i.device);
          return (
            <article key={i.repo} id={"pick-" + (k + 1)}>
              <a className="daily-photo" href={i.related}>
                <DailyArt item={i} lead={!k} />
                <span>
                  {board
                    ? "Hardware reference · " + board.name
                    : "Explore " + i.category + " projects"}
                </span>
              </a>
              <div>
                <span className="daily-kicker">
                  0{k + 1} / {i.category} ·{" "}
                  {[...new Set(i.evidence.map((e) => e.source))].join(" + ")}
                </span>
                <h2>{i.name}</h2>
                <p>{i.what}</p>
                <div className="daily-hack">
                  <strong>Try this</strong>
                  <p>{i.hack}</p>
                </div>
                <SectionNav label="Project links">
                  {i.project && (
                    <a href={"/projects/" + i.project}>Project guide</a>
                  )}
                  <a href={i.related}>
                    {board ? "Device specs" : "Related projects"}
                  </a>
                  <a href={"https://github.com/" + i.repo}>Original source</a>
                  {"guide" in i && typeof i.guide === "string" && (
                    <a href={i.guide}>Developer guide</a>
                  )}
                </SectionNav>
                <details>
                  <summary>
                    Evidence · {i.score} points
                    {i.repeat ? " · repeat adjustment" : ""}
                  </summary>
                  {"cumulative" in i &&
                    typeof i.cumulative === "number" &&
                    "totalAt" in i &&
                    typeof i.totalAt === "string" && (
                      <p>
                        <a
                          href={"https://github.com/" + i.repo + "/stargazers"}
                        >
                          {i.cumulative.toLocaleString("en-US")} cumulative
                          GitHub stars
                        </a>
                        <small>
                          Observed {observed(i.totalAt)} · excluded from score
                        </small>
                      </p>
                    )}
                  {i.evidence.map((e) => (
                    <p key={e.url}>
                      <a href={e.url}>
                        {e.source} · {e.detail}
                      </a>{" "}
                      (+{e.points})
                      <small>
                        Observed {observed(e.at)}
                        {e.source === "X" ? " · supplied snapshot" : ""}
                      </small>
                    </p>
                  ))}
                </details>
              </div>
            </article>
          );
        })}
        <Panel id="method" title="How we chose" art="research">
          <p>
            We reviewed AI hardware and design tools from the catalog and public
            feeds. Each pick needs an original repository and a practical
            experiment. The photos show related hardware. We haven’t
            bench-tested these projects.
          </p>
          {"method" in edition && edition.method === "interest-v2" ? (
            <>
              <p>
                We counted distinct public GitHub star events during the 48
                hours ending {observed(edition.cutoff)}. We check up to three
                pages per repository. A capped or interrupted sample is a lower
                bound. GitHub can delay or omit events. These are expressions of
                interest, not net growth.
              </p>
              <p>
                Five, 15, 40 and 100 events earn one through four points. A
                daily or weekly GitHub Trending appearance earns four instead.
                Commits and cumulative stars earn nothing.
              </p>
              <p>
                For the seven days ending at the same cutoff we take the
                strongest observation on each of X, Hacker News, Reddit and
                Product Hunt. Counts of 10, 50 and 200 earn one, two and three
                points. A listing without a reported count earns one. Supplied X
                likes apply to the whole post, including roundups.
              </p>
              <p>
                Projects need two points before the repeat adjustment. We halve
                scores for the last two editions’ picks and allow two per
                category. Ties favor more recent star events by count, then
                repository name. Chicago time throughout.
              </p>
            </>
          ) : (
            <>
              {" "}
              <p>
                We counted signals from the seven days ending{" "}
                {observed(edition.cutoff)}. Each platform contributes once per
                project. An X post, Hacker News story, Reddit post or Product
                Hunt listing earns one point, two at 10 likes, points or votes,
                and three at 50. A listing without a reported count earns two
                points for visibility alone. X likes apply to the whole supplied
                post, which can mention several projects.
              </p>
              <p>
                GitHub earns one point for a default branch commit or three for
                a weekly Trending appearance. Daily Trending and search results
                help us discover projects. These scores reflect editorial
                priorities, not sales or star growth.
              </p>
              <p>
                We halve scores for picks in either of the last two editions and
                take at most two per category. After two repeats we prefer fresh
                projects when possible. The fifth slot favors a new source
                within one point of the next pick. Ties favor more sources, then
                repository name. Times are local to Chicago.
              </p>
            </>
          )}
          <details>
            <summary>Source coverage and unavailable feeds</summary>
            {Array.from(new Set(edition.checks.map((c) => c.source))).map(
              (source) => (
                <details key={source}>
                  <summary>
                    {source} ·{" "}
                    {edition.checks.filter((c) => c.source === source).length}{" "}
                    checks
                  </summary>
                  {edition.checks
                    .filter((c) => c.source === source)
                    .map((c) => (
                      <p key={c.url}>
                        <a href={c.url}>{c.status}</a> · {observed(c.at)}
                      </p>
                    ))}
                </details>
              ),
            )}
          </details>
        </Panel>
      </div>
    </CollectionPage>
  );
}
