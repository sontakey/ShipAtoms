import { githubReader, interest } from "./daily-github.mjs";
import { shortlist } from "./daily-catalog.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { rank, signals } from "./daily-rank.mjs";
const read = (p) => JSON.parse(fs.readFileSync(p));
const chicago = (d) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(d);
const file = "data/daily/editions.json",
  editions = read(file),
  date = chicago(new Date());
if (
  editions.some((e) => e.date === date) &&
  !process.argv.includes("--replace-today")
) {
  console.log("Already published", date);
  process.exit(0);
}
const { leads, checks, at } = read(".cache/daily-leads.json");
const end = Date.now(),
  start = end - 7 * 86400000;
assert(
  chicago(new Date(at)) === date && end - Date.parse(at) < 6 * 3600000,
  "Refresh discovery first",
);
const projects = read("data/projects.json"),
  products = read("data/products.json");
const candidates = [];
const github = await githubReader();
for (const { aliases, productHunt, ...c } of shortlist(
  projects,
  read("data/daily/pool.json"),
  leads,
  date,
)) {
  assert(/^[\w.-]+\/[\w.-]+$/.test(c.repo));
  const project = projects.find((p) => p.repo === c.repo)?.slug || null;
  if (c.device)
    assert(products.some((p) => p.slug === c.device && p.image.path));
  const evidence = signals({ ...c, aliases, productHunt }, leads, start, end);
  const url = "https://github.com/" + c.repo;
  try {
    const gh = await interest(c.repo, end, github);
    const detail = gh.pages
      ? (gh.limited ? "At least " : "") +
        gh.count +
        " public star events in 48 hours (" +
        gh.pages +
        (gh.pages === 1 ? " page checked)" : " pages checked)")
      : "Star events unavailable";
    const trending = evidence.find((e) => e.source === "GitHub");
    if (gh.pages)
      evidence.push({
        source: "GitHub",
        url: gh.url,
        at: gh.at,
        detail,
        points: trending ? 0 : gh.points,
      });
    checks.push({
      source: "GitHub",
      url,
      status: c.name + " · " + detail + " · " + gh.total + " cumulative stars",
      at: gh.at,
    });
    candidates.push({
      ...c,
      project,
      evidence,
      cumulative: gh.total,
      totalAt: gh.totalAt,
      starEvents: gh.count,
    });
  } catch (e) {
    checks.push({
      source: "GitHub",
      url,
      status:
        c.name + " · unavailable " + (e.message.match(/^HTTP \d+$/)?.[0] || ""),
      at: new Date().toISOString(),
    });
  }
}
const history = editions.filter((e) => e.date !== date);
const items = rank(candidates, history);
console.table(
  candidates.map((c) => ({
    name: c.name,
    evidence: c.evidence.map((e) => e.source + " " + e.detail).join(", "),
  })),
);
console.table(items.map(({ name, score }) => ({ name, score })));
assert.equal(chicago(new Date()), date);
const tmp = file + "." + process.pid;
fs.writeFileSync(
  tmp,
  JSON.stringify(
    [
      {
        date,
        method: "interest-v2",
        cutoff: new Date(end).toISOString(),
        items,
        checks,
      },
      ...history,
    ],
    null,
    2,
  ) + "\n",
);
fs.renameSync(tmp, file);
