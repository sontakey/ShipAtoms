import { rank, signals, weekly } from "./daily-rank.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

test("edition update is atomic, deduplicated, private and repeatable", (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "daily-test-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  fs.mkdirSync(cwd + "/data/daily", { recursive: true });
  for (const f of ["projects.json", "products.json", "daily/pool.json"])
    fs.copyFileSync("data/" + f, cwd + "/data/" + f);
  const file = cwd + "/data/daily/editions.json";
  const before = [
    { date: "2025-01-01", items: [{ repo: "78/xiaozhi-esp32" }] },
  ];
  fs.writeFileSync(file, JSON.stringify(before));
  const now = new Date().toISOString();
  fs.mkdirSync(cwd + "/.cache");
  fs.writeFileSync(
    cwd + "/.cache/daily-leads.json",
    JSON.stringify({
      at: now,
      checks: [],
      leads: [
        {
          source: "X",
          repo: "stack-chan/stack-chan",
          title: "PRIVATE RAW TEXT",
          metric: 3,
          url: "https://x.com/example/status/12",
          publishedAt: now,
          at: now,
        },
      ],
    }),
  );
  function run(limit, ...args) {
    return spawnSync(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `
let count=0
global.fetch=async url=>{
if(!url.includes("api.github.com")||++count>${limit})throw Error("unavailable")
return Response.json([{sha:"a".repeat(40),commit:{committer:{date:new Date().toISOString()}}}])
}
await import(${JSON.stringify(pathToFileURL(path.resolve("scripts/daily.mjs")).href)})
`,
        "--",
        "daily",
        ...args,
      ],
      { cwd, env: { DAILY_INPUT: "input.json" }, encoding: "utf8" },
    );
  }
  assert.match(run(4).stderr, /Need five verified projects/);
  assert.equal(fs.readFileSync(file, "utf8"), JSON.stringify(before));
  const result = run(9);
  assert.equal(result.status, 0, result.stderr);
  const saved = fs.readFileSync(file, "utf8");
  assert(!saved.includes("PRIVATE"));
  const [edition, ...rest] = JSON.parse(saved);
  assert.deepEqual(rest, before);
  assert.equal(edition.items.length, 5);
  assert.equal(edition.items[0].evidence[0].detail, "3 likes");
  assert(
    edition.items.every((i) => i.score >= 1 && i.repo !== "78/xiaozhi-esp32"),
  );
  assert.match(run(0).stdout, /Already published/);
  assert.match(run(0, "--replace-today").stderr, /Need five verified projects/);
  assert.equal(fs.readFileSync(file, "utf8"), saved);
});
test("only one in-window snapshot per platform, uncounted listings and direct links", () => {
  const at = "2026-12-27T12:00:00Z",
    end = Date.parse(at);
  const lead = {
    source: "Product Hunt",
    title: "Tool",
    at,
    publishedAt: at,
    url: "https://www.producthunt.com/products/tool",
    metric: null,
  };
  const x = {
    ...lead,
    source: "X",
    url: "https://x.com/example/status/1",
    metric: 11,
  };
  const actual = signals(
    { repo: "a/tool", aliases: ["Tool"], productHunt: "tool" },
    [
      lead,
      lead,
      x,
      { ...x, url: "https://x.com/other/status/4", metric: 60 },
      { ...x, url: "https://x.com/a/status/9?token=secret", metric: 120 },
      {
        ...x,
        source: "Reddit",
        url: "https://www.reddit.com/r/esp32/comments/abc/test/",
        publishedAt: "2025-01-01",
      },
      {
        ...x,
        source: "Hacker News",
        repo: "b/tool",
        url: "https://news.ycombinator.com/item?id=1",
      },
    ],
    end - 7 * 86400000,
    end,
  );
  assert.deepEqual(
    actual.map((e) => e.points),
    [2, 3],
  );
  assert.equal(actual[1].detail, "60 likes");
  assert(!JSON.stringify(actual).includes("secret"));
});
test("fifth slot diversifies and a weekly draft can take several picks from one day", () => {
  const entries = Array.from({ length: 6 }, (_, i) => ({
    repo: "a/" + i,
    category: "group" + i,
    evidence: [{ source: i === 5 ? "Reddit" : "X", points: i === 5 ? 2 : 3 }],
  }));
  const items = rank(entries, []);
  assert.equal(items[4].repo, "a/5");
  const week = weekly(
    [
      { date: "2026-12-27", items },
      { date: "2026-12-26", items: [{ ...items[1], score: 5 }] },
      { date: "2026-12-20", items: [{ repo: "expired", score: 100 }] },
    ],
    "2026-12-27",
  );
  assert.equal(week[0].item.repo, "a/1");
  assert.equal(new Set(week.map((w) => w.item.repo)).size, 5);
  assert.equal(week.filter((w) => w.date === "2026-12-27").length, 4);
});
