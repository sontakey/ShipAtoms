// Use the same Lighthouse presets as scripts/lighthouse.mjs. Keep the full
// machine-readable reports alongside the studio's visual evidence.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const dir = process.env.PCB_EVIDENCE || "verification/pcb-art-v2";
const url =
  (process.env.BASE || "http://127.0.0.1:3598") + "/tools/pcb-art-studio";
mkdirSync(dir, { recursive: true });
const results = {};
for (const mode of ["mobile", "desktop"]) {
  const report = dir + "/lighthouse-" + mode + ".json";
  execFileSync(
    "node_modules/.bin/lighthouse",
    [
      url,
      "--only-categories=performance",
      "--chrome-flags=--headless --disable-background-networking",
      "--output=json",
      "--output-path=" + report,
      "--quiet",
      ...(mode === "desktop" ? ["--preset=desktop"] : []),
    ],
    { stdio: "inherit", timeout: 135000 },
  );
  const data = JSON.parse(readFileSync(report, "utf8"));
  assert.equal(data.finalDisplayedUrl, url);
  assert.equal(data.configSettings.formFactor, mode);
  assert.equal(data.configSettings.throttlingMethod, "simulate");
  assert.ok(!data.runtimeError);
  const audits = data.audits;
  const metric = (k) => Math.round(audits[k].numericValue);
  results[mode] = {
    lighthouse: data.lighthouseVersion,
    performance: Math.round(data.categories.performance.score * 100),
    fcpMs: metric("first-contentful-paint"),
    lcpMs: metric("largest-contentful-paint"),
    tbtMs: metric("total-blocking-time"),
    speedIndexMs: metric("speed-index"),
    cls: audits["cumulative-layout-shift"].numericValue,
    requests: audits["network-requests"].details.items.length,
  };
  console.log(mode, results[mode]);
}
writeFileSync(
  dir + "/lighthouse-summary.json",
  JSON.stringify(results, null, 2) + "\n",
);
