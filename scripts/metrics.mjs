import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:3328";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--disable-background-networking"],
});
const results = { contrast: {}, motion: [], issues: [] };
const context = await browser.newContext({
  viewport: { width: 1440, height: 960 },
  hasTouch: true,
});
await context.route("**/*", (route) =>
  route.request().url().startsWith(base) ? route.continue() : route.abort(),
);
const page = await context.newPage();
await page.addInitScript(() => {
  window.shifts = 0;
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      if (!e.hadRecentInput) window.shifts += e.value;
  }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((list) => {
    window.lcp = list.getEntries().at(-1)?.startTime;
  }).observe({ type: "largest-contentful-paint", buffered: true });
});
try {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width > 600 ? 960 : 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(base);
    // Film-first hero: every visitor starts with the pre-rendered film.
    await page.locator(".main-view .stage video.hero-film").waitFor();
    await page.waitForTimeout(1500);
    const sample = await page.evaluate(async () => {
      const video = document.querySelector(".main-view .stage video.hero-film");
      const frames = () =>
        video.getVideoPlaybackQuality?.().totalVideoFrames ??
        video.currentTime * 24;
      const first = frames();
      const start = performance.now();
      await new Promise((resolve) => setTimeout(resolve, 2500));
      return {
        fps:
          Math.round(((frames() - first) * 10000) / (performance.now() - start)) /
          10,
        renderer: "film " + (video.currentSrc.split("/").pop() || ""),
        canvas: !!document.querySelector(".main-view .stage canvas"),
        lcpMs: Math.round(window.lcp),
        cls: window.shifts,
      };
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page
      .locator(".main-view :is(canvas, video.hero-film)")
      .waitFor({ state: "detached" });
    const el = page.locator(".main-view .stage");
    // Drag the hardware itself. The full-size stage now also runs behind
    // selectable text, where a selection highlight would change the pixels.
    const rect = await el.locator(".hero-focus").boundingBox(),
      x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2;
    const before = await el.screenshot();
    if (width === 390) {
      const cdp = await context.newCDPSession(page);
      for (const [type, offset] of [
        ["touchStart", 0],
        ["touchMove", 65],
        ["touchEnd", 0],
      ])
        await cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: type === "touchEnd" ? [] : [{ x: x + offset, y }],
        });
    } else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 65, y);
      await page.mouse.up();
      await page.mouse.move(2, 2);
    }
    const different = !(await el.screenshot()).equals(before);
    results.motion.push({ width, ...sample, dragChanged: different });
    assert.equal(different, false, "reduced motion keeps the hero still");
  }
  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await page.locator(".theme").click();
    let min = Infinity,
      count = 0;
    const pairs = new Set();
    for (const path of [
      "/",
      "/directory",
      "/vibe-manufacturing",
      "/tools/esp32-pinout",
      "/tools/fab-estimator",
      "/tools/heat-set-insert-calculator",
      "/charts/heat-set-insert-dimensions",
      "/glossary/bits-to-atoms",
      "/compare/jlcpcb-vs-pcbway",
      "/projects/armoredturtle--boxturtle",
    ]) {
      await page.goto(base + path);
      if (path === "/") await page.locator(".hero-caption a").hover();
      const data = await page.evaluate(() => {
        // Computed CSS can use color(srgb ...) with fractional channels after
        // color-mix(). Resolve all color spaces to the same 8-bit sRGB scale.
        const pixel = new OffscreenCanvas(1, 1).getContext("2d", {
          willReadFrequently: true,
        });
        const colors = new Map();
        function rgb(str) {
          if (!colors.has(str)) {
            pixel.clearRect(0, 0, 1, 1);
            pixel.fillStyle = str;
            pixel.fillRect(0, 0, 1, 1);
            const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
            colors.set(str, [r, g, b, a / 255]);
          }
          return colors.get(str);
        }
        function light(c) {
          return c
            .slice(0, 3)
            .reduce(
              (acc, n, i) =>
                acc +
                [0.2126, 0.7152, 0.0722][i] *
                  (n <= 10 ? n / 3294.6 : ((n / 255 + 0.055) / 1.055) ** 2.4),
              0,
            );
        }
        const out = [];
        for (const e of document.querySelectorAll("body *")) {
          const style = getComputedStyle(e);
          if (
            !e.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            }) ||
            (!["INPUT", "SELECT"].includes(e.tagName) &&
              ![...e.childNodes].some(
                (n) => n.nodeType === 3 && n.textContent.trim(),
              ))
          )
            continue;
          let bg = [],
            node = e;
          while (node) {
            bg = rgb(getComputedStyle(node).backgroundColor);
            if (bg.length === 3 || bg[3] > 0.8) break;
            node = node.parentElement;
          }
          const fg = rgb(
            e instanceof SVGTextElement ? style.fill : style.color,
          );
          const a = light(fg) + 0.05,
            b = light(bg) + 0.05,
            ratio = Math.max(a / b, b / a);
          out.push({
            el: e.tagName,
            text: e.textContent.slice(0, 50),
            pair: [fg, bg].join("/"),
            ratio,
          });
        }
        return out;
      });
      for (const entry of data) {
        min = Math.min(min, entry.ratio);
        pairs.add(entry.pair);
        count++;
        if (entry.ratio < 4.5) results.issues.push({ theme, path, ...entry });
      }
    }
    results.contrast[theme] = {
      minimum: min,
      checks: count,
      pairs: [...pairs],
    };
  }
  const invalid = await context.request.post(base + "/api/subscribe", {
    data: { email: "invalid" },
  });
  assert.equal(invalid.status(), 400);
  if (await page.locator("footer form").count())
    throw Error("Skip webhook test on a configured service");
  const off = await context.request.post(base + "/api/subscribe", {
    data: { email: "test@example.invalid" },
  });
  assert.equal(off.status(), 503);
  results.subscribe = [invalid.status(), off.status()];
} finally {
  fs.writeFileSync(
    "verification/metrics.json",
    JSON.stringify(results, null, 2),
  );
  console.log(results.motion, results.issues.slice(0, 5));
  await browser.close();
}

assert.deepEqual(results.issues, []);
