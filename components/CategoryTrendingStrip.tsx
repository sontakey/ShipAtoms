import { Scene } from "./Scene";
import { cardMedia } from "@/lib/cardMedia";
import type { ReactNode } from "react";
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

function SlotIcon({ slot }: { slot: string }) {
  const path =
    slot === "Default pick"
      ? "M12 2 21 7v10l-9 5-9-5V7z M8 12l3 3 5-6"
      : slot === "Rising fast"
        ? "M3 18l6-7 4 4 8-10M14 5h7v7"
        : "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z";
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

// Project demo by Keven-Crick, converted to WebP from
// https://github.com/Keven-Crick/esp32-space-observatory/blob/main/docs/demo.png
function PickImage({
  group,
  pick,
}: {
  group: string;
  pick: Category["picks"][number];
}) {
  const fallback =
    pick.href === "/discoveries/keven-crick--esp32-space-observatory"
      ? "/observatory-demo.webp"
      : ai[group as keyof typeof ai]?.find(
          (r) =>
            r.name === pick.name ||
            pick.href.endsWith(r.repo.toLowerCase().replace("/", "--")),
        )?.image;
  return (
    <span className={styles.preview}>
      {cardMedia(pick.href) || fallback ? (
        <ProjectThumb href={pick.href} fallback={fallback} />
      ) : (
        <Scene art="featured-projects" variant="backdrop" />
      )}
    </span>
  );
}

export function CategoryChangelog({
  changes,
  expanded,
}: {
  changes: Category["changes"];
  expanded: boolean;
}) {
  return (
    <details className={styles.log} open={expanded}>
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
      <details className={styles.method}>
        <summary>How momentum is scored</summary>
        <p>
          Pushes and releases earn up to 50 points, star and fork growth up to
          35, and builder mentions up to 15. Growth uses{" "}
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
    </details>
  );
}

export function pickCount(group: string) {
  return categories[group]?.picks.length ?? 0;
}

export function CategoryTrendingStrip({
  group,
  expanded = false,
  children,
}: {
  group: string;
  expanded?: boolean;
  children?: ReactNode;
}) {
  const data = categories[group];
  if (!data) return null;
  return (
    <section
      id="right-now"
      className={styles.strip}
      aria-label="Category momentum"
    >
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
      {children}
      <div className={styles.picks}>
        {data.picks.map((x) => (
          <a href={x.href} key={x.slot}>
            <Scene art="featured-collections" variant="backdrop" />
            <small>
              <SlotIcon slot={x.slot} />
              {x.slot}
              <svg
                className={styles.arrow}
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M3 13 13 3M4 3h9v9" />
              </svg>
            </small>
            <PickImage group={group} pick={x} />
            <div className={styles.copy}>
              <strong>{x.name}</strong>
              <span>{x.reason}</span>
            </div>
            <div className={styles.foot}>
              {x.adoption && (
                <span className={styles.meta}>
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
