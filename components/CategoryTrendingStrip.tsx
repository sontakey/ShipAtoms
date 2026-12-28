import ai from "@/data/ai-categories.json";
import snapshot from "@/data/category-trends.json";
import { ProjectThumb } from "./ProjectThumb";
import styles from "./CategoryTrendingStrip.module.css";

type Link = { href: string; name: string };
type Category = {
  picks: (Link & {
    slot: string;
    reason: string;
    adoption: {
      kind: string;
      id: string;
      days: number;
      downloads: number;
    } | null;
  })[];
  changes: Record<string, (Link & { note: string })[]>;
};
const categories: Record<string, Category> = snapshot.categories;

export function CategoryChangelog({
  changes,
  expanded,
}: {
  changes: Category["changes"];
  expanded: boolean;
}) {
  return (
    <details open={expanded}>
      <summary>
        {snapshot.shortDays && snapshot.shortDays !== 7
          ? "What changed in " +
            snapshot.shortDays +
            (snapshot.shortDays === 1 ? " day" : " days")
          : "What changed this week"}
      </summary>
      {Object.entries(changes).map(([label, rows]) =>
        rows.length ? (
          <div className={styles.changes} key={label}>
            <strong>{label}</strong>
            {rows.map((x) => (
              <a key={x.href} href={x.href}>
                {x.name} <span>{x.note}</span>
              </a>
            ))}
          </div>
        ) : null,
      )}
      {!Object.values(changes).some((rows) => rows.length) && (
        <p>No verified changes this week.</p>
      )}
      <p>
        {snapshot.shortDays
          ? "Membership and points compared with " + snapshot.dates.short + ". "
          : "Baseline snapshot. Changes appear after the next observation. "}
        Releases cover the past seven days.
      </p>
      <p>
        Pushes and releases earn up to 50 points, star and fork growth up to 35,
        and builder mentions up to 15. Growth uses{" "}
        {snapshot.shortDays
          ? snapshot.shortDays +
            "-day changes" +
            (snapshot.longDays
              ? " (70%) and " +
                snapshot.longDays +
                "-day changes since " +
                snapshot.dates.long +
                " (30%)"
              : "")
          : "the lifetime daily average, with a 30-day minimum"}
        . After 180 quiet days scores drop by at least 75%. Downloads show
        adoption separately and do not affect rank. GitHub activity does not
        verify installation or hardware performance.
      </p>
    </details>
  );
}

export function CategoryTrendingStrip({
  group,
  expanded = false,
}: {
  group: string;
  expanded?: boolean;
}) {
  const data = categories[group];
  if (!data) return null;
  return (
    <section className={styles.strip} aria-label="Category momentum">
      <div className={styles.head}>
        <h2>What to use right now</h2>
        <span>
          {snapshot.shortDays
            ? snapshot.shortDays +
              "-day comparison since " +
              snapshot.dates.short
            : "Baseline snapshot · 7-day deltas accumulate automatically"}
        </span>
      </div>
      <div className={styles.picks}>
        {data.picks.map((x) => (
          <a href={x.href} key={x.slot}>
            <ProjectThumb
              href={x.href}
              fallback={
                ai[group as keyof typeof ai]?.find(
                  (r) =>
                    r.name === x.name ||
                    x.href.endsWith(r.repo.toLowerCase().replace("/", "--")),
                )?.image
              }
            />
            <div>
              <small>{x.slot}</small>
              <strong>{x.name}</strong>
              <span>{x.reason}</span>
              {x.adoption && (
                <span className={styles.meta}>
                  {x.adoption.id} ·{" "}
                  {x.adoption.downloads.toLocaleString("en-US")}{" "}
                  {x.adoption.kind === "hf"
                    ? "Hugging Face"
                    : x.adoption.kind === "pypi"
                      ? "PyPI"
                      : "npm"}{" "}
                  downloads in {x.adoption.days} days
                </span>
              )}
              <span className={styles.meta}>
                Last verified <time>{snapshot.day}</time>
              </span>
            </div>
          </a>
        ))}
      </div>
      <CategoryChangelog expanded={expanded} changes={data.changes} />
    </section>
  );
}
