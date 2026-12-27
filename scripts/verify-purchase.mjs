import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.BASE || "http://127.0.0.1:3328";
assert.equal(new URL(base).hostname, "127.0.0.1");
fs.mkdirSync("verification", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
try {
  for (const [width, dark, privacy] of [
    [1440, false, ""],
    [375, false, "doNotTrack"],
    [375, true, "globalPrivacyControl"],
    [1440, true, ""],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      serviceWorkers: "block",
    });
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === base
        ? route.continue()
        : route.abort(),
    );
    await context.addInitScript(
      ({ dark, privacy }) => {
        if (dark) localStorage.setItem("shipatoms-theme-v2", "dark");
        Object.defineProperty(navigator, "doNotTrack", {
          value: privacy === "doNotTrack" ? "1" : "0",
        });
        Object.defineProperty(navigator, "globalPrivacyControl", {
          value: privacy === "globalPrivacyControl",
        });
        window.events = [];
        window.gtag = (...args) => window.events.push(args);
        document.addEventListener(
          "click",
          (e) => {
            if (e.target.closest("a[data-purchase]")) e.preventDefault();
          },
          true,
        );
      },
      { dark, privacy },
    );
    const page = await context.newPage();
    for (const path of [
      "/products/raspberry-pi-pico-2",
      "/products/waveshare-esp32-s3-zero",
      "/software/espressif--esp-idf",
      "/projects/raspberrypi--pico-sdk",
    ]) {
      await page.goto(base + path, { waitUntil: "networkidle" });
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        dark ? "dark" : "light",
      );
      const panel = page.locator(".buy-panel");
      if (await panel.locator("summary").count())
        await panel.locator("summary").click();
      assert(await panel.isVisible(), path);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      );
      const links = panel.locator('a[data-purchase^="amazon"]');
      assert.equal(
        await panel
          .locator('[data-board^="waveshare-"][data-purchase^="amazon"]')
          .count(),
        0,
      );
      if (path.includes("waveshare")) assert.equal(await links.count(), 0);
      else {
        assert(
          (await panel.innerText()).includes(
            "As an Amazon Associate I earn from qualifying purchases.",
          ),
        );
        const a = links.first();
        assert.equal(await a.getAttribute("rel"), "sponsored noopener");
        await a.click();
        const events = await page.evaluate(() =>
          window.events.filter((e) => e[1] === "purchase_click"),
        );
        assert.equal(events.length, privacy ? 0 : 1);
        if (events.length)
          assert.deepEqual(Object.keys(events[0][2]).sort(), [
            "destination",
            "page_path",
            "product",
          ]);
      }
      await panel.screenshot({
        path:
          "verification/" +
          path.split("/").pop() +
          "-" +
          width +
          "-" +
          (dark ? "dark" : "light") +
          ".png",
      });
    }
    await context.close();
    console.log(width, dark, privacy || "tracking allowed", "passed");
  }
} finally {
  await browser.close();
}
