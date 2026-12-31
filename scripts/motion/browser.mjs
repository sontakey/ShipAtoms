// Run against a local production build. Optional BROWSERS=chromium,firefox,webkit.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, firefox, webkit } from "playwright";
import { tsImport } from "tsx/esm/api";

const { motionFor } = await tsImport(
  "../../lib/projectMotion.ts",
  import.meta.url,
);
const { projects } = await tsImport("../../lib/catalog.ts", import.meta.url);

const baseURL = process.env.BASE || "http://127.0.0.1:34871";
const shots = process.env.MOTION_SHOTS;
if (shots) mkdirSync(shots, { recursive: true });
const examples = [
  "ruvnet--ruview",
  "ahujasid--mcp-for-blender",
  "78--xiaozhi-esp32",
  "pollen-robotics--microduck",
];
const videoFile = /\.(mp4|webm)(?:\?|$)/;
const errors = [];
// Firefox preserves trailing zeros when a script sets the range value.
const seconds = (range) => range.evaluate((input) => input.valueAsNumber);
const currentFilms = projects
  .filter((p) => "film" in motionFor(p))
  .map((p) => p.slug);
const primary = currentFilms[0] ?? examples[0];

async function open(browser, options = {}, theme = "light") {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    ...options,
  });
  page.setDefaultTimeout(10000);
  await page.addInitScript((t) => {
    localStorage.setItem("sa-dismiss", String(Date.now() + 3600000));
    localStorage.setItem("shipatoms-theme-v2", t);
  }, theme);
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(baseURL + "/")
      ? r.continue()
      : r.abort(),
  );
  page.on("pageerror", (e) => errors.push([page.url(), e.message]));
  return page;
}

async function visit(page, slug) {
  await page.goto("/projects/" + slug);
  const box = page.locator("#animation .motion-player[data-ready]");
  await box.waitFor();
  await box.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  return box;
}

async function interactions(browser) {
  const page = await open(browser);
  let requests = 0;
  page.on("request", (r) => {
    if (videoFile.test(r.url())) requests++;
  });
  for (const slug of examples) {
    const before = requests;
    const box = await visit(page, slug);
    const range = box.getByRole("slider");
    const video = box.locator("video");
    const film = (await video.count()) > 0;
    assert.equal(
      film,
      currentFilms.includes(slug),
      slug + " does not match its current source pin",
    );
    await page.waitForTimeout(150);
    assert.equal(
      requests,
      before,
      slug + " should not preload a movie with reduced motion",
    );
    assert.equal(await seconds(range), 0);
    await range.press("ArrowRight");
    if (film)
      await page.waitForFunction(() => {
        const v = document.querySelector("#animation video");
        return (
          v.readyState >= 2 &&
          !v.seeking &&
          Math.abs(v.currentTime - 0.1) < 0.03
        );
      });
    assert.equal(await seconds(range), 0.1, slug);
    assert.equal(
      await range.getAttribute("aria-valuetext"),
      "0.1 of 8 seconds",
    );
    const picture = box.locator(".motion-picture");
    const still = await picture.screenshot();
    await box.getByRole("button", { name: "Play animation" }).click();
    await page.waitForFunction(
      () => document.querySelector("#animation input").valueAsNumber > 0.6,
    );
    await box.getByRole("button", { name: "Pause animation" }).click();
    const time = await seconds(range);
    await page.waitForTimeout(160);
    assert.equal(await seconds(range), time, "pause");
    assert.ok(
      !still.equals(await picture.screenshot()),
      slug + " frozen picture",
    );
    await range.press("Home");
    assert.equal(await seconds(range), 0);
    await box.getByRole("button", { name: "View full screen" }).click();
    await box.locator('button[aria-label="Exit full screen"]').waitFor();
    // Firefox changes the viewport to the physical display in full screen.
    await page.waitForFunction(() => {
      const rect = document
        .querySelector("#animation .motion-player")
        .getBoundingClientRect();
      return (
        Math.abs(rect.width - innerWidth) < 2 &&
        Math.abs(rect.height - innerHeight) < 2
      );
    });
    await box.getByRole("button", { name: "Exit full screen" }).click();
    await box.locator('button[aria-label="View full screen"]').waitFor();
    console.log(
      slug,
      film
        ? await video.evaluate(
            (v) => v.currentSrc.split(".").at(-1).split("?")[0],
          )
        : "canvas",
      "play, pause, seek and expand passed",
    );
  }
  await page.close();
}

