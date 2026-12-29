import { InlineNotes } from "@/components/Subscribe";
import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { SectionHeading } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { DailyArt } from "@/components/DailyCover";
import { repositoryPhoto } from "@/lib/cardMedia";
import { news, months, monthLabel } from "@/lib/news";
import { readableDay } from "@/lib/daily";
import s from "./wire.module.css";
export function Wire({ month }: { month?: string }) {
  const path = month ? "/news/" + month : "/news";
  const groups = month
    ? news.filter((d) => d.date.startsWith(month))
    : news.slice(0, 4);
  const index = months.indexOf(month ?? "");
  return (
    <CollectionPage path={path}>
      <Schema
        path={path}
        objects={[
          { "@type": "CollectionPage" },
          {
            "@type": "ItemList",
            itemListElement: groups.flatMap((d) =>
              d.items.map((i) => ({ url: i.url, name: i.title })),
            ),
          },
        ]}
      />
      <SectionNav label="News archive">
        {month ? (
          <>
            <a href="/news">Latest news</a>
            {[index + 1, index - 1].map(
              (n) =>
                months[n] && (
                  <a key={n} href={"/news/" + months[n]}>
                    {n > index ? "Previous" : "Next"} · {monthLabel(months[n])}
                  </a>
                ),
            )}
          </>
        ) : (
          months.map((m) => (
            <a key={m} href={"/news/" + m}>
              {monthLabel(m)} archive
            </a>
          ))
        )}
        <a href="/trends/daily">Daily five</a>
        <a href="/news/feed.xml">RSS feed</a>
      </SectionNav>
      {groups.map(({ date, items }) => (
        <section className={s.day} key={date}>
          <SectionHeading id={"day-" + date}>
            <time dateTime={date}>{readableDay(date)}</time>
          </SectionHeading>
          <div>
            {items.map((i) => (
              <article className={s.story} key={i.url}>
                <div>
                  <div className={s.tag}>
                    {i.category}
                    {i.pick && (
                      <span>
                        <svg
                          aria-hidden="true"
                          width="14"
                          height="14"
                          viewBox="0 0 16 16"
                        >
                          <path
                            fill="currentColor"
                            d="M8 0 11 5 16 8 11 11 8 16 5 11 0 8 5 5Z"
                          />
                        </svg>
                        ShipAtoms pick
                      </span>
                    )}
                  </div>
                  <h3>
                    <a href={i.url}>{i.title}</a>
                  </h3>
                  <p>{i.summary}</p>
                  <div className={s.links}>
                    <a href={i.url}>{i.credit}</a>
                    {i.repo && !i.url.startsWith("https://github.com/") && (
                      <a href={"https://github.com/" + i.repo}>{i.repo}</a>
                    )}
                    {i.post && <a href={i.post}>@{i.post.split("/")[3]}</a>}
                    {i.bench && <a href={i.bench}>Bench experiment</a>}
                    {i.guide && (
                      <a href={i.guide}>
                        {i.guide.startsWith("/discoveries")
                          ? "Discovery"
                          : "Project guide"}
                      </a>
                    )}
                  </div>
                </div>
                {i.repo && (i.bench || repositoryPhoto(i.repo)) && (
                  <DailyArt
                    item={{
                      repo: i.repo,
                      name: i.title,
                      category: i.category,
                      device: i.device ?? null,
                      what: i.summary,
                    }}
                  />
                )}
              </article>
            ))}
          </div>
        </section>
      ))}
      <InlineNotes />
    </CollectionPage>
  );
}
