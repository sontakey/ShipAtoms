import test from "node:test";
import assert from "node:assert/strict";
import { logs, logPath } from "../lib/build-logs";
import { pages } from "../lib";
import { projects } from "../lib/catalog";
import { products } from "../lib/bench";
import { digest, mapSections } from "../lib/exports";

test("Build logs have unique routes, catalog links and public evidence", () => {
  assert.ok(logs.length);
  for (const l of logs) {
    assert.match(l.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.match(l.revision, /^[a-f0-9]{40}$/);
    assert.equal(new Date(l.date).toISOString().slice(0, 10), l.date);
    assert.ok(projects.some((p) => p.slug === l.project));
    assert.ok(products.some((p) => p.slug === l.device));
    assert.equal(pages.filter((p) => p.href === logPath(l)).length, 1);
    assert.doesNotMatch(
      JSON.stringify(l),
      /\/Users\/|\/home\/|[\w.]+@[\w.-]+\.[a-z]+|gh[pousr]_|github_pat_|Bearer |\.local\b|\/dev\//i,
    );
    for (const issue of l.community ?? []) {
      assert.match(
        issue.url,
        /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/\d+$/,
      );
      assert.ok(issue.reporter.trim() && issue.title.trim());
    }
    if (l.sha) assert.match(l.sha, /^[a-f0-9]{64}$/);
    assert.ok(l.steps.length);
    let elapsed = 0;
    for (const [label, start, seconds, exit] of l.steps) {
      assert.ok(label);
      assert.match(start, /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d{3}$/);
      assert.ok(Number.isInteger(exit) && seconds >= 0);
      elapsed += seconds;
    }
    assert.ok(l.seconds >= elapsed - 0.000001);
    if (l.outcome === "Passed") assert.ok(l.steps.every((s) => s[3] === 0));
    if (l.outcome === "Fixed") {
      assert.ok(l.fix?.trim());
      assert.equal(l.steps.at(-1)![3], 0);
    }
  }
});
test("Sitemap and both text catalogs expose each run", async () => {
  assert.ok(mapSections.includes("build-logs"));
  for (const full of [true, false]) {
    const body = await digest(full).text();
    for (const path of ["/build-logs", ...logs.map(logPath)])
      assert.ok(body.includes("https://shipatoms.com" + path + ")"), path);
  }
});
