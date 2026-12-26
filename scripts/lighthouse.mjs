import { templates } from "./templates.mjs";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "verification/performance/",
  base = process.env.BASE || "http://127.0.0.1:3328";
fs.mkdirSync(dir, { recursive: true });
const files = process.argv.slice(2);
const summary = [];
for (const [name, path] of Object.entries(templates)) {
  for (const mode of ["mobile", "desktop"]) {
    const key = name + "-" + mode;
    if (files.length && !files.includes(key) && !files.includes(name)) continue;
    const prefix = dir + key;
    const flags = [
      base + path,
      "--only-categories=performance",
      "--chrome-flags=--headless",
      "--output=json",
      "--output=html",
      "--output-path=" + prefix,
      "--quiet",
    ];
    if (mode === "desktop") flags.push("--preset=desktop");
    const proc = spawnSync("node_modules/.bin/lighthouse", flags, {
      stdio: "inherit",
      timeout: 120000,
    });
    assert.equal(proc.status, 0, key + " failed");
    const lhr = JSON.parse(fs.readFileSync(prefix + ".report.json"));
    assert.equal(lhr.configSettings.formFactor, mode);
    assert.equal(lhr.configSettings.throttlingMethod, "simulate");
    assert.equal(lhr.finalDisplayedUrl, base + path);
    assert.ok(!lhr.runtimeError);
    const row = {
      name,
      path,
      mode,
      score: lhr.categories.performance.score * 100,
    };
    for (const k of [
      "first-contentful-paint",
      "largest-contentful-paint",
      "total-blocking-time",
      "speed-index",
      "cumulative-layout-shift",
    ])
      row[k] = lhr.audits[k].numericValue;
    summary.push(row);
    console.log(
      key,
      row.score,
      lhr.audits["largest-contentful-paint"].displayValue,
      lhr.audits["total-blocking-time"].displayValue,
    );
  }
}
if (!files.length)
  fs.writeFileSync(dir + "lighthouse.json", JSON.stringify(summary, null, 2));
