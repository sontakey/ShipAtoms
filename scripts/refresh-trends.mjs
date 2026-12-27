// Run npm run trends:refresh from the checkout on a UTC schedule. Review the diff
// before release. --dry-run performs requests without changing the three files.
import { readFile, writeFile, rename } from "node:fs/promises";
import { scoreSignals } from "../lib/signals.mjs";
const load = async (name) =>
  JSON.parse(await readFile("data/" + name + ".json", "utf8"));
const projects = await load("projects"),
  trends = await load("trends"),
  signals = await load("trend-signals");
const snapshot = new Date().toISOString().slice(0, 10);
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const headers = {
  "User-Agent": "ShipAtoms-trend-index/1.0 (+https://shipatoms.com/trends)",
};
const refreshed = new Set();
let failures = 0;
let stopped = false,
  updated = 0,
  added = 0;
async function get(url, github = false) {
  try {
    const r = await fetch(url, {
      headers:
        github && token
          ? { ...headers, Authorization: "Bearer " + token }
          : headers,
      signal: AbortSignal.timeout(12000),
    });
    if (
      github &&
      (r.status === 403 ||
        r.status === 429 ||
        r.status === 401 ||
        r.headers.get("x-ratelimit-remaining") === "0")
    )
      stopped = true;
    if (!r.ok) throw Error("HTTP " + r.status);
    return await r.json();
  } catch (e) {
    console.warn(url, e.message);
    return null;
  }
}
const known = new Map([
  ...projects.map((p) => [p.repo.toLowerCase(), p.repo]),
  ...trends.items
    .filter((t) => t.stars != null)
    .map((t) => [t.name.toLowerCase(), t.name]),
]);
const community = new Map(signals.community.map((s) => [s.url, s]));
function add(source, title, url, time, body) {
  if (
    !title ||
    !Number.isFinite(time) ||
    time <= 0 ||
    time > Date.now() ||
    community.has(url)
  )
    return;
  const repos = [
    ...new Set(
      Array.from(
        (body || "").matchAll(/https?:\/\/github\.com\/([\w.-]+\/[\w.-]+)/gi),
        (m) => known.get(m[1].toLowerCase()),
      ).filter(Boolean),
    ),
  ];
  if (
    !repos.length &&
    !/esp32|lerobot|kicad|rp2040|rp2350|microcontroller|edge ai|jetson|hailo|raspberry pi/i.test(
      title,
    )
  )
    return;
  community.set(url, {
    source,
    title,
    url,
    date: new Date(time).toISOString().slice(0, 10),
    repos,
  });
  added++;
}
async function discover() {
  const hn = await get(
    "https://hn.algolia.com/api/v1/search_by_date?query=ESP32+OR+LeRobot+OR+KiCad&tags=story",
  );
  for (const h of hn?.hits ?? [])
    if (/^\d+$/.test(h.objectID))
      add(
        "Hacker News",
        h.title,
        "https://news.ycombinator.com/item?id=" + h.objectID,
        h.created_at_i * 1000,
        h.url,
      );
  for (const sub of ["esp32", "hardware", "LocalLLaMA"]) {
    const r = await get(
      "https://www.reddit.com/r/" + sub + "/top.json?t=week&limit=25",
    );
    for (const { data: p } of r?.data?.children ?? [])
      if (p.permalink?.startsWith("/r/" + sub + "/comments/") && !p.over_18)
        add(
          "Reddit",
          p.title,
          "https://www.reddit.com" + p.permalink,
          p.created_utc * 1000,
          p.url + " " + p.selftext,
        );
  }
}
const queue = [
  ...new Set([
    ...trends.items.filter((t) => t.stars != null).map((t) => t.name),
    ...projects.map((p) => p.repo),
  ]),
];
async function worker() {
  while (queue.length && !stopped) {
    const repo = queue.shift();
    const r = await get("https://api.github.com/repos/" + repo, true);
    if (!r && ++failures >= 8 && !updated) stopped = true;
    if (
      !r ||
      r.full_name?.toLowerCase() !== repo.toLowerCase() ||
      !Number.isSafeInteger(r.stargazers_count) ||
      r.stargazers_count < 0 ||
      !r.pushed_at ||
      !Number.isFinite(Date.parse(r.pushed_at))
    )
      continue;
    const fields = {
      stars: r.stargazers_count,
      pushed: new Date(r.pushed_at).toISOString().slice(0, 10),
    };
    for (const p of projects) if (p.repo === repo) Object.assign(p, fields);
    for (const t of trends.items)
      if (t.name === repo) Object.assign(t, fields, { checked: snapshot });
    refreshed.add(repo);
    updated++;
  }
}
for (const t of trends.items)
  if (t.stars != null) t.checked ??= trends.snapshot;
await Promise.all([discover(), worker(), worker(), worker()]);
console.log({ snapshot, updated, added, stopped });
if (!updated && !added) {
  console.warn("No fresh data. Keeping the previous snapshot.");
  process.exitCode = 1;
} else if (!process.argv.includes("--dry-run")) {
  signals.community = [...community.values()];
  const checks = new Map(
    signals.github.map((g) => [g.repo, g.checked || signals.snapshot]),
  );
  signals.snapshot = snapshot;
  signals.github = scoreSignals(projects, signals.community, snapshot).map(
    (g) => ({
      ...g,
      checked: refreshed.has(g.repo) ? snapshot : checks.get(g.repo),
    }),
  );
  trends.snapshot = snapshot;
  trends.items.sort(
    (a, b) => a.track - b.track || (b.stars ?? 0) - (a.stars ?? 0),
  );
  for (const [name, data, indent] of [
    ["projects", projects, 1],
    ["trends", trends, 2],
    ["trend-signals", signals, 2],
  ]) {
    const path = "data/" + name + ".json";
    await writeFile(path + ".tmp", JSON.stringify(data, null, indent) + "\n");
    await rename(path + ".tmp", path);
  }
}
