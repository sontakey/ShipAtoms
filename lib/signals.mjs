const day = 86400000;
export function scoreSignals(projects, community, snapshot) {
  return projects
    .map(({ repo, url, stars, pushed }) => {
      const age = (Date.parse(snapshot) - Date.parse(pushed)) / day;
      const recent = age >= 0 && age < 14;
      const sources = new Set(
        community
          .filter(
            (s) =>
              s.repos.includes(repo) &&
              s.date.length === 10 &&
              s.date <= snapshot &&
              Date.parse(snapshot) - Date.parse(s.date) < 14 * day,
          )
          .map((s) => s.source),
      );
      const score =
        Math.floor(Math.log10(1 + stars) * 10) +
        (recent ? 28 - age * 2 : 0) +
        sources.size * 20;
      return { repo, url, stars, pushed: pushed || null, score, recent };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.stars - a.stars ||
        a.repo.localeCompare(b.repo, "en"),
    );
}
export function dailyWindow(items, dayNumber) {
  return Array.from(
    { length: Math.min(4, items.length) },
    (_, i) =>
      items[(((dayNumber + i) % items.length) + items.length) % items.length],
  );
}
