import { dir, day, save, read } from "./category-fetch.mjs";
import { comparisons, age, score, summarize } from "./category-score.mjs";
import fs from "node:fs";
const rows = read(dir + "/" + day + ".github.json"),
  adoption = read(dir + "/" + day + ".adoption.json");
const dates = comparisons(
  day,
  fs
    .readdirSync(dir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map((f) => f.slice(0, 10)),
);
const history = (date) =>
  date ? { ...read(dir + "/" + date + ".json").tools, ready: true } : {};
const week = history(dates.short),
  month = history(dates.long);
const shortDays = dates.short ? age(day, dates.short) : 0,
  longDays = dates.long ? age(day, dates.long) : 0;
const purposes = Object.fromEntries(rows.map((x) => [x.repo, x.purpose]));
const signals = new Map();
function observe(repo, source, date, url) {
  if (
    !/^\d{4}-\d\d-\d\d/.test(date) ||
    date.slice(0, 10) > day ||
    age(day, date) >= 7
  )
    return;
  const key = repo.toLowerCase();
  if (!signals.has(key)) signals.set(key, {});
  const s = signals.get(key);
  (s[source] ??= new Set()).add(url.match(/status\/(\d+)/)?.[1] ?? url);
}
for (const s of read("data/trend-signals.json").community)
  for (const r of s.repos) observe(r, s.source, s.date, s.url);
try {
  const since = Date.parse(day) / 1000 - 7 * 86400;
  const res = await fetch(
    "https://hn.algolia.com/api/v1/search_by_date?tags=show_hn&hitsPerPage=1000&numericFilters=created_at_i%3E" +
      since,
    { signal: AbortSignal.timeout(15000) },
  );
  for (const h of (await res.json()).hits) {
    const repo = h.url?.match(
      /^https?:\/\/github.com\/([\w.-]+\/[\w.-]+)\/?$/i,
    )?.[1];
    if (repo)
      observe(
        repo,
        "Show HN",
        h.created_at,
        "https://news.ycombinator.com/item?id=" + h.objectID,
      );
  }
} catch {
  console.warn("Show HN unavailable");
}
const state = read(dir + "/../x-hardware/state.json");
for (const [repo, x] of Object.entries(state.projects))
  for (const id of x.source_posts ?? []) {
    const p = state.processed_posts[id];
    if (p) observe(repo, "X", p.created_at, p.url);
  }
const tools = {};
for (const x of rows) {
  const mentions = Object.fromEntries(
    Object.entries(signals.get(x.repo.toLowerCase()) ?? {}).map(([k, v]) => [
      k,
      v.size,
    ]),
  );
  tools[x.repo] = score(
    day,
    x,
    week[x.repo],
    month[x.repo],
    mentions,
    adoption[x.repo],
    shortDays,
    longDays,
  );
}
const all = Object.values(tools);
const categories = {
  all: summarize(day, all, week, undefined, purposes, shortDays),
};
for (const group of new Set(rows.flatMap((x) => x.groups)))
  categories[group] = summarize(
    day,
    all.filter((t) => t.groups.includes(group)),
    week,
    group,
    purposes,
    shortDays,
  );
const artifact = {
  day,
  dates,
  shortDays,
  longDays,
  categories,
  tools,
};
const file = "data/category-trends.json";
if (fs.existsSync(file)) {
  const prior = read(file);
  if (prior.day > day) throw Error("Refusing to backdate the snapshot");
  // Compare to the current checkout's catalog in collect(), not yesterday's size.
}
save(dir + "/" + day + ".json", artifact);
save(file, artifact);
save(
  "data/category-freshness.json",
  Object.fromEntries(
    rows.flatMap((t) => t.aliases.map((h) => [h, tools[t.repo].freshness])),
  ),
);
console.log(day, all.length, Object.keys(categories).length - 1);
