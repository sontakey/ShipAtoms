// Run against the production build. No browser-visible media URL before entry.
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";

const baseURL = process.env.BASE || "http://127.0.0.1:34871";
const scene = '#footer-animation [data-kinetic="cast"]';
const movie = /\/brand\/footer-cast-.*\.(mp4|webm)$/;
const errors = [];

async function open(browser, options = {}) {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 1440, height: 900 },
    ...options,
  });
  page.setDefaultTimeout(12000);
  await page.addInitScript(() => {
    localStorage.setItem("sa-dismiss", String(Date.now() + 3600000));
    localStorage.setItem("shipatoms-theme-v2", "light");
  });
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(baseURL + "/")
      ? r.continue()
      : r.abort(),
  );
  page.on("pageerror", (error) => errors.push([page.url(), error.message]));
  const requests = new Set();
  page.on("request", (r) => {
    if (movie.test(r.url())) requests.add(r.url());
  });
  const box = page.locator(scene);
  const video = box.locator("video");
  const enter = () =>
    box.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  return { page, box, video, enter, requests };
}

async function playback(browser, width) {
  const { page, box, video, enter, requests } = await open(browser, {
    viewport: { width, height: 844 },
    hasTouch: width < 500,
  });
  await page.goto("/tools");
  assert.equal(requests.size, 0);
  assert.equal(await video.getAttribute("src"), null);
  await enter();
  await page.waitForFunction(
    () => document.querySelector("footer video")?.currentTime > 0.3,
  );
  const button = box.getByRole("button");
  const src = await video.evaluate((v) => v.currentSrc);
  assert.match(src, width < 500 ? /day-mobile\./ : /day\./);
  assert.equal(requests.size, 1);
  assert.ok(
    await video.evaluate(
      (v) =>
        v.muted &&
        v.loop &&
        v.hasAttribute("playsinline") &&
        !v.controls &&
        Math.abs(v.duration - 10) < 0.01,
    ),
  );
  assert.equal(
    await button.getAttribute("aria-label"),
    "Pause footer animation",
  );
  const target = await button.boundingBox();
  assert.ok(target.width >= 44 && target.height >= 44);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForFunction(
    () => document.querySelector("footer video")?.paused,
  );
  await enter();
  await page.waitForFunction(
    () => !document.querySelector("footer video")?.paused,
  );
  if (width < 500) await button.tap();
  else await button.press("Space");
  await box.getByRole("button", { name: "Resume footer animation" }).waitFor();
  const time = await video.evaluate((v) => v.currentTime);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForFunction(
    () =>
      document.querySelector("footer video").getBoundingClientRect().top >
      innerHeight,
  );
  await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
  await page.waitForTimeout(150);
  assert.equal(requests.size, 1, "no offscreen theme download");
  await enter();
  await page.waitForFunction(() => {
    const v = document.querySelector("footer video");
    return (
      v?.currentSrc.includes("night") &&
      v.closest("[data-ready]") !== null &&
      v.readyState >= 2 &&
      !v.seeking
    );
  });
  assert.ok(
    await video.evaluate(
      (v, t) => v.paused && Math.abs(v.currentTime - t) < 0.1,
      time,
    ),
  );
  assert.equal(requests.size, 2);
  await button.press("Enter");
  await page.waitForFunction(
    (t) => document.querySelector("footer video").currentTime > t + 0.1,
    time,
  );
  await video.evaluate((v) => {
    v.currentTime = 9.8;
  });
  await page.waitForFunction(
    () => document.querySelector("footer video").currentTime < 1,
  );
  // Check visibility independently of the intersection observer.
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  assert.ok(await video.evaluate((v) => v.paused));
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForFunction(
    () => !document.querySelector("footer video")?.paused,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button.waitFor({ state: "detached" });
  assert.equal(await video.getAttribute("src"), null);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await button.waitFor();
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  await page.close();
}

async function fallbacks(browser) {
  for (const mode of [
    "reduced",
    "saver",
    "no-js",
    "denied",
    "webm",
    "unavailable",
  ]) {
    const { page, box, video, enter, requests } = await open(browser, {
      javaScriptEnabled: mode !== "no-js",
      reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
    });
    if (mode === "saver")
      await page.addInitScript(() =>
        Object.defineProperty(navigator, "connection", {
          value: { saveData: true },
        }),
      );
    if (mode === "denied")
      await page.addInitScript(() => {
        HTMLVideoElement.prototype.play = () =>
          Promise.reject(
            new DOMException("Autoplay blocked", "NotAllowedError"),
          );
      });
    if (mode === "webm")
      await page.route("**/brand/footer-cast-*.mp4", (r) => r.abort());
    if (mode === "unavailable") await page.route(movie, (r) => r.abort());
    await page.goto("/tools");
    await enter();
    await page.waitForFunction(
      () =>
        document.querySelector("footer [data-kinetic=cast] img")?.naturalWidth >
        0,
    );
    if (mode === "webm") {
      await box.getByRole("button").waitFor();
      assert.match(await video.evaluate((v) => v.currentSrc), /\.webm$/);
    } else {
      if (mode === "unavailable")
        await page.waitForFunction(() =>
          performance
            .getEntriesByType("resource")
            .some((e) => e.name.includes("footer-cast-day.webm")),
        );
      await page.waitForTimeout(350);
      assert.equal(
        await box.locator("img").evaluate((i) => getComputedStyle(i).opacity),
        "1",
        mode,
      );
      assert.equal(await box.locator("button").count(), 0, mode);
      assert.equal(await video.getAttribute("src"), null, mode);
      if (["no-js", "reduced", "saver"].includes(mode))
        assert.equal(requests.size, 0, mode);
    }
    await page.close();
  }
}

async function interactions(browser) {
  const { page } = await open(browser);
  await page.goto("/tools");
  const brand = page.locator("header .brand");
  await brand.hover();
  const effects = (el) =>
    el.evaluate(
      (e) =>
        e
          .getAnimations({ subtree: true })
          .filter((a) => a instanceof CSSAnimation).length,
    );
  assert.equal(await effects(brand), 3);
  const art = page.locator(".tool-card .tool-preview");
  assert.ok((await art.count()) >= 10);
  for (const svg of await art.all()) {
    await svg.hover();
    assert.ok(
      await effects(svg),
      await svg.locator("../..").getAttribute("href"),
    );
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await brand.hover();
  assert.equal(await effects(brand), 0);
  await art.first().hover();
  assert.equal(await effects(art.first()), 0);

  await page.goto(
    "/tools/led-resistor-calculator?supply=5&forward=3.2&ma=20&count=1&color=Blue#convert",
  );
  const lamp = page.locator('[data-instrument="led"]');
  await page
    .locator("#convert button[aria-pressed=true]", { hasText: "Blue" })
    .waitFor();
  assert.equal(await effects(lamp), 0);
  const glow = lamp.locator("ellipse[fill^='url']");
  await glow.waitFor();
  await page.getByRole("button", { name: "White 3.2 V" }).click();
  assert.equal(
    await page.locator("#convert button[aria-pressed=true]").innerText(),
    "White 3.2 V",
  );
  await page.getByLabel("Supply voltage (V)").fill("1");
  await glow.waitFor({ state: "detached" });
  await page.getByLabel("Supply voltage (V)").fill("5");
  await glow.waitFor();
  await page.getByRole("button", { name: "IR 1.4 V" }).click();
  await glow.waitFor({ state: "detached" });

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/tools/pcb-trace-width-calculator#convert");
  const trace = page.locator('[data-instrument="trace"] g[stroke-width]');
  const before = Number(await trace.getAttribute("stroke-width"));
  await page.getByRole("button", { name: "Internal", exact: true }).click();
  assert.ok(Number(await trace.getAttribute("stroke-width")) > before);
  await page.getByLabel("Current (A)").fill("40");
  await page.locator("#convert [role=alert]").waitFor();
  assert.equal(await trace.locator("..").getAttribute("opacity"), "0");

  await page.goto("/tools/battery-life-calculator#convert");
  const segments = page.locator('[data-instrument="battery"] g[style]');
  await page.getByRole("button", { name: "500 mAh LiPo" }).click();
  await page.getByLabel("Usable capacity (%)").fill("55");
  assert.deepEqual(
    await segments.evaluateAll((items) =>
      items.map((i) => Number(i.style.opacity)),
    ),
    [1, 1, 1, 1, 1, 0.5, 0, 0, 0, 0],
  );

  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.locator("header .burger");
  await menu.press("Enter");
  await page.locator("#main-navigation button:focus").waitFor();
  const resources = page
    .locator("#main-navigation")
    .getByRole("button", { name: "Resources" });
  await resources.press("ArrowDown");
  await page.locator("#nav-Resources a:focus").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await menu.getAttribute("aria-expanded"), "true");
  assert.equal(await resources.getAttribute("aria-expanded"), "false");
  assert.ok(await resources.evaluate((e) => document.activeElement === e));
  await page.keyboard.press("Escape");
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  assert.ok(await menu.evaluate((e) => document.activeElement === e));
  const directory = page
    .locator('footer nav[aria-label="Footer"]')
    .getByRole("button", { name: "Directory", exact: true });
  await directory.press("Space");
  assert.equal(await directory.getAttribute("aria-expanded"), "true");
  await directory.press("Enter");
  assert.equal(await directory.getAttribute("aria-expanded"), "false");
  await page.setViewportSize({ width: 1440, height: 900 });

  // Observe the start event so the check also works when a slow machine
  // finishes the short animation between two Playwright round trips.
  await page.addInitScript(() => {
    window.bookmarks = 0;
    document.addEventListener("animationstart", (event) => {
      if (event.animationName === "bookmark-in") window.bookmarks++;
    });
  });
  await page.goto("/catalog?q=StackChan");
  const save = page.locator(".uGrid .card-save").first();
  await save.click();
  await page.waitForFunction(() => window.bookmarks === 1);
  const path = await save.getAttribute("data-save");
  await page.reload();
  await page.locator(".uGrid .card-save[aria-pressed=true]").first().waitFor();
  assert.equal(await effects(save), 0);
  assert.equal(await page.evaluate(() => window.bookmarks), 0);
  await page.goto(path);
  const detail = page.locator(".project-save button");
  await page.locator(".project-save button[aria-pressed=true]").waitFor();
  await detail.click();
  assert.equal(await effects(detail.locator(".bookmark")), 0);
  assert.equal(await page.evaluate(() => window.bookmarks), 0);
  await detail.click();
  await page.waitForFunction(() => window.bookmarks === 1);
  await page.close();
}

for (const name of (process.env.BROWSERS || "chromium").split(",")) {
  const browser = await { chromium, firefox, webkit }[name].launch({
    executablePath: process.env[name.toUpperCase() + "_EXECUTABLE_PATH"],
  });
  try {
    for (const width of [1440, 320]) await playback(browser, width);
    console.log(
      name,
      "footer playback, viewport, pause, theme, loop and live preferences passed",
    );
    if (name === "chromium") {
      await fallbacks(browser);
      await interactions(browser);
      console.log("Still, codec recovery, diagrams, lockup and saves passed");
    }
  } finally {
    await browser.close();
  }
}
assert.deepEqual(errors, []);
