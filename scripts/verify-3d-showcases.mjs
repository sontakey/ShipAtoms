import sharp from "sharp";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { exhibits } from "../lib/showcases.ts";
const hardware = [
  "m5stack-stackchan",
  "flipper-zero",
  "m5stack-m5dial",
  "nvidia-jetson-orin-nano-super-developer-kit",
  "seeed-studio-xiao-esp32s3-sense",
  "xgo-duck",
  "raspberry-pi-pico-2-w",
  "espressif-esp32-s3-box-3",
];
const dir = "verification-shots";
await mkdir(dir, { recursive: true });
const port = "39471",
  base = "http://127.0.0.1:" + port;
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port],
  { stdio: "inherit" },
);
let browser;
const errors = [];
try {
  for (let i = 0; i < 100; i++) {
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
  for (const [name, path, width] of [
    ["showcase-desktop", "/showcase", 1440],
    ["showcase-dark", "/showcase", 1440],
    ["showcase-mobile", "/showcase", 390],
    ["flipper-zero", "/products/flipper-zero", 1440],
    ["m5dial", "/products/m5stack-m5dial", 1440],
    ["stackchan", "/products/m5stack-stackchan", 1440],
    ...hardware.slice(3).map((slug) => [slug, "/products/" + slug, 1440]),
    ["microduck", "/products/pollen-robotics-microduck", 1440],
    ["open-duck-mini", "/products/open-duck-mini", 1440],
    ["reachy-mini", "/products/pollen-robotics-reachy-mini", 1440],
    ["collection-microduck", "/collections/microduck", 1440],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 1000 },
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    page.on("pageerror", (e) => errors.push(e.message));
    if (name === "showcase-dark")
      await page.addInitScript(() =>
        localStorage.setItem("shipatoms-theme-v2", "dark"),
      );
    assert.equal((await page.goto(base + path)).status(), 200);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(650);
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      name === "showcase-dark" ? "dark" : "light",
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflow",
    );
    const ready = async () => {
      await page.waitForSelector(".mdView canvas");
      await page.waitForFunction(
        () => !document.querySelector(".mdView svg,.mdFallback"),
      );
      await page.waitForTimeout(500);
    };
    if (name === "microduck") await ready();
    if (name.startsWith("showcase"))
      await page.locator(".hw-tools button").waitFor();
    if (
      [
        ...hardware,
        "stackchan",
        "flipper-zero",
        "m5dial",
        "open-duck-mini",
        "reachy-mini",
        "collection-microduck",
      ].includes(name)
    ) {
      const cards = page.locator(".hw-view");
      assert.equal(
        await cards.count(),
        name === "collection-microduck" ? 3 : 1,
      );
      for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded();
        const reset = card.getByRole("button", { name: "Reset view" });
        await reset.waitFor();
        const canvas = card.locator("canvas");
        await canvas.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        const pixels = async () =>
          sharp(await canvas.screenshot({ animations: "disabled" }))
            .resize(128, 128)
            .raw()
            .toBuffer();
        await reset.press("Enter");
        await page.waitForTimeout(500);
        const initial = await pixels();
        const difference = async () =>
          (await pixels()).reduce(
            (sum, v, i) => sum + Math.abs(v - initial[i]),
            0,
          ) / initial.length;
        await canvas.press("ArrowRight");
        await canvas.blur();
        await page.waitForTimeout(300);
        const rotated = await difference();
        await reset.press("Enter");
        await page.waitForTimeout(300);
        const restored = await difference();
        console.log(name, { rotated, restored });
        assert.ok(rotated > 0.5 && restored < rotated * 0.05);
      }
    }
    await page.screenshot({
      path: dir + "/" + name + ".png",
      fullPage: true,
      animations: "disabled",
    });
    console.log(name);
    if (name === "showcase-desktop") {
      for (const [i, e] of exhibits.entries()) {
        await page.locator('[data-exhibit="' + i + '"]').click();
        await page
          .getByRole("heading", { name: e.name, exact: true })
          .waitFor();
        if (e.slug === "pollen-robotics-microduck") {
          await ready();
          const canvas = page.locator(".sa-space canvas");
          await canvas.screenshot({ path: dir + "/model-oblique.png" });
          await canvas.press("ArrowLeft");
          await canvas.press("ArrowLeft");
          await page.waitForTimeout(1100);
          await canvas.screenshot({ path: dir + "/model-front.png" });
        } else if (hardware.includes(e.slug)) {
          await page.locator(".hw-tools button").waitFor();
          const canvas = page.locator(".hw-stage canvas");
          assert.ok(
            (await canvas.getAttribute("aria-label")).startsWith(e.name + " ·"),
          );
          await canvas.screenshot({
            path: dir + "/showcase-" + e.slug + ".png",
          });
        } else {
          assert.equal(await page.locator(".sa-space canvas").count(), 0);
          await page.locator(".sa-space img").evaluate((img) => img.decode());
          assert.equal(
            await page.locator(".sa-space img").getAttribute("src"),
            "/products/" + e.slug + ".webp",
          );
          await page
            .getByText("Official hardware reference", { exact: true })
            .waitFor();
          await page.getByRole("button", { name: "Zoom in" }).click();
          await page.getByRole("button", { name: "Fit image" }).click();
        }
      }
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.kill();
}
