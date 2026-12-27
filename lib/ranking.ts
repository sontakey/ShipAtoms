import type { Card } from "./catalog";
export const sorts = [
  "Most Popular (Stars)",
  "Trending Now (Recent Signals)",
  "Recently Updated",
  "A-Z",
];
export function ranked(items: Card[], sort: string) {
  return [...items].sort((a, b) => {
    if (sort === sorts[3]) return a.name.localeCompare(b.name, "en");
    if (sort === sorts[2])
      return (
        (b.pushed || "").localeCompare(a.pushed || "") ||
        (b.stars ?? -1) - (a.stars ?? -1)
      );
    if (sort === sorts[1])
      return (
        (b.score ?? -1) - (a.score ?? -1) || (b.stars ?? -1) - (a.stars ?? -1)
      );
    return (b.stars ?? -1) - (a.stars ?? -1);
  });
}
