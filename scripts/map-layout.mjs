import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.BASE || "http://127.0.0.1:34871";
const browser = await chromium.launch({ channel: "chrome" });
try {
  // Separate font reflow from hydration at Lighthouse's mobile viewport.
  const page = await browser.newPage({
    viewport: { width: 412, height: 823 },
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
  const original = await positions();
  assert.equal(original.length, 3);
  assert.equal(
    await page.locator('.registry a[href^="/projects/"]').count(),
    357,
  );
  fonts.resolve();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  assert.deepEqual(await positions(), original, "Font swap moved the map");
  scripts.resolve();
  await page.locator('.constellation[viewBox="0 0 500 1104"]').waitFor();
  assert.deepEqual(await positions(), original, "Hydration moved the map");
  console.log("Map, SVG and inspector positions remained stable", original);
} finally {
  await browser.close();
}
