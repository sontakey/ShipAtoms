import { demos } from "@/lib/demos";
import { ShelfHeading } from "./PageKit";
import { DemoCard } from "./DemoCard";
import s from "./Demos.module.css";

const stripLimit = 3;

export function demoCount(category: string) {
  return Math.min(stripLimit, demos.filter((d) => d.categories.includes(category)).length);
}

export function DemoStrip({
  home,
  category,
  platform,
  project,
}: {
  home?: boolean;
  category?: string;
  platform?: string;
  project?: string;
}) {
  const rows = demos.filter((d) =>
    home
      ? d.featured
      : (category && d.categories.includes(category)) ||
        (platform && d.platforms.includes(platform)) ||
        (project && d.projects.includes(project)),
  );
  if (!rows.length) return null;
  const more = !home && rows.length > stripLimit;
  const href =
    more && category
      ? "/demos?categories=" + category
      : more && platform
        ? "/demos?platforms=" + platform
        : "/demos";
  return (
    <section className={home ? s.strip + " " + s.home : s.strip}>
      {home && <span className={s.kicker}>Real demos from X</span>}
      <ShelfHeading
        href={href}
        action={more ? "See all " + rows.length + " demos" : "See all demos"}
      >
        {home ? "Built in the wild" : "Real demos from X"}
      </ShelfHeading>
      {/* X rejects cross-site referrers on MP4 requests. */}
      <meta name="referrer" content="same-origin" />
      <div className={s.grid}>
        {rows.slice(0, home ? 6 : stripLimit).map((d) => (
          <DemoCard key={d.id} demo={d} />
        ))}
      </div>
    </section>
  );
}
