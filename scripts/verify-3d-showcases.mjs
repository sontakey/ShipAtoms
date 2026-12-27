import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { exhibits } from "../lib/showcases.ts";
const dir = "/tmp/shipatoms-3d-shots";
await mkdir(dir, { recursive: true });
const port = "39471",
  base = "http://127.0.0.1:" + port;
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port],
  { stdio: "inherit" },
);
let browser;
const shots = [];
const errors = [],
  links = new Set();
try {
  for (let n = 0; n < 100; n++) {
    if (server.exitCode !== null) throw Error("Next exited");
    if (
      await fetch(base + "/showcase")
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await wait(250);
  }
  browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader", "--disable-background-networking"],
  });
  for (const mobile of [false, true]) {
    const device = mobile ? "mobile" : "desktop";
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    page.on("pageerror", (e) => errors.push([page.url(), e.message]));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push([page.url(), e.text()]);
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    async function visit(path) {
      await page.goto(base + path, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      for (const href of await page
        .locator("a[href]")
        .evaluateAll((a) => a.map((x) => x.href)))
        if (href.startsWith(base + "/")) links.add(href.split("#")[0]);
    }
    const canvas = page.locator(".sa-space canvas");
    async function verify(j) {
      await canvas.scrollIntoViewIfNeeded();
      await page.waitForSelector('canvas[data-rendered="' + j + '"]', {
        timeout: 15000,
      });
      await page.waitForFunction(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => {
              const c = document.querySelector(".sa-space canvas"),
                gl = c.getContext("webgl2"),
                pixels = new Uint8Array(64 * 64 * 4);
              gl.readPixels(
                Math.floor(c.width / 2) - 32,
                Math.floor(c.height / 2) - 32,
                64,
                64,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                pixels,
              );
              resolve(
                pixels.some((v, i) => i % 4 === 3 && v > 0) &&
                  pixels.some((v, i) => i % 4 !== 3 && v > 5),
              );
            }),
          ),
        null,
        { timeout: 9000 },
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
    }
    async function shot(name, selector) {
      const path = dir + "/" + device + "-" + name + ".png";
      if (selector) await page.locator(selector).screenshot({ path });
      else await page.screenshot({ path });
      shots.push(path);
      console.log(path);
    }
    for (const dark of [false, true]) {
      await visit("/showcase");
      await page.evaluate((d) => {
        localStorage.setItem("shipatoms-theme-v2", d ? "dark" : "light");
        document.documentElement.dataset.theme = d ? "dark" : "light";
      }, dark);
      const theme = dark ? "dark" : "light";
      for (const [j, e] of exhibits.entries()) {
        await page.locator('[data-exhibit="' + j + '"]').click();
        await page.mouse.move(0, 0);
        await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
        await verify(j);
        await shot("hub-" + e.slug + "-" + theme);
        const mode = await canvas.getAttribute("data-mode");
        if (mobile) await canvas.tap();
        else await canvas.click();
        await page.waitForFunction(
          (m) => document.querySelector(".sa-space canvas").dataset.mode !== m,
          mode,
        );
        if (j === 8 && !dark) {
          await canvas.press("ArrowRight", { delay: 10 });
          for (let k = 0; k < 12; k++) await canvas.press("ArrowRight");
          await wait(650);
          await shot("cyd-back", ".sa-studio");
        }
        await page.getByText("Reset view", { exact: true }).click();
      }
      for (const [j, e] of exhibits.entries()) {
        await visit("/products/" + e.slug);
        await verify(j);
        await shot("product-" + e.slug + "-" + theme, ".sa-product");
        if (!j) {
          await page
            .getByText("Product photo", { exact: true })
            .first()
            .click();
          await page.locator(".sa-space img").waitFor();
          await page.getByText("Interactive 3D", { exact: true }).click();
          await verify(j);
        }
      }
      await visit("/");
      await shot("homepage-" + theme, ".sa-callout");
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await visit("/showcase");
    await page.waitForSelector('canvas[data-rendered="0"]');
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector(".sa-space canvas")).opacity ===
        "1",
    );
    const still = await canvas.screenshot();
    await wait(350);
    assert(
      still.equals(await canvas.screenshot()),
      "Reduced motion frame changed",
    );
    await page.getByRole("button", { name: "Love", exact: true }).click();
    await wait(200);
    assert(
      !still.equals(await canvas.screenshot()),
      "Expression failed to change",
    );
    await shot("stackchan-love", ".sa-studio");
    const fallback = await browser.newPage();
    fallback.on("pageerror", (e) => errors.push([fallback.url(), e.message]));
    fallback.on("console", (e) => {
      if (e.type() === "error") errors.push([fallback.url(), e.text()]);
    });
    await fallback.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        return type.startsWith("webgl") ? null : get.call(this, type, ...rest);
      };
    });
    await fallback.goto(base + "/showcase");
    await fallback.getByText(/3D unavailable/).waitFor();
    assert(
      await fallback.locator(".sa-space img").evaluate(async (img) => {
        await img.decode();
        return img.naturalWidth > 0;
      }),
    );
    await fallback.close();
    await page.close();
  }
  for (const route of [
    "/sitemap/products.xml",
    "/llms.txt",
    "/llms-full.txt",
  ]) {
    const body = await fetch(base + route).then((r) => r.text());
    assert(body.includes("/showcase") && !body.includes("/internal/"));
    for (const e of exhibits) assert(body.includes("/products/" + e.slug));
  }
  await writeFile(dir + "/screenshots.txt", shots.join("\n") + "\n");
  const queue = [...links];
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (queue.length) {
        const href = queue.pop(),
          res = await fetch(href, { method: "HEAD" });
        if (!res.ok) errors.push([href, res.status]);
      }
    }),
  );
  console.log(links.size, "internal links", errors);
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.kill();
}