async function automatic(browser) {
  const page = await open(browser, {
    viewport: { width: 1024, height: 360 },
    reducedMotion: "no-preference",
  });
  for (const slug of [primary, examples[2]]) {
    await page.goto("/projects/" + slug);
    const player = page.locator("#animation .motion-player[data-ready]");
    await player.waitFor();
    const state = () => seconds(player.getByRole("slider"));
    const scrollOut = () =>
      page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    const paused = () =>
      player.locator('[aria-label="Play animation"]').waitFor();
    await page.waitForTimeout(200);
    assert.equal(await state(), 0, "starts offscreen");
    assert.equal(await player.locator("video source").count(), 0);
    await player.scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () => document.querySelector("#animation input").valueAsNumber > 0.2,
    );
    await scrollOut();
    await paused();
    const stopped = await state();
    await page.waitForTimeout(200);
    assert.equal(await state(), stopped, "offscreen pause");
    await player.scrollIntoViewIfNeeded();
    await player.getByRole("button", { name: "Pause animation" }).click();
    const manual = await state();
    await scrollOut();
    await page.waitForTimeout(120);
    await player.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    assert.equal(await state(), manual, "manual pause survives scrolling");
  }
  console.log("Visibility and manual pause passed");
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
    }),
  );
  const player = await visit(page, primary);
  await page.waitForTimeout(200);
  assert.equal(await player.locator("video source").count(), 0, "data saver");
  assert.equal(await seconds(player.getByRole("slider")), 0, "data saver");
  await player.getByRole("button", { name: "Play animation" }).click();
  await page.waitForFunction(
    () => document.querySelector("#animation input").valueAsNumber > 0.3,
  );
  await page.close();
  console.log("Save data passed");
  const fallback = await open(browser, { javaScriptEnabled: false });
  for (const slug of [primary, examples[2]]) {
    await fallback.goto("/projects/" + slug);
    const media = fallback.locator(
      "#animation video[controls], #animation .motion-picture img",
    );
    await media.scrollIntoViewIfNeeded();
    await media.waitFor({ state: "visible" });
    if (currentFilms.includes(slug))
      assert.equal(await media.locator("source").count(), 2);
    else assert.ok(await media.evaluate((img) => img.naturalWidth > 0));
    console.log(slug, "no JavaScript fallback passed");
  }
  await fallback.close();
}

// Exercise the inline dialog used on phones without element fullscreen.
// Run the codec recovery check in Chromium where VP9 support is available.
async function fallbacks(browser) {
  const page = await open(browser, {
    hasTouch: true,
    isMobile: true,
    reducedMotion: "no-preference",
  });
  await page.addInitScript(() => {
    Element.prototype.requestFullscreen = undefined;
  });
  for (const slug of [primary, examples[2]]) {
    const box = await visit(page, slug);
    const expand = box.getByRole("button", { name: "View full screen" });
    await expand.tap();
    await page
      .locator('#animation [role="dialog"][aria-modal="true"]')
      .waitFor();
    assert.equal(
      await page.evaluate(() => document.body.style.overflow),
      "hidden",
    );
    await page.keyboard.press("Escape");
    await expand.waitFor();
    await page.waitForFunction(
      () =>
        document.body.style.overflow === "" &&
        !document.querySelector("[inert]"),
    );
    assert.ok(await expand.evaluate((b) => document.activeElement === b));

    const hidden = (value) =>
      page.evaluate((state) => {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          value: state,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      }, value);
    const play = box.getByRole("button", { name: "Play animation" });
    const pause = box.getByRole("button", { name: "Pause animation" });
    await pause.waitFor();
    await hidden(true);
    await play.waitFor();
    const range = box.getByRole("slider");
    const stopped = await seconds(range);
    await page.waitForTimeout(220);
    assert.equal(await seconds(range), stopped, "hidden tab");
    await hidden(false);
    await pause.waitFor();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await play.waitFor();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await pause.waitFor();
  }
  if (!currentFilms.length) {
    console.log("No film at a current pin. Skipped codec recovery.");
    await page.close();
    return;
  }
  await page.route(/\.mp4\?/, (r) => r.abort());
  const recovered = await visit(page, primary);
  await page.waitForFunction(
    () => document.querySelector("#animation video").currentTime > 0.3,
  );
  assert.match(
    await recovered.locator("video").evaluate((v) => v.currentSrc),
    /\.webm\?/,
  );
  await page.route(/\.webm\?/, (r) => r.abort());
  await page.goto("/projects/" + primary + "?media=unavailable#animation");
  const link = page.getByRole("link", { name: "Open the animation as an MP4" });
  await link.waitFor();
  assert.match(await link.getAttribute("href"), /\/product\.mp4\?/);
  await page.close();
  console.log(
    "Touch overlay, tab visibility, motion preferences and codec recovery passed",
  );
}

async function layouts(browser) {
  for (const theme of ["light", "dark"]) {
    const page = await open(browser, {}, theme);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const slug of examples) {
        const player = await visit(page, slug);
        const frame = await player.locator(".motion-picture").boundingBox();
        assert.ok(Math.abs((frame.width * 9) / 16 - frame.height) < 1);
        assert.ok(frame.x >= 0 && frame.x + frame.width <= width);
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          theme,
        );
        assert.equal(
          await page.locator('.reading-nav a[href="#animation"]').count(),
          1,
        );
        assert.equal(
          await page.locator(".detail-lead > .lead-media").count(),
          1,
        );
        if (shots)
          await page.locator("#animation").screenshot({
            path: join(shots, [slug, theme, width].join("-") + ".png"),
          });
      }
    }
    await page.close();
  }
}

for (const name of (process.env.BROWSERS || "chromium").split(",")) {
  console.log("Testing", name);
  const browser = await { chromium, firefox, webkit }[name].launch({
    executablePath: process.env[name.toUpperCase() + "_EXECUTABLE_PATH"],
  });
  try {
    await interactions(browser);
    await automatic(browser);
    if (name === "chromium") {
      await fallbacks(browser);
      await layouts(browser);
    }
  } finally {
    await browser.close();
  }
}
assert.deepEqual(errors, []);
console.log("Project motion verified");
