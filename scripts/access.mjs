import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:3328";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl", "--disable-background-networking"],
});
const results = [];
const page = await browser.newPage({
  reducedMotion: "reduce",
  viewport: { width: 1360, height: 900 },
});
await page.route("**/*", (r) =>
  r.request().url().startsWith(base) ? r.continue() : r.abort(),
);
await page.addInitScript(() =>
  Object.defineProperty(navigator, "gpu", { value: undefined }),
);
try {
  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await page.locator(".theme").click();
    for (const path of [
      "/",
      "/tools/heat-set-insert-calculator",
      "/tools/esp32-pinout",
      "/tools/fab-estimator",
      "/charts/pcb-trace-width-current-chart",
      "/compare/esp32-s3-vs-esp32-c3",
      "/glossary/bits-to-atoms",
      "/directory",
      "/projects/armoredturtle--boxturtle",
      "/guides/prompt-to-pcb",
      "/vibe-manufacturing",
    ]) {
      await page.goto(base + path);
      await page.waitForFunction(
        (t) => (document.documentElement.dataset.theme || "light") === t,
        theme,
      );
      await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
      if (path === "/") {
        await page.locator(".main-view .stage canvas").waitFor();
        assert.ok(
          await page
            .locator(".main-view .stage canvas")
            .evaluate((c) => !!c.getContext("2d")),
        );
        await page.screenshot({
          path: "verification/fallback-" + theme + ".png",
        });
        await page.locator(".main-view .stage").hover();
        await page.locator("nav button").first().click();
      }
      const result = await page.evaluate(async () => {
        const report = await axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
          },
        });
        const summarize = (v) => ({
          id: v.id,
          targets: v.nodes.slice(0, 4).map((n) => n.target.join(" ")),
          reason: v.nodes[0].failureSummary,
        });
        return {
          violations: report.violations.map(summarize),
          review: report.incomplete
            .filter((v) => v.id === "color-contrast")
            .map(summarize),
        };
      });
      results.push({ theme, path, ...result });
    }
  }
} finally {
  await browser.close();
  fs.writeFileSync(
    "verification/accessibility.json",
    JSON.stringify(results, null, 2),
  );
  console.log(
    results.length,
    "pages tested, violations",
    results.flatMap((r) => r.violations).map((v) => v.id),
  );
}
