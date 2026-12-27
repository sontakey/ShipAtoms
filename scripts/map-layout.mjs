import assert from "node:assert/strict";
import projects from "../data/projects.json" with { type: "json" };
import { chromium } from "playwright";

const base = process.env.BASE || "http://127.0.0.1:34871";
const browser = await chromium.launch({ channel: "chrome" });
try {
  // Include both sides of the fallback/Switzer wrap threshold and the map breakpoint.
  for (const width of [
    320, 360, 375, 389, 390, 393, 394, 400, 401, 412, 415, 430, 480, 640,
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 823 },
      isMobile: true,
    });
    const fonts = Promise.withResolvers();
    const scripts = Promise.withResolvers();
    await page.route("**/*", async (route) => {
      const request = route.request();
      if (!request.url().startsWith(base + "/")) return route.abort();
      if (request.resourceType() === "font") await fonts.promise;
      if (request.resourceType() === "script") await scripts.promise;
      await route.continue();
    });
    await page.goto(base + "/authors", { waitUntil: "commit" });
    const map = page.locator(".atlas");
    await map.waitFor({ state: "visible" });
    const positions = () =>
      page
        .locator(".atlas, .constellation, .inspector")
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getBoundingClientRect().top),
        );
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    const intro = page.locator(".mapTitle p");
    const family = await intro.evaluate((n) => getComputedStyle(n).fontFamily);
    assert.match(family, /^"?switzer"?[, ]/i);
    const original = await positions();
    assert.equal(original.length, 3);
    assert.equal(
      await page.locator('.registry a[href^="/projects/"]').count(),
      projects.length,
    );
    fonts.resolve();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    assert.ok(
      await intro.evaluate((n) =>
        document.fonts.check(
          "400 16px " + getComputedStyle(n).fontFamily,
          n.textContent,
        ),
      ),
    );
    assert.deepEqual(
      await positions(),
      original,
      "Font swap moved the map at " + width,
    );
    scripts.resolve();
    await page.locator('.constellation[viewBox="0 0 500 1104"]').waitFor();
    assert.deepEqual(await positions(), original, "Hydration moved the map");
    console.log(
      width,
      "Map, SVG and inspector positions remained stable",
      original,
    );
    await page.close();
  }
} finally {
  await browser.close();
}
