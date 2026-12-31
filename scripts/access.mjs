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
      "/projects/ruvnet--ruview",
      "/projects/ahujasid--mcp-for-blender",
      "/projects/78--xiaozhi-esp32",
      "/projects/pollen-robotics--microduck",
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
        // Construction now uses a still instead of creating the video when
        // motion is reduced. Verify the actual fallback in the current hero.
        const poster = page.locator(".main-view .stage .buildFallback");
        await poster.waitFor();
        assert.ok(
          await poster.evaluate((img) => img.complete && img.naturalWidth > 0),
        );
        assert.equal(await page.locator(".main-view .stage video").count(), 0);
        await page.screenshot({
          path: "verification/fallback-" + theme + ".png",
        });
        await page.locator(".hero-caption a").hover();
        await page.locator("nav button").first().click();
      }
      if (path.startsWith("/projects/")) {
        const player = page.locator("#animation [data-ready]");
        await player.scrollIntoViewIfNeeded();
        await player.getByRole("button", { name: "Play animation" }).waitFor();
        assert.equal(await player.locator("video source").count(), 0);
        assert.equal(
          await player.locator("input, video[controls], [role=slider]").count(),
          0,
        );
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
