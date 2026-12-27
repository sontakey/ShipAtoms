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
  const url =
    "https://api.github.com/repos/" +
    c.repo +
    "/commits?per_page=1&since=" +
    new Date(start).toISOString() +
    "&until=" +
    new Date(end).toISOString();
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw Error("HTTP " + r.status);
    const commits = await r.json();
    assert(Array.isArray(commits));
    const observed = new Date().toISOString();
    if (commits.length && !evidence.some((e) => e.source === "GitHub")) {
      const commit = commits[0];
      assert(/^[a-f0-9]{40}$/.test(commit.sha));
      evidence.push({
        source: "GitHub",
        url: "https://github.com/" + c.repo + "/commit/" + commit.sha,
        at: observed,
        detail: "Default branch commit",
        points: 1,
        publishedAt: commit.commit.committer.date,
      });
    }
    checks.push({
      source: "GitHub",
      url,
      status:
        c.name + (commits.length ? " · recent commit" : " · no recent commit"),
      at: observed,
    });
    // A successful repository lookup is required even for community-only picks.
    candidates.push({ ...c, project, evidence });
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
    [{ date, cutoff: new Date(end).toISOString(), items, checks }, ...history],
    null,
    2,
  ) + "\n",
);
fs.renameSync(tmp, file);
