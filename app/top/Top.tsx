import { InlineNotes } from "@/components/Subscribe";
import { Picks } from "../picks/Picks";
import { notFound } from "next/navigation";
import { base } from "@/lib";
import { edition } from "@/lib/top";
import { readableDay } from "@/lib/daily";
import weeks from "@/data/top/weeks.json";
import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { SectionHeading, Panel } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { ResourcePhoto } from "@/components/ShellKit";
import { TopBadge } from "@/components/TopBadge";
import styles from "./top.module.css";

export async function Top({ week }: { week?: string }) {
  const list = (await edition(week)) ?? notFound();
  const path = week ? "/top/" + week : "/top";
  return (
    <CollectionPage path={path}>
      <SectionNav label="Weekly projects">
        {week && <a href="/top">Latest Top 10</a>}
        <a href="#ranking">Projects</a>
        {!week && <a href="/picks">Monthly picks</a>}
        <a href="#score">Scoring</a>
        <a href="#archive">Archive</a>
        <a href="/trends">All trends</a>
      </SectionNav>
      <Schema
        path={path}
        objects={[
          {
            "@type": "ItemList",
            itemListElement: list.items.map((x, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: base + "/projects/" + x.slug,
              name: x.name,
            })),
          },
        ]}
      />
      <SectionHeading id="ranking">
        Week of {readableDay(list.week)}
      </SectionHeading>
      <ol className={styles.list}>
        {list.items.map((item, i) => {
          const href = "/projects/" + item.slug;
          return (
            <li key={item.slug} id={item.slug}>
              <a
                className={styles.photo}
                href={href}
                aria-label={"Study " + item.name}
              >
                <ResourcePhoto src={item.image} eager={i === 0} />
              </a>
              <div>
                <small>
                  #{i + 1} / {item.score.toFixed(1)} points · {item.category}
                </small>
                <h3>
                  <a href={href}>{item.name}</a>
                </h3>
                <p>{item.lesson}</p>
                <a href={"https://github.com/" + item.repo}>
                  {item.repo}
                </a> · <a href={item.imageSource}>Project image</a>
                <TopBadge week={list.week} name={item.name} slug={item.slug} />
              </div>
            </li>
          );
        })}
      </ol>
      {!week && <section>
        <SectionHeading id="editorial" action={<a href="/picks">All monthly picks</a>}>Worth building this month</SectionHeading>
        <Picks preview />
      </section>}
      <Panel id="score" title="How the score works">
        <p>
          Signals through {readableDay(list.day)}. We rank active, recent and
          early projects with live pages and project images. We skip security
          tools and the wireless and security category, take up to two per
          catalog category and break ties by repository name.
        </p>
        <p>
          Each score is the sum of four terms, rounded to one decimal place.
          Dates are measured in days.
        </p>
        <ul className="list-disc pl-6">
          <li>Last push earns 30 × 2^(−days since push / 30).</li>
          <li>
            Latest release earns 20 × 2^(−days since release / 45). No release
            earns zero.
          </li>
          <li>
            Growth earns 7 × log₂(1 + daily growth), capped at 35. Negative
            growth counts as zero.
          </li>
          <li>
            Each distinct builder mention in the last seven days adds 3 points,
            up to 15.
          </li>
        </ul>
        <p>
          A star counts once and a fork twice. We divide the change by elapsed
          days and blend the short and long rates at 70% and 30%. We aim for 7
          and 30 days, use a single measured rate when available, and otherwise
          divide lifetime totals by project age with a 30-day minimum.
        </p>
        <p>
          {list.shortDays
            ? "Comparison windows for this edition were " +
              [list.shortDays, list.longDays].filter(Boolean).join(" and ") +
              " days."
            : "This first snapshot uses lifetime rates. There was no earlier measurement for a weekly change."}
        </p>
      </Panel>
      <SectionHeading id="archive">Weekly archive</SectionHeading>
      <ul className={styles.archive}>
        {weeks.map((date) => (
          <li key={date}>
            <a href={"/top/" + date}>Week of {readableDay(date)}</a>
          </li>
        ))}
      </ul>
      <InlineNotes />
    </CollectionPage>
  );
}
