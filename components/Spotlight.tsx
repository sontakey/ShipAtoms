import { foreground } from "@/lib/sceneFor";
import signals from "@/data/trend-signals.json";
import type { Card } from "@/lib/catalog";
import { Rotation } from "./Rotation";
export function Spotlight({ items }: { items: Card[] }) {
  const projects = new Map(items.map((c) => [c.meta, c]));
  const pool = signals.github
    .filter((s) => s.recent && projects.has(s.repo))
    .slice(0, 12)
    .map((s) => {
      const c = projects.get(s.repo)!;
      return {
        ...s,
        name: c.name,
        summary: c.summary,
        href: c.href,
        photo: foreground(c.img),
        mentions: signals.community
          .filter((m) => m.repos.some((r) => r === s.repo))
          .slice(0, 2),
      };
    });
  if (!pool.length) return null;
  return <Rotation pool={pool} snapshot={signals.snapshot} />;
}
