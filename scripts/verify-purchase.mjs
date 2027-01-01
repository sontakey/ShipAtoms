import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.BASE || "http://127.0.0.1:3328";
assert.equal(new URL(base).hostname, "127.0.0.1");
const output = process.env.SCENE_SHOTS || "verification";
fs.mkdirSync(output, { recursive: true });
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
      "/products/sparkfun-pro-micro-rp2350",
      "/projects/limengdu--seeedstudio-xiao-esp32s3-sense-camera",
      "/lessons/microduck",
      "/lessons/stackchan",
      "/platforms/seeed-studio",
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
        assert.equal(await a.getAttribute("rel"), "sponsored nofollow noopener");
      }
      // Exercise delegated events on inert copies. Never navigate to a referral.
      const expected = await panel
        .locator("a[data-purchase]")
        .evaluateAll((nodes) => {
          const fields = [];
          for (const node of nodes.slice(0, 2)) {
            const copy = node.cloneNode(true);
            copy.removeAttribute("href");
            document.body.append(copy);
            for (const [type, button] of [
              ["click", 0],
              ["click", 1],
              ["auxclick", 1],
              ["auxclick", 2],
            ]) {
              copy.dispatchEvent(
                new MouseEvent(type, { button, bubbles: true }),
              );
            }
            copy.remove();
            const row = {
              page_path: location.pathname, page_type:location.pathname.split("/")[1],
              product: node.dataset.board,
              destination: node.dataset.purchase,
              merchant: node.dataset.merchant,
              affiliate: Number(node.relList.contains("sponsored")),
            };
            fields.push(row, row);
          }
          return fields;
        });
      assert(expected[0].merchant);
      for (const row of expected) {
        if (row.destination.startsWith("amazon")) {
          assert.equal(row.merchant, "Amazon");
          assert.equal(row.affiliate, 1);
        } else {
          assert.equal(
            row.affiliate,
            Number(["Seeed Studio", "SparkFun", "LILYGO"].includes(row.merchant)),
          );
        }
      }
      const events = await page.evaluate(() =>
        window.events.filter((e) => e[1] === "purchase_click").map((e) => e[2]),
      );
      assert.deepEqual(events, privacy ? [] : expected);
      await panel.screenshot({
        path:
          output +
          "/" +
          path.split("/").pop() +
          "-" +
          width +
          "-" +
          (dark ? "dark" : "light") +
          ".png",
      });
    }
    await page.goto(base + "/advertise", { waitUntil: "networkidle" });
    const views = await page.evaluate(() =>
      window.events.filter((e) => e[1] === "advertise_view").map((e) => e[2]),
    );
    assert.deepEqual(views, privacy ? [] : [{ page_path: "/advertise", page_type:"advertise" }]);
    await page.locator("[data-inquiry]").evaluate((a) => {
      a.removeAttribute("href");
      for (const [type, button] of [
        ["click", 0],
        ["auxclick", 1],
        ["auxclick", 2],
      ])
        a.dispatchEvent(new MouseEvent(type, { button, bubbles: true }));
    });
    const inquiries = await page.evaluate(() =>
      window.events
        .filter((e) => e[1] === "sponsorship_inquiry_click")
        .map((e) => e[2]),
    );
    assert.deepEqual(
      inquiries,
      privacy ? [] : [{ page_path: "/advertise", page_type:"advertise" }, { page_path: "/advertise", page_type:"advertise" }],
    );
    await context.close();
    console.log(width, dark, privacy || "tracking allowed", "passed");
  }
} finally {
  await browser.close();
}
