import { EditorialDates } from "@/components/EditorialDates";
import { InlineNotes } from "@/components/Subscribe";
import { ActionLink } from "@/components/ShellKit";
import { Schema } from "@/components/Schema";
import { CollectionPage } from "@/components/Content";
import { Icon } from "@/components/Icon";
import { ownerAvatar } from "@/lib/ownerAvatars";
import { RepositoryOwner, SectionNav } from "@/components/PageKit";
import { Panel } from "@/components/LibraryKit";
import { DailyArt } from "@/components/DailyCover";
import { pageInfo } from "@/lib";
import { observed, readableDay } from "@/lib/daily";
import editions from "@/data/daily/editions.json";
import products from "@/data/products.json";
import { notFound } from "next/navigation";
import "./daily.css";
function DailySummary({ children }: { children: React.ReactNode }) {
  return (
    <summary className="daily-summary">
      {children}
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <path
          d="m4 7 6 6 6-6"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="none"
        />
      </svg>
    </summary>
  );
}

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
      <EditorialDates path={path + date} />
      <SectionNav label="Daily five">
        <a href="/news">Hardware news</a>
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
          const owner = i.repo.split("/")[0];
          const avatar = ownerAvatar(owner, true);
          const repo = "https://github.com/" + i.repo;
          const board = products.find((p) => p.slug === i.device);
          return (
            <article key={i.repo} id={"pick-" + (k + 1)}>
              <a
                className="daily-photo"
                href={i.project ? "/projects/" + i.project : repo}
                aria-label={i.name}
              >
                <DailyArt item={i} lead={!k} />
              </a>
              <div className="daily-body">
                <span className="daily-kicker">
                  0{k + 1} / {i.category} ·{" "}
                  {[...new Set(i.evidence.map((e) => e.source))].join(" + ")}
                </span>
                <h2>{i.name}</h2>
                <RepositoryOwner
                  name={owner}
                  href={"https://github.com/" + owner}
                  avatar={
                    avatar && (
                      <span>
                        <img src={avatar} width="32" height="32" alt="" />
                      </span>
                    )
                  }
                />
                <p>{i.what}</p>
                <div className="daily-hack">
                  <strong>Try this</strong>
                  <p>{i.hack}</p>
                </div>
                <div className="lead-actions">
                  <ActionLink
                    primary
                    href={i.project ? "/projects/" + i.project : repo}
                  >
                    {i.project ? "Project guide" : "Original source"}
                  </ActionLink>
                  <ActionLink href={i.related}>
                    {board ? "Device specs" : "Related projects"}
                  </ActionLink>
                  {i.project && (
                    <ActionLink href={repo}>Original source</ActionLink>
                  )}
                  {"guide" in i && typeof i.guide === "string" && (
                    <ActionLink href={i.guide}>Developer guide</ActionLink>
                  )}
                </div>
                <details>
                  <DailySummary>
                    <span>
                      Evidence · {i.score} {i.score === 1 ? "point" : "points"}
                      {i.repeat && <small>Repeat adjustment</small>}
                    </span>
                  </DailySummary>
                  <ul>
                    {i.evidence.map((e) => (
                      <li key={e.url}>
                        <Icon
                          kind={
                            e.source === "GitHub"
                              ? "github"
                              : e.source === "X"
                                ? "twitter"
                                : "website"
                          }
                        />
                        <div>
                          <a
                            href={
                              e.url.startsWith(
                                "https://api.github.com/repos/" + i.repo + "/",
                              )
                                ? repo
                                : e.url
                            }
                          >
                            {e.source} ·{" "}
                            {e.detail.split(/(\([^()]*\))/).map((part, n) =>
                              part.startsWith("(") ? (
                                <span key={n} className="daily-nowrap">
                                  {part}
                                </span>
                              ) : (
                                part
                              ),
                            )}
                          </a>
                          <small>
                            Observed {observed(e.at)}
                            {e.source === "X" ? " · supplied snapshot" : ""}
                          </small>
                        </div>
                        <strong>+{e.points}</strong>
                      </li>
                    ))}
                  </ul>
                  {"cumulative" in i &&
                    typeof i.cumulative === "number" &&
                    "totalAt" in i &&
                    typeof i.totalAt === "string" && (
                      <div className="daily-meta">
                        <a href={repo}>
                          {i.cumulative.toLocaleString("en-US")} cumulative
                          GitHub stars
                        </a>
                        <small>
                          Observed {observed(i.totalAt)} · excluded from score
                        </small>
                      </div>
                    )}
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
                {observed(edition.cutoff)}. Each platform counts once per
                project. An X post, Hacker News story, Reddit post or Product
                Hunt listing earns one point, two at 10 likes, points or votes,
                and three at 50.
              </p>
              <p>
                A listing without a reported count earns two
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
          <details className="daily-coverage">
            <DailySummary>
              <span>Source coverage and unavailable feeds</span>
            </DailySummary>
            {Array.from(new Set(edition.checks.map((c) => c.source))).map(
              (source) => {
                const checks = edition.checks.filter(
                  (c) => c.source === source,
                );
                return (
                  <details key={source}>
                    <DailySummary>
                      <span>{source}</span>
                      <small>
                        {checks.length}{" "}
                        {checks.length === 1 ? "check" : "checks"}
                      </small>
                    </DailySummary>
                    <ul>
                      {checks.map((c) => (
                        <li key={c.url}>
                          <a href={c.url}>{c.status}</a>
                          <small>{observed(c.at)}</small>
                        </li>
                      ))}
                    </ul>
                  </details>
                );
              },
            )}
          </details>
        </Panel>
      </div>
      <InlineNotes />
    </CollectionPage>
  );
}
