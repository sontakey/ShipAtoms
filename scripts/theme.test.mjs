import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const base = process.env.BASE || "http://127.0.0.1:3349";
const dir = process.env.SHOTS || "verification/themes";
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--disable-background-networking"],
});

async function run(width) {
  const mobile = width < 600;
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 844 : 960 },
    isMobile: mobile, hasTouch: mobile, colorScheme: "dark",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", r => r.request().url().startsWith(base + "/") ? r.continue() : r.abort());
  await page.addInitScript(() => {
    requestAnimationFrame(() => window.firstTheme = document.documentElement?.dataset.theme);
  });
  async function check(theme, stored = theme, initial = true) {
    await page.waitForFunction(() => window.firstTheme);
    const state = await page.evaluate(() => ({
      first: window.firstTheme,
      theme: document.documentElement.dataset.theme,
      scheme: getComputedStyle(document.documentElement).colorScheme,
      meta: document.querySelector('meta[name="color-scheme"]').content,
      color: document.querySelector('meta[name="theme-color"]').content,
      choice: localStorage.getItem("shipatoms-theme-v2"),
    }));
    if (initial) assert.equal(state.first, theme);
    assert.deepEqual(state, {
      first: state.first, theme, scheme: theme, meta: theme,
      color: theme === "light" ? "#f8faf8" : "#000000", choice: stored,
    });
    console.log(width, page.url(), theme, stored);
  }
  async function visit(path) {
    assert.equal((await page.goto(base + path)).status(), 200);
  }
  const shot = name => page.screenshot({ path: dir + "/" + width + "-" + name + ".png" });
  await visit("/");
  await check("light", null);
  await page.evaluate(() => localStorage.setItem("shipatoms-theme", "dark"));
  await page.reload();
  await check("light", null);
  const canvas = page.locator(".main-view canvas").first();
  await canvas.waitFor();
  assert.equal(await page.locator(".main-view button").count(), 0);
  await page.waitForTimeout(1000);
  const first = await shot("light");
  await page.waitForTimeout(5300);
  assert.ok(!first.equals(await shot("morph")));
  await page.locator(".theme").click();
  await check("dark", "dark", false);
  await page.reload();
  await check("dark");
  await canvas.waitFor();
  await page.waitForTimeout(900);
  await shot("dark");
  await visit("/directory");
  await check("dark");
  await page.locator(".theme").click();
  await check("light", "light", false);
  await page.reload();
  await check("light");
  await shot("directory");
  for (const path of ["/tools/esp32-pinout", "/about", "/guides"]) {
    await visit(path);
    await check("light");
  }
  assert.deepEqual(errors, []);
  await page.close();
}
try {
  await Promise.all([run(1440), run(390)]);
} finally {
  await browser.close();
}
