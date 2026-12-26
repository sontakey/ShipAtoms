import { templates } from "./templates.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "verification/performance/";
const read = (f) => JSON.parse(fs.readFileSync(dir + f));
const rows = read("lighthouse.json");
const checks = read("responsive.json");
const blog = JSON.parse(fs.readFileSync("verification/blog/checks.json"));
const longest = blog.metrics.toSorted((a, b) => b.words - a.words)[0];
assert.ok(Object.values(templates).includes(longest.path));
const views = new Set(checks.rows.map((x) => x.name));
const sizes = new Set(checks.rows.map((x) => x.width + " x " + x.height));
const issues =
  checks.errors.length + checks.problems.length + checks.small.length;
const body = [],
  misses = [];
let scripts = 0;
assert.equal(rows.length, Object.keys(templates).length * 2);
for (const [name, path] of Object.entries(templates)) {
  const cells = ["[" + path + "](http://127.0.0.1:3328" + path + ")"];
  for (const mode of ["mobile", "desktop"]) {
    const id = name + "-" + mode;
    const result = read(id + ".report.json");
    const { score } = rows.find((x) => x.path === path && x.mode === mode);
    assert.equal(result.categories.performance.score * 100, score);
    assert.equal(result.finalDisplayedUrl, "http://127.0.0.1:3328" + path);
    assert.ok(fs.existsSync(dir + id + ".report.html"));
    const requests = result.audits["network-requests"].details.items;
    if (
      [
        "https://www.googletagmanager.com/gtag/js?id=G-TY7HHWE8EP",
        "https://analytics.ahrefs.com/analytics.js",
      ].every((url) =>
        requests.some((r) => r.url === url && r.statusCode === 200),
      )
    )
      scripts++;
    const stats = [
      "largest-contentful-paint",
      "total-blocking-time",
      "cumulative-layout-shift",
    ].map((k) => result.audits[k].displayValue);
    cells.push(
      "[" + score + "](" + id + ".report.html) [JSON](" + id + ".report.json)",
      stats.join(" / "),
    );
    if (score !== 100) misses.push(id + " scored " + score);
  }
  for (const width of [390, 1440])
    cells.push(
      ["dark", "light"]
        .map(
          (t) =>
            "[" + t + "](screens/" + name + "-" + width + "-" + t + ".png)",
        )
        .join(" / "),
    );
  body.push("| " + cells.join(" | ") + " |");
}
const responsive = [...sizes].map((size) => {
  const counts = ["dark", "light"].map(
    (t) =>
      checks.rows.filter(
        (x) => x.theme === t && x.width + " x " + x.height === size,
      ).length,
  );
  return (
    "| " +
    [
      size,
      ...counts,
      issues || counts.some((n) => n !== views.size) ? "Review" : "PASS",
    ].join(" | ") +
    " |"
  );
});
const summary = [
  "# ShipAtoms production performance",
  "Local Chrome on this Mac, 26 December 2026. The [build](../build.log) ran with Next.js in production mode on loopback. [Lighthouse](../../scripts/lighthouse.mjs) launches each test separately. Mobile uses the default simulated network and CPU settings. Desktop uses the desktop preset. The score links open the HTML reports. Timing columns show largest contentful paint, total blocking time and cumulative layout shift.",
  "**" +
    (misses.length ? "FAIL" : "PASS") +
    "** for the 100 target. " +
    (rows.length - misses.length) +
    " of " +
    rows.length +
    " scored 100. " +
    misses.join(". "),
  "Both analytics scripts returned HTTP 200 in " +
    scripts +
    " of " +
    rows.length +
    " reports. The tests allowed normal third-party requests. Event delivery in the analytics accounts remains unverified. The longest post was " +
    longest.path +
    " at " +
    longest.words +
    " visible article-body words in the desktop check.",
  "| Route | Mobile | LCP / TBT / CLS | Desktop | LCP / TBT / CLS | 390 px | 1440 px |\n| --- | --- | --- | --- | --- | --- | --- |\n" +
    body.join("\n"),
  "These are single local lab samples. Actual devices, network distance to the production host, caching and third-party response times can change these values. [Full metrics](lighthouse.json) include FCP and speed index. [Earlier baseline](baseline.log) predates the final responsive plates and denser lettering.",
  "## Responsive checks",
  "**" +
    (issues ? "FAIL" : "PASS") +
    "** across " +
    checks.rows.length +
    " touch-emulated layouts on " +
    views.size +
    " routes. [Raw results](responsive.json) include " +
    checks.screens.length +
    " screenshots. [Test](../../scripts/responsive.mjs) checks page overflow, control overlap, 24 px minimum control size except range sliders, scrolling regions, menus, theme selection, scene switching, pin selection and the trace calculator limits. Full motion runs separately in the [renderer checks](../studio/results.json). Physical phone behavior remains unmeasured.",
  "| Viewport in CSS pixels | Dark views | Light views | Result |\n| --- | ---: | ---: | --- |\n" +
    responsive.join("\n"),
];
fs.writeFileSync(dir + "REVIEW.md", summary.join("\n\n") + "\n");
console.log(summary[2], summary[3]);
