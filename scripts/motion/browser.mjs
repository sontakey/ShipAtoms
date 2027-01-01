// Run against a local production build. Optional BROWSERS=chromium,firefox,webkit.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, firefox, webkit } from "playwright";
import sharp from "sharp";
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
const currentFilms = projects
  .filter((p) => "film" in motionFor(p))
  .map((p) => p.slug);
const primary = currentFilms[0] ?? examples[0];
const generated = examples.find((slug) => !currentFilms.includes(slug));
assert.ok(generated, "Include a generated project in the playback fixtures");
const autoplay = [...currentFilms, generated];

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

const control = (box, action) =>
  box.getByRole("button", { name: action + " animation", exact: true });

// Sample the actual media clock or the pixels drawn by the canvas. Nothing
// about the test needs a timeline or other player internals on the page.
async function frame(box) {
  return box.locator("video,canvas").evaluate((element) => {
    if (element instanceof HTMLVideoElement) return element.currentTime;
    const copy = document.createElement("canvas");
    copy.width = 96;
    copy.height = 54;
    copy.getContext("2d").drawImage(element, 0, 0, 96, 54);
    return copy.toDataURL();
  });
}

async function moving(box) {
  await control(box, "Pause").waitFor();
  const video = box.locator("video");
  if (await video.count()) {
    await box.page().waitForFunction(() => {
      const v = document.querySelector("#animation video");
      return !v.paused && v.readyState >= 2 && v.currentTime > 0.1;
    });
    assert.ok(
      await video.evaluate(
        (v) =>
          v.autoplay &&
          v.muted &&
          v.loop &&
          v.hasAttribute("playsinline") &&
          !v.controls,
      ),
    );
  }
  const start = await frame(box);
  for (let i = 0; i < 12; i++) {
    await box.page().waitForTimeout(100);
    if ((await frame(box)) !== start) return;
  }
  assert.fail("Frozen picture at " + box.page().url());
}

async function still(box, reason) {
  await control(box, "Play").waitFor();
  // Allow a final in-flight frame, backdrop decode or font load to finish.
  await box.page().waitForTimeout(160);
  const start = await frame(box);
  await box.page().waitForTimeout(250);
  assert.ok((await frame(box)) === start, reason);
}

async function interactions(browser) {
  const page = await open(browser);
  let requests = 0;
  page.on("request", (r) => {
    if (videoFile.test(r.url()) || r.url().includes("/motion/sets/"))
      requests++;
  });
  for (const slug of examples) {
    const before = requests;
    const box = await visit(page, slug);
    assert.equal(await box.locator("button").count(), 1);
    assert.equal(
      await box
        .locator('input, [role="slider"], [role="dialog"], video[controls], a')
        .count(),
      0,
      slug + " should have no editor controls",
    );
    assert.equal(
      !!(await box.locator("video").count()),
      currentFilms.includes(slug),
    );
    await still(box, "Reduced motion");
    assert.equal(requests, before, slug + " should not preload a movie or set");
    await control(box, "Play").press("Space");
    await moving(box);
    await control(box, "Pause").press("Enter");
    await still(box, "Keyboard pause");
    await box.locator(".motion-picture").click();
    await still(box, "Clicking the artwork should not change playback");
    console.log(slug, "reduced motion, keyboard and clean player passed");
  }
  await page.close();
}

