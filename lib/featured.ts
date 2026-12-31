export type Featured = {
  id: string;
  kind: "project" | "product" | "tool";
  name: string;
  description: string;
  href: string;
  placements: readonly string[];
  starts?: string;
  ends?: string;
};

// Static pages evaluate ISO timestamps at build time. Rebuild at each boundary.
export const featured: readonly Featured[] = [];

export function featuredFor(
  path: string,
  now = Date.now(),
  entries = featured,
) {
  return entries.find(
    (item) =>
      item.placements.includes(path) &&
      (item.starts === undefined || Date.parse(item.starts) <= now) &&
      (item.ends === undefined || now < Date.parse(item.ends)),
  );
}
