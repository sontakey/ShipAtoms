import fs from "node:fs";
import assert from "node:assert/strict";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const file = "data/daily/editions.json",
  editions = read(file);
const chicago = (d) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(d);
const date = chicago(new Date()),
  existing = editions.find((e) => e.date === date);
if (existing && !process.argv.includes("--replace-today")) {
  console.log("Already published", date);
  process.exit(0);
}
const external = process.env.DAILY_INPUT
  ? read(process.env.DAILY_INPUT)
  : { items: [] };
const checks = [],
  candidates = [];
const week = 7 * 86400000;
const recent = (t) =>
  Date.now() - Date.parse(t) >= 0 && Date.now() - Date.parse(t) < week;
async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw Error("HTTP " + r.status);
  return r;
}
async function check(source, url, run) {
  let status;
  try {
    status = await run(url);
  } catch (e) {
    status =
      "Unavailable: " +
      (e.message.match(/^HTTP \d+$/)?.[0] || "request or response error");
  }
  checks.push({ source, url, status, at: new Date().toISOString() });
}
const projects = read("data/projects.json"),
  products = read("data/products.json");
for (const [repo, name, device, what, hack] of read("data/daily/pool.json")) {
  const project = projects.find((p) => p.repo === repo)?.slug;
  assert(project && products.some((p) => p.slug === device), repo);
  await check(
    "GitHub",
    "https://api.github.com/repos/" + repo + "/events?per_page=100",
    async (url) => {
      const events = await (await get(url)).json();
      const stars = events.filter(
        (e) => e.type === "WatchEvent" && recent(e.created_at),
      ).length;
      if (stars)
        candidates.push({
          repo,
          name,
          device,
          project,
          what,
          hack,
          stars,
          url,
          at: new Date().toISOString(),
          mentions: [],
        });
      return (
        repo +
        " · " +
        stars +
        " star events in " +
        events.length +
        " sampled events"
      );
    },
  );
}
for (const item of external.items) {
  if (
    !["X", "Product Hunt", "Reddit"].includes(item.source) ||
    !recent(item.publishedAt) ||
    !recent(item.observedAt ?? external.observedAt)
  )
    continue;
  const domain = {
    X: "x.com",
    Reddit: "www.reddit.com",
    "Product Hunt": "www.producthunt.com",
  }[item.source];
  const url = new URL(item.url);
  if (
    url.origin !== "https://" + domain ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    continue;
  const permalink = {
    X: /^\/[a-zA-Z0-9_]+\/status\/\d+$/,
    Reddit: /^\/r\/[\w]+\/comments\/[a-z0-9]+\/[\w-]*\/?$/i,
    "Product Hunt": /^\/(products|posts)\/[a-z0-9-]+\/?$/i,
  }[item.source];
  if (!permalink.test(url.pathname)) continue;
  const match = candidates.find(
    (c) =>
      item.repo === c.repo ||
      (!item.repo &&
        item.source === "X" &&
        item.text?.toLowerCase().includes(c.repo.split("/")[1].toLowerCase()) &&
        ["stack-chan", "xiaozhi-esp32"].includes(c.repo.split("/")[1])),
  );
  if (!match || match.mentions.some((m) => m.url === url.href)) continue;
  const metric = { X: "like_count", Reddit: "score", "Product Hunt": "votes" }[
    item.source
  ];
  const n = item.metrics?.[metric];
  if (!Number.isSafeInteger(n) || n < 0) continue;
  match.mentions.push({
    source: item.source + " (supplied)",
    url: url.href,
    at: new Date(item.observedAt ?? external.observedAt).toISOString(),
    detail:
      n +
      " " +
      (metric === "like_count" ? (n === 1 ? "like" : "likes") : metric),
  });
}
const imported = external.items.filter(
  (i) => i.source === "X" && recent(i.observedAt ?? external.observedAt),
);
checks.push({
  source: "X (supplied)",
  url: "https://x.com/",
  status: imported.length
    ? imported.length + " supplied observations reviewed"
    : "Unavailable without supplied observations",
  at: new Date().toISOString(),
});
await check("Product Hunt", "https://www.producthunt.com/feed", async (url) => {
  const feed = await (await get(url)).text();
  assert(feed.includes("<entry"));
  return (
    (feed.match(/<entry>/g) || []).length +
    " feed entries · no vote counts. " +
    [...feed.matchAll(/<entry>[\s\S]*?<title>([A-Za-z0-9 .-]{2,60})<\/title>/g)]
      .map((m) => m[1])
      .filter((n) =>
        /robot|duck|walker|solidcraft|esp32|hardware|raspberry pi/i.test(n),
      )
      .slice(0, 5)
      .join(", ")
  );
});
await check(
  "Hacker News",
  "https://hn.algolia.com/api/v1/search_by_date?tags=story&query=ESP32&hitsPerPage=100",
  async (url) => {
    const hits = (await (await get(url)).json()).hits.filter((h) =>
      recent(h.created_at),
    );
    for (const h of hits) {
      const c = candidates.find(
        (c) =>
          h.url?.toLowerCase() === "https://github.com/" + c.repo.toLowerCase(),
      );
      if (c && Number.isInteger(h.points) && /^\d+$/.test(h.objectID))
        c.mentions.push({
          source: "Hacker News",
          url: "https://news.ycombinator.com/item?id=" + h.objectID,
          at: new Date().toISOString(),
          detail: h.points + " points",
        });
    }
    return hits.length + " ESP32 stories in the past week";
  },
);
await check(
  "Reddit",
  "https://www.reddit.com/r/esp32/top.json?t=week&limit=100",
  async (url) => {
    const posts = (await (await get(url)).json()).data.children;
    for (const { data: p } of posts) {
      const c = candidates.find(
        (c) =>
          p.url?.toLowerCase() === "https://github.com/" + c.repo.toLowerCase(),
      );
      if (c && Number.isInteger(p.score) && /^\/r\//.test(p.permalink))
        c.mentions.push({
          source: "Reddit",
          url: "https://www.reddit.com" + p.permalink,
          at: new Date().toISOString(),
          detail: "score " + p.score,
        });
    }
    return posts.length + " weekly posts checked";
  },
);
console.table(checks.map(({ source, status }) => ({ source, status })));
const history = editions.filter((e) => e.date !== date);
const used = new Set(
  history.slice(0, 2).flatMap((e) => e.items.map((i) => i.repo)),
);
const score = (c) =>
  c.stars * (used.has(c.repo) ? 0.5 : 1) + (c.mentions.length ? 3 : 0);
const items = candidates
  .sort((a, b) => score(b) - score(a) || a.repo.localeCompare(b.repo))
  .slice(0, 5);
assert.equal(
  new Set(items.map((i) => i.repo)).size,
  5,
  "Need five verified projects",
);
assert.equal(chicago(new Date()), date);
const tmp = file + "." + process.pid;
fs.writeFileSync(
  tmp,
  JSON.stringify([{ date, items, checks }, ...history], null, 2) + "\n",
);
fs.renameSync(tmp, file);
