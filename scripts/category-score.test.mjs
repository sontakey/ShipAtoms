import test from "node:test";
import assert from "node:assert/strict";
import { score, summarize } from "./category-score.mjs";
const day = "2026-12-28";
const x = {
  repo: "org/tool",
  name: "Tool",
  href: "/tool",
  groups: ["cad"],
  stargazerCount: 50,
  forkCount: 10,
  pushedAt: day,
  createdAt: "2025-01-01",
};
test("baseline uses lifetime activity without invented changes", () => {
  const t = score(day, x);
  assert.equal(t.d7, null);
  assert.equal(t.d30, null);
  assert.ok(t.velocity > 0);
  const c = summarize(day, [t], {}, "cad");
  assert.equal(c.picks.length, 1);
  assert.deepEqual(c.changes["New entries"], []);
});
test("seven and thirty day gains use measured counts", () => {
  const t = score(day, x, { stars: 43, forks: 10 }, { stars: 10, forks: 0 });
  assert.deepEqual(t.d7, { stars: 7, forks: 0 });
  assert.equal(t.velocity, 1.3);
  assert.equal(
    summarize(
      day,
      [t],
      { ready: true, [x.repo]: { groups: ["cad"], score: 80 } },
      "cad",
    ).changes.Cooling.length,
    1,
  );
});
test("quiet projects decay, recent releases restore activity and archives never rank", () => {
  const quiet = { ...x, pushedAt: "2026-06-01" };
  assert.ok(score(day, quiet).score < score(day, x).score / 4);
  assert.equal(score(day, quiet).status, "quiet");
  assert.equal(
    score(day, { ...quiet, latestRelease: { publishedAt: day } }).status,
    "active",
  );
  assert.equal(score(day, { ...x, isArchived: true }).score, 0);
});
import { comparisons } from "./category-score.mjs";
test("missed mornings use the closest older observations and actual rates", () => {
  assert.deepEqual(
    comparisons(day, ["2026-12-20", "2026-12-22", "2026-11-27", day]),
    { short: "2026-12-20", long: "2026-11-27" },
  );
  assert.deepEqual(comparisons(day, ["2026-12-27", day]), {
    short: "2026-12-27",
    long: null,
  });
  assert.equal(
    score(day, x, { stars: 42, forks: 10 }, null, {}, null, 8).velocity,
    1,
  );
  assert.equal(score(day, x).freshness, "Updated today");
});
test("a quiet star leader cannot displace active or early projects", () => {
  const rows = [
    x,
    { ...x, repo: "stale", pushedAt: "2024-07-01", stargazerCount: 1000000 },
    { ...x, repo: "fast", forkCount: 1 },
    { ...x, repo: "watch", early: true, stargazerCount: 1, forkCount: 0 },
  ].map((t) => score(day, { ...t, name: t.repo, href: "/" + t.repo }));
  assert.deepEqual(
    summarize(day, rows, {}).picks.map((p) => p.name),
    [x.repo, "fast", "watch"],
  );
});
