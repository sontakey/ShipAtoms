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
      source === "GitHub weekly" &&
      repo?.toLowerCase() === candidate.repo.toLowerCase() &&
      url === "https://github.com/trending?since=weekly"
    ) {
      bySource.set("GitHub", [
        {
          source: "GitHub",
          url,
          at,
          detail: "Weekly Trending listing",
          points: 3,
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
      metric == null ? 2 : 1 + Number(metric >= 10) + Number(metric >= 50);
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
    .filter((c) => c.evidence.length)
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
        b.evidence.length - a.evidence.length ||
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
    const fresh = available.filter((c) => !c.repeat);
    const choices =
      picks.filter((c) => c.repeat).length >= 2 && fresh.length
        ? fresh
        : available;
    const used = new Set(picks.flatMap((c) => c.evidence.map((e) => e.source)));
    const diverse =
      picks.length === 4 &&
      choices.find(
        (c) =>
          c.score >= choices[0].score - 1 &&
          c.evidence.some((e) => !used.has(e.source)),
      );
    picks.push(diverse || choices[0]);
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
