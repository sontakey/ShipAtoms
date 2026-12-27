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
  fs.writeFileSync(
    cwd + "/input.json",
    JSON.stringify({
      observedAt: now,
      items: [
        {
          publishedAt: now,
          repo: "stack-chan/stack-chan",
          source: "X",
          url: "https://x.com/example/status/12",
          metrics: { like_count: 3 },
          text: "PRIVATE RAW TEXT",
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
return Response.json([{type:"WatchEvent",created_at:new Date().toISOString()},{type:"WatchEvent",created_at:"2000-01-01"}])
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
  assert.equal(edition.items[0].mentions[0].detail, "3 likes");
  assert(
    edition.items.every((i) => i.stars === 1 && i.repo !== "78/xiaozhi-esp32"),
  );
  assert.match(run(0).stdout, /Already published/);
  assert.match(run(0, "--replace-today").stderr, /Need five verified projects/);
  assert.equal(fs.readFileSync(file, "utf8"), saved);
});
