import fs from "node:fs";
import assert from "node:assert/strict";
const read = (p) => JSON.parse(fs.readFileSync(p));
const catalog = read("data/projects.json");
const leads = [],
  checks = [];
const start = Date.now() - 7 * 86400000;
const github = (url) =>
  url?.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)/i)?.[1];
const add = (
  source,
  url,
  title,
  publishedAt,
  metric = null,
  repo = github(url),
  at = new Date().toISOString(),
) => {
  if (
    !url ||
    !title ||
    (publishedAt &&
      !(
        Date.parse(publishedAt) >= start &&
        Date.parse(publishedAt) <= Date.now()
      ))
  )
    return;
  leads.push({ source, url, title, repo, publishedAt, metric, at });
};
async function collect(source, url, parse) {
  const before = leads.length;
  let status;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw Error("HTTP " + r.status);
    parse(await r.text());
    status = leads.length - before + " leads";
  } catch (e) {
    status =
      "Unavailable · " +
      (e.message.match(/^HTTP \d+$/)?.[0] || "request or response error");
  }
  checks.push({ source, url, status, at: new Date().toISOString() });
  console.log(source, status);
  return !status.startsWith("Unavailable");
}
for (const p of catalog)
  add("Catalog", p.url, p.summary || p.name, null, null, p.repo);
checks.push({
  source: "Catalog",
  url: "https://shipatoms.com/directory",
  status: catalog.length + " projects screened",
  at: new Date().toISOString(),
});
for (const period of ["daily", "weekly"]) {
  const url = "https://github.com/trending?since=" + period;
  await collect("GitHub " + period, url, (html) => {
    const rows = html.split('<article class="Box-row">').slice(1);
    assert(rows.length);
    for (const row of rows) {
      const repo = row.match(/<h2[\s\S]*?href="\/([\w.-]+\/[\w.-]+)"/)?.[1];
      if (repo)
        add(
          "GitHub " + period,
          url,
          repo +
            " " +
            (row.match(/<p [^>]*>([\s\S]*?)<\/p>/)?.[1].trim() || ""),
          null,
          null,
          repo,
        );
    }
  });
}
for (const q of [
  "robotics",
  "ESP32",
  "Raspberry Pi",
  "CAD",
  "PCB",
  "edge AI",
  "Jetson",
]) {
  await collect(
    "Hacker News",
    "https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=100&numericFilters=created_at_i%3E" +
      Math.floor(start / 1000) +
      "&query=" +
      encodeURIComponent(q),
    (s) => {
      for (const h of JSON.parse(s).hits)
        add(
          "Hacker News",
          "https://news.ycombinator.com/item?id=" + h.objectID,
          h.title,
          h.created_at,
          h.points,
          github(h.url),
        );
    },
  );
}
function atom(source, s) {
  assert(s.includes("<feed"));
  for (const entry of s.split(/<entry(?: [^>]*)?>/).slice(1)) {
    const title = entry.match(/<title[^>]*>(.*?)<\/title>/s)?.[1];
    const url = entry.match(/<link [^>]*href="([^"]+)"/)?.[1];
    const time = entry.match(/<published>(.*?)<\/published>/)?.[1];
    if (time)
      add(
        source,
        url,
        title,
        time,
        null,
        entry.match(/https:\/\/github.com\/([\w.-]+\/[\w.-]+)/)?.[1],
      );
  }
}
await collect("Product Hunt", "https://www.producthunt.com/feed", (s) =>
  atom("Product Hunt", s),
);
for (const sub of [
  "esp32",
  "robotics",
  "raspberry_pi",
  "PrintedCircuitBoard",
  "LocalLLaMA",
]) {
  const base = "https://www.reddit.com/r/" + sub + "/top/";
  if (
    !(await collect("Reddit", base + ".json?t=week&limit=50", (s) => {
      for (const { data: p } of JSON.parse(s).data.children)
        add(
          "Reddit",
          "https://www.reddit.com" + p.permalink,
          p.title,
          new Date(p.created_utc * 1000).toISOString(),
          p.score,
          github(p.url),
        );
    }))
  )
    await collect("Reddit RSS", base + ".rss?t=week", (s) => atom("Reddit", s));
}
for (const q of [
  "ESP32 AI",
  "robotics AI",
  "edge inference",
  "CAD agent",
  "PCB AI",
  "Raspberry Pi AI",
  "Jetson vision",
]) {
  await collect(
    "GitHub search",
    "https://api.github.com/search/repositories?per_page=30&sort=updated&q=" +
      encodeURIComponent(
        q + " pushed:>=" + new Date(start).toISOString().slice(0, 10),
      ),
    (s) => {
      for (const r of JSON.parse(s).items)
        add(
          "GitHub search",
          r.html_url,
          r.full_name + " " + (r.description || ""),
          r.pushed_at,
          null,
          r.full_name,
        );
    },
  );
}
const external = process.env.DAILY_INPUT
  ? read(process.env.DAILY_INPUT)
  : { items: [] };
for (const i of external.items) {
  if (!["X", "Product Hunt", "Reddit"].includes(i.source) || !i.publishedAt)
    continue;
  const repo = i.repo || i.links?.map(github).find(Boolean);
  add(
    i.source,
    i.url,
    i.title || i.text?.slice(0, 180) || repo,
    i.publishedAt,
    i.metrics?.[
      { X: "like_count", Reddit: "score", "Product Hunt": "votes" }[i.source]
    ] ?? null,
    repo,
    i.observedAt ?? external.observedAt,
  );
}
checks.push({
  source: "X",
  url: "https://x.com/",
  status:
    leads.filter((i) => i.source === "X").length +
    " supplied leads" +
    (external.items.length ? "" : " · unavailable"),
  at: new Date().toISOString(),
});
const relevant =
  /\bai\b|agent|robot|esp32|raspberry|jetson|cad\b|pcb|mcp|inference|vision|voice|machine learning|llm|edge model|neural|humanoid|walker|solidcraft/i;
for (const l of leads) l.review = relevant.test(l.title + " " + l.repo);
leads.sort(
  (a, b) =>
    Number(b.review) - Number(a.review) || (b.metric || 0) - (a.metric || 0),
);
fs.mkdirSync(".cache", { recursive: true });
fs.writeFileSync(
  ".cache/daily-leads.json",
  JSON.stringify({ at: new Date().toISOString(), checks, leads }, null, 2),
);
console.log(leads.length, "leads in .cache/daily-leads.json");
