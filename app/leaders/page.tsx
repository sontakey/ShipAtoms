import { Breadcrumb, PageHero } from "@/components/PageKit";
import { Schema } from "@/components/Schema";
import { base, pageInfo } from "@/lib";
import { fmt, formatDay, growthLabel, loadLeaders, type Leader } from "@/lib/leaders";
import styles from "./leaders.module.css";

export const metadata = pageInfo("/leaders");
export const revalidate = 900;

function Thumb({ src, name }: { src: string | null; name: string }) {
  return (
    <span className={styles.thumb} aria-hidden={!src}>
      {src ? <img src={src} alt="" width={56} height={56} loading="lazy" decoding="async" /> : <span>{name.slice(0, 1)}</span>}
    </span>
  );
}

function sub(l: Leader, boards: boolean) {
  if (boards) return fmt(l.signals.catalogUses) + " catalog uses" + (l.signals.xClips ? " / " + l.signals.xClips + " demo clips" : "");
  return fmt(l.signals.stars) + " stars / " + growthLabel(l.signals);
}

export default async function LeadersHub() {
  const data = await loadLeaders();
  const movers = data.movers.length ? data.movers : data.fastestGrowing;
  const moversTitle = data.movers.length ? "Biggest movers this week" : "Fastest growing since " + formatDay(data.growth.sinceDay).replace(/, \d{4}$/, "");
  const itemList = {
    "@type": "ItemList",
    name: "ShipAtoms category leaders",
    numberOfItems: data.categories.length,
    itemListElement: data.categories.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name + (c.leaders[0] ? ": " + c.leaders[0].name : ""),
      url: base + "/leaders/" + c.slug,
    })),
  };
  return (
    <div className={"wrap " + styles.page}>
      <Schema path="/leaders" objects={[{ "@type": "CollectionPage", name: "Hardware category leaders", url: base + "/leaders", dateModified: data.day }, itemList]} />
      <Breadcrumb parent={["/trends", "Trends"]}>Leaders</Breadcrumb>
      <PageHero art="trends" summary="The current leaders in every ShipAtoms hardware category, ranked daily from GitHub stars, star growth, releases, maintenance and demo engagement on X.">
        Hardware category leaders
      </PageHero>
      <p className={styles.updated}>
        <span><span className={styles.dot} aria-hidden="true" />Updated <strong><time dateTime={data.day}>{formatDay(data.day)}</time></strong></span>
        <span>{data.categories.length} categories</span>
        <span>Refreshed daily</span>
      </p>

      <nav className={styles.jump} aria-label="Leader categories">
        {data.categories.map((c) => (
          <a key={c.slug} href={"#" + c.slug}>{c.short}</a>
        ))}
      </nav>

      <section className={styles.section} id="movers" aria-labelledby="movers-title">
        <h2 id="movers-title">{moversTitle}</h2>
        <p>
          {data.movers.length
            ? "Entries that climbed the most places in their category over the past week."
            : "Weekly rank changes start once a week of daily snapshots exists. Until then, this strip shows the entries gaining GitHub stars fastest relative to their size, measured from " + formatDay(data.growth.sinceDay) + "."}
        </p>
        <div className={styles.strip}>
          {movers.map((m) => (
            <article key={m.category + m.name}>
              <Thumb src={m.image} name={m.name} />
              <div>
                <span>{m.categoryName}</span>
                <h3><a href={m.href}>{m.name}</a></h3>
                <small>
                  {m.weekChange != null ? "Up " + m.weekChange + " to #" + m.rank : signedGrowth(m.growth, m.growthDays) + " / #" + m.rank}
                </small>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} id="categories" aria-labelledby="categories-title">
        <h2 id="categories-title">Top 5 in every category</h2>
        <p>Open a category to see its top 10, every raw signal with its capture date, and the entries that were excluded as stale.</p>
        <div className={styles.grid}>
          {data.categories.map((c) => (
            <article className={styles.card} id={c.slug} key={c.slug}>
              <div className={styles.cardHead}>
                <h3><a href={"/leaders/" + c.slug}>{c.name}</a></h3>
                <span className={styles.count}>{c.count} ranked</span>
              </div>
              <p>{c.about}</p>
              <ol className={styles.rows}>
                {c.leaders.slice(0, 5).map((l) => (
                  <li key={l.id}>
                    <span className={styles.rank}>{l.rank}</span>
                    <Thumb src={l.image} name={l.name} />
                    <span className={styles.name}>
                      <a href={l.href}>{l.name}</a>
                      <small>{sub(l, c.kind === "boards")}</small>
                    </span>
                    <span className={styles.score}>{l.score}<small>score</small></span>
                  </li>
                ))}
              </ol>
              <a className={styles.more} href={"/leaders/" + c.slug}>See the top 10 and raw signals</a>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} id="method" aria-labelledby="method-title">
        <h2 id="method-title">How the leaders are scored</h2>
        <p>{data.method.summary} Each part is a percentile within the category, so a score compares tools doing the same job rather than across all of hardware.</p>
        <div className={styles.method}>
          <div>
            <strong>40%</strong>
            <p><b>Adoption.</b> GitHub stars plus half the forks, on a log scale, blended with package downloads where the project publishes them. For boards, the number of catalog projects and software guides that use the board.</p>
          </div>
          <div>
            <strong>35%</strong>
            <p><b>Momentum.</b> Stars gained per day from daily snapshots, how recently the repository was pushed or released, and engagement on credited demo videos on X where clips exist. {data.growth.note}.</p>
          </div>
          <div>
            <strong>25%</strong>
            <p><b>Quality.</b> Maintenance freshness: a repository pushed or released recently scores higher, with a half-life of 45 days for pushes and 90 days for releases.</p>
          </div>
        </div>
        <p className={styles.note}>
          Archived repositories and repositories with no push or release in 180 days are marked stale and excluded from leader positions. Closed-source tools without a public repository are listed on each category page with the signals they lack, and are not ranked. Benchmark papers mostly score general AI models rather than the tools in this catalog, so benchmark scores are linked for reading but not mixed into the ranking.
        </p>
      </section>

      <section className={styles.section} id="related" aria-labelledby="related-title">
        <h2 id="related-title">Keep exploring</h2>
        <div className={styles.links}>
          <a href="/trends">AI hardware trends</a>
          <a href="/top">Weekly Top 10</a>
          <a href="/guides/vibe-manufacturing-platforms">Vibe manufacturing platforms</a>
          <a href="/compare/ai-schematic-generators">AI schematic generators compared</a>
          <a href="/pcb-tools">PCB tools</a>
          <a href="/reels">Demo reels</a>
        </div>
      </section>
    </div>
  );
}

function signedGrowth(n: number | null, days: number | null) {
  if (n == null) return "Growth building";
  return (n > 0 ? "+" : "") + n.toLocaleString("en-US") + " stars in " + (days ?? 0) + " days";
}
