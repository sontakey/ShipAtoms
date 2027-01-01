import { demos, homeDemos, homeDemosFreshness } from "@/lib/demos";
import { featuredBuildDemo } from "./FeaturedBuild";
import { ShelfHeading } from "./PageKit";
import { DemoCard } from "./DemoCard";
import s from "./Demos.module.css";

const stripLimit = 3;

function FreshnessLabel() {
  const latest = homeDemosFreshness();
  if (!latest) return null;
  const ageDays = (Date.now() - Date.parse(latest + "T00:00:00Z")) / 86400000;
  const date = new Date(latest + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <span className={s.fresh}>
      {ageDays <= 7 ? "New this week" : "Updated " + date}
    </span>
  );
}

export function hasCategoryDemo(category: string) {
  return demos.some((d) => d.categories.includes(category));
}

export function DemoStrip({
  home,
  preview,
  category,
  platform,
  project,
}: {
  home?: boolean;
  preview?: boolean;
  category?: string;
  platform?: string;
  project?: string;
}) {
  const rows = home
    ? homeDemos.filter((d) => d.id !== featuredBuildDemo)
    : demos.filter((d) =>
       (category && d.categories.includes(category)) ||
        (platform && d.platforms.includes(platform)) ||
        (project && d.projects.includes(project)),
    );
  if (!rows.length) return null;
  const cards = rows.slice(0, home ? rows.length : stripLimit).map((d) => (
    <DemoCard key={d.id} demo={d} />
  ));
  // A tall lead column can balance two independent stacks beside it.
  const paired = home && rows.length === 6 &&
    rows[1].height / rows[1].width >= 1.6 &&
    rows[2].orientation === "portrait" &&
    rows.slice(3).every((d) => d.orientation === "landscape");
  const more = !home && rows.length > stripLimit;
  const href =
    (more || preview) && category
      ? "/demos?categories=" + category
      : more && platform
        ? "/demos?platforms=" + platform
        : "/demos";
  return (
    <section className={home ? s.strip + " " + s.home : s.strip}>
      {home && (
        <span className={s.kicker}>
          Real demos from X
          <FreshnessLabel />
          <a href="/reels" style={{ marginLeft: "auto", textDecoration: "underline", textUnderlineOffset: "3px" }}>Watch Reels</a>
        </span>
      )}
      <ShelfHeading
        href={href}
        action={more ? "See all " + rows.length + " demos" : "See all demos"}
      >
        {home ? "Built in the wild" : "Real demos from X"}
      </ShelfHeading>
      {/* X rejects cross-site referrers on MP4 requests. */}
      <meta name="referrer" content="same-origin" />
      <div className={preview ? s.grid + " " + s.preview : s.grid}>
        {paired ? (
          <>
            {cards[0]}
            {cards[1]}
            <div className={s.stack}>{cards.slice(2, 4)}</div>
            <div className={s.stack}>{cards.slice(4)}</div>
          </>
        ) : cards}
      </div>
    </section>
  );
}
