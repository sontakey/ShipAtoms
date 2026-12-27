const patterns = {
  X: /^https:\/\/x\.com\/[\w]+\/status\/\d+$/,
  Reddit: /^https:\/\/www\.reddit\.com\/r\/\w+\/comments\/[\w]+\/[\w-]*\/?$/,
  "Product Hunt": /^https:\/\/www\.producthunt\.com\/products\/[\w-]+$/,
  "Hacker News": /^https:\/\/news\.ycombinator\.com\/item\?id=\d+$/,
};
export function signals(candidate, leads, start, end) {
  const bySource = new Map();
  for (const { repo, title, url, source, metric, at, publishedAt } of leads) {
    if (!(Date.parse(at) >= start && Date.parse(at) <= end)) continue;
    if (
      ["GitHub weekly", "GitHub daily"].includes(source) &&
      repo?.toLowerCase() === candidate.repo.toLowerCase() &&
      url === "https://github.com/trending?since=" + source.split(" ")[1]
    ) {
      bySource.set("GitHub", [
        {
          source: "GitHub",
          url,
          at,
          detail: source.split(" ")[1] + " Trending listing",
          points: 4,
        },
      ]);
      continue;
    }
    if (
      !Object.hasOwn(patterns, source) ||
      !patterns[source].test(url) ||
      !(
        Date.parse(publishedAt) >= start &&
        Date.parse(publishedAt) <= Date.parse(at)
      )
    )
      continue;
    const match = repo
      ? repo.toLowerCase() === candidate.repo.toLowerCase()
      : source === "Product Hunt"
        ? candidate.productHunt && url.endsWith("/" + candidate.productHunt)
        : candidate.aliases.some((a) =>
            title.toLowerCase().includes(a.toLowerCase()),
          );
    if (!match) continue;
    if (metric != null && !Number.isSafeInteger(metric)) continue;
    const unit = {
      X: metric === 1 ? "like" : "likes",
      Reddit: "score",
      "Product Hunt": "votes",
      "Hacker News": "points",
    }[source];
    const points =
      metric == null ? 1 : [10, 50, 200].filter((n) => metric >= n).length;
    const detail =
      metric == null
        ? "Listing · no count provided"
        : source === "Reddit"
          ? "Score " + metric
          : metric + " " + unit;
    const entries = bySource.get(source) || [];
    if (!entries.some((e) => e.url === url))
      entries.push({ source, url, at, detail, points, publishedAt });
    bySource.set(source, entries);
  }
  return [...bySource.values()].map(
    (rows) =>
      rows.sort((a, b) => b.points - a.points || b.at.localeCompare(a.at))[0],
  );
}
export function rank(candidates, history) {
  const recent = new Set(
    history.slice(0, 2).flatMap((e) => e.items.map((i) => i.repo)),
  );
  const ranked = candidates
    .filter((c) => c.evidence.reduce((n, e) => n + e.points, 0) >= 2)
    .map((c) => ({
      ...c,
      repeat: recent.has(c.repo),
      score:
        c.evidence.reduce((n, e) => n + e.points, 0) *
        (recent.has(c.repo) ? 0.5 : 1),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        (b.starEvents || 0) - (a.starEvents || 0) ||
        a.repo.localeCompare(b.repo),
    );
  const picks = [];
  while (picks.length < 5) {
    const available = ranked.filter(
      (c) =>
        picks.filter((i) => i.category === c.category).length < 2 &&
        !picks.some((i) => i.repo === c.repo),
    );
    if (!available.length) break;
    picks.push(available[0]);
  }
  if (picks.length === 5) return picks;
  throw Error("Need five verified projects with at most two per category");
}
export function weekly(editions, end) {
  const best = new Map();
  for (const { date, items } of editions) {
    const age = (Date.parse(end) - Date.parse(date)) / 86400000;
    if (!(age >= 0 && age < 7)) continue;
    items.forEach((item, index) => {
      const old = best.get(item.repo);
      if (!old || item.score > old.item.score)
        best.set(item.repo, { date, item, index });
    });
  }
  return [...best.values()]
    .sort(
      (a, b) =>
        b.item.score - a.item.score ||
        a.index - b.index ||
        b.date.localeCompare(a.date),
    )
    .slice(0, 5);
}