async function automatic(browser) {
  const page = await open(browser, {
    viewport: { width: 1024, height: 360 },
    reducedMotion: "no-preference",
  });
  for (const slug of autoplay) {
    await page.goto("/projects/" + slug);
    const box = page.locator("#animation .motion-player[data-ready]");
    await box.waitFor();
    const scrollOut = () =>
      page.evaluate(() =>
        scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
      );
    const scrollIn = () =>
      box.evaluate((e) =>
        e.scrollIntoView({ block: "center", behavior: "instant" }),
      );
    await scrollOut();
    await still(box, "Offscreen");
    await scrollIn();
    await moving(box);
    await scrollOut();
    await still(box, "Offscreen pause");
    await scrollIn();
    await moving(box);
    await control(box, "Pause").click();
    await still(box, "Manual pause");
    const manual = await frame(box);
    await scrollOut();
    await page.waitForTimeout(180);
    await scrollIn();
    await still(box, "Manual pause survives scrolling");
    assert.ok((await frame(box)) === manual, "Resume must retain the frame");
  }
  console.log("Autoplay, visibility and manual pause passed");
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
    }),
  );
  for (const slug of autoplay) {
    const box = await visit(page, slug);
    await still(box, "Data saver");
    assert.equal(await box.locator("video source").count(), 0);
    await control(box, "Play").click();
    await moving(box);
  }
  await page.close();
  console.log("Data saver passed");

  const fallback = await open(browser, { javaScriptEnabled: false });
  for (const slug of [primary, examples[2]]) {
    const response = fallback.waitForResponse((r) =>
      /\/motion\/.*\.webp/.test(r.url()),
    );
    await fallback.goto("/projects/" + slug);
    const media = fallback.locator(
      "#animation video[poster], #animation .motion-picture img",
    );
    await media.scrollIntoViewIfNeeded();
    await media.waitFor({ state: "visible" });
    assert.equal(
      await fallback
        .locator(
          "#animation video[controls], #animation source, #animation button",
        )
        .count(),
      0,
    );
    const image = await response;
    assert.ok(image.ok());
    assert.equal(
      image.url(),
      await media.evaluate((el) => el.poster || el.currentSrc),
    );
    // Check the painted result even in Firefox, where Image.decode() on
    // a detached image can hang when scripting is disabled.
    const pixels = await sharp(await media.screenshot()).stats();
    assert.ok(pixels.channels[1].stdev > 10, "Blank fallback poster");
    console.log(slug, "no JavaScript poster passed");
  }
  await fallback.close();
}

async function fallbacks(browser) {
  const page = await open(browser, {
    hasTouch: true,
    isMobile: true,
    reducedMotion: "no-preference",
  });
  for (const slug of autoplay) {
    const box = await visit(page, slug);
    await moving(box);
    await control(box, "Pause").tap();
    await still(box, "Touch pause");
    await control(box, "Play").tap();
    await moving(box);
    const hidden = (value) =>
      page.evaluate((state) => {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          value: state,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      }, value);
    await hidden(true);
    await still(box, "Hidden tab");
    await hidden(false);
    await moving(box);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await still(box, "Changed motion preference");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await moving(box);
  }
  await page.route(/\/motion\/sets\/.+\.webp/, (r) => r.abort());
  await page.goto("/projects/" + generated + "?media=unavailable#animation");
  const stillImage = page.locator(
    '#animation img[aria-describedby="animation-description"]',
  );
  await stillImage.waitFor();
  await stillImage.evaluate((img) => img.decode());
  const set = await page.locator("#animation").getAttribute("data-motion-set");
  assert.equal(
    await stillImage.getAttribute("src"),
    "/motion/illustrations/" + set + ".webp",
  );
  assert.equal(
    await page.locator("#animation button, #animation canvas").count(),
    0,
  );
  console.log("Unavailable set keeps its matching still");
  if (!currentFilms.length) {
    console.log("No film at a current pin. Skipped codec recovery.");
    await page.close();
    return;
  }
  await page.route(/\.mp4\?/, (r) => r.abort());
  const recovered = await visit(page, primary);
  await moving(recovered);
  assert.match(
    await recovered.locator("video").evaluate((v) => v.currentSrc),
    /\.webm\?/,
  );
  await page.route(/\.webm\?/, (r) => r.abort());
  await page.goto("/projects/" + primary + "?media=unavailable#animation");
  const poster = page.locator("#animation .motion-picture img");
  await poster.waitFor();
  await poster.evaluate((img) => img.decode());
  assert.match(await poster.getAttribute("src"), /\/poster\.webp\?/);
  assert.equal(
    await page.locator("#animation button, #animation video").count(),
    0,
  );
  await page.close();
  console.log(
    "Touch, tab visibility, motion preferences and codec recovery passed",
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
          0,
        );
        assert.equal(
          await page.locator(".detail-lead > .project-motion").count(),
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
