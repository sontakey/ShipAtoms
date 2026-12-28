// Run against a production server. No real serial port or issue submission.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const baseURL = process.env.BASE ?? "http://127.0.0.1:3968";
assert(["localhost", "127.0.0.1"].includes(new URL(baseURL).hostname));
const shots = process.env.SCENE_SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
const errors = [];
try {
  for (const width of [1440, 390, 320]) {
    const mobile = width < 700;
    const page = await browser.newPage({
      baseURL,
      viewport: { width, height: mobile ? 880 : 1000 },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(5000);
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.route("**/*", (route) => {
      const req = route.request();
      if (req.method() !== "GET" || !req.url().startsWith(baseURL + "/")) {
        errors.push(req.method() + " " + req.url());
        return route.abort();
      }
      return route.continue();
    });
    await page.addInitScript((mobile) => {
      Object.defineProperty(navigator, "serial", {
        value: mobile
          ? undefined
          : {
              requestPort: async () => {
                if (!window.fakePort)
                  throw new DOMException("Cancelled", "NotFoundError");
                const port = new EventTarget();
                port.getInfo = () => ({
                  usbVendorId: 1234,
                  usbProductId: 1234,
                });
                port.open = async () => {
                  throw Error("Simulated serial port unavailable");
                };
                return port;
              },
            },
      });
    }, mobile);
    const button = (name) =>
      page.getByRole("button", { name, exact: true }).first();
    const modal = page.locator(".flash-dialog");
    for (const theme of ["light", "dark"]) {
      const shot = async (name) => {
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(160);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert(overflow <= 1, name + " overflow " + overflow);
        if (shots)
          await page.screenshot({
            path: shots + "/flash-" + width + "-" + theme + "-" + name + ".png",
          });
      };
      await page.goto("/flash");
      await page.evaluate(
        (theme) => localStorage.setItem("shipatoms-theme-v2", theme),
        theme,
      );
      await page.reload();
      await page.locator("html[data-theme=" + theme + "]").waitFor();
      await page.locator(".firmware-card").first().waitFor();
      await shot("hub");
      await page.locator("#installers").evaluate((el) => el.scrollIntoView());
      await shot("cards");
      if (!mobile) {
        for (const selector of [".firmware-body .btn", ".hub-buy .buy-row"]) {
          const tops = await page
            .locator(".firmware-card " + selector)
            .evaluateAll((els) =>
              els.slice(0, 3).map((el) => el.getBoundingClientRect().top),
            );
          assert(
            tops.length === 3 && Math.max(...tops) - Math.min(...tops) < 1,
          );
        }
      }
      await button("Creative Displays").click();
      await page.waitForURL(/category=Creative/);
      assert(
        (await page.locator(".firmware-body small").allTextContents()).every(
          (c) => c === "Creative Displays",
        ),
      );
      await button("All categories").click();
      await page.waitForFunction(() => !location.search.includes("category="));
      await button("Show more firmware").click();
      assert.equal(await page.locator(".firmware-card").count(), 24);
      await button("M5Stack").click();
      await page.waitForURL(/vendor=m5stack/);
      await page.reload();
      await page.locator(".browse-active").waitFor();
      await page.locator(".browse-trigger").click();
      await page.locator(".browse-sheet[open]").waitFor();
      await shot("filters");
      await page.keyboard.press("Escape");
      await page.locator(".browse-sheet").waitFor({ state: "hidden" });
      await page.locator(".browse-trigger").click();
      await page
        .getByRole("group", { name: "Chip", exact: true })
        .getByRole("button", { name: /ESP32-P4/ })
        .click();
      await button("Close filters").click();
      assert.equal(await page.locator(".firmware-card").count(), 6);
      await page.goBack();
      await page.waitForFunction(() => !location.search.includes("chip="));
      await page.goForward();
      await page.waitForFunction(() => location.search.includes("chip="));
      const search = page.getByRole("searchbox", {
        name: "Search firmware or board",
      });
      await search.fill("impossible-xyz");
      await page.waitForFunction(
        () => !document.querySelector(".firmware-card"),
      );
      await shot("empty");
      await button("Clear all").click();
      await page.locator(".firmware-card").first().waitFor();
      await search.fill("Desk Buddy");
      await button("Flash in browser").click();
      await modal.waitFor();
      await shot("verified");
      assert.match(await modal.innerText(), /merged · 0x0/i);
      if (mobile) assert.match(await modal.innerText(), /Use Chrome or Edge/);
      else {
        await button("Connect board").click();
        await modal.getByText(/Port selection cancelled/).waitFor();
      }
      await modal.getByRole("button", { name: "Flash your own .bin" }).click();
      await modal.locator("input[type=file]").setInputFiles({
        name: "scratch.bin",
        mimeType: "application/octet-stream",
        buffer: Buffer.alloc(64),
      });
      await modal.getByLabel("Flash offset").fill("0x10000");
      await modal.getByLabel("Baud rate").selectOption("115200");
      await shot("custom");
      if (!mobile) {
        await page.evaluate(() => (window.fakePort = true));
        await button("Connect board").click();
        await modal
          .getByText(/Simulated serial port unavailable/)
          .first()
          .waitFor();
        assert.equal(await modal.getByText("Write firmware").count(), 0);
      }
      await page.keyboard.press("Escape");
      await page.locator("#submit").evaluate((el) => el.scrollIntoView());
      for (const [name, value] of Object.entries({
        repo: "https://example.org/a/b",
        boards: "Tab5",
        chip: "ESP32-P4",
        link: "https://example.org/firmware.bin",
      }))
        await page.locator('#submit input[name="' + name + '"]').fill(value);
      await button("Prepare GitHub issue").click();
      await page.locator("#submit [role=alert]").waitFor();
      await page
        .locator('#submit input[name="repo"]')
        .fill("https://github.com/example/demo");
      await button("Prepare GitHub issue").click();
      assert.match(
        await page.locator("#submit a").getAttribute("href"),
        /^https:\/\/github.com\/sontakey\/ShipAtoms\/issues\/new\?/,
      );
      await shot("submit");
      await page.goto("/flash/waveshare-lcd-7");
      await shot("board");
      assert.equal(
        await page
          .locator(".board-reference .buy-panel a[rel~=sponsored]")
          .count(),
        1,
      );
      assert.match(
        await page
          .locator(".board-reference [data-merchant=Amazon]")
          .getAttribute("href"),
        /tag=shvetasonta0d-20/,
      );
      await page.goto("/flash/xiao-esp32s3");
      assert.match(
        await page
          .locator(".board-reference [data-purchase=manufacturer]")
          .getAttribute("href"),
        /sensecap_affiliate=/,
      );
      for (const vendor of ["waveshare", "m5stack", "seeed-studio", "lilygo"]) {
        await page.goto("/platforms/" + vendor);
        const banner = page.locator(".pf-firmware");
        await banner.waitFor();
        assert(
          await page.locator('a[href="/flash?vendor=' + vendor + '"]').count(),
        );
        if (vendor === "m5stack") {
          await banner.evaluate((el) => el.parentElement.scrollIntoView());
          await shot("platform");
        }
      }
      console.log(width, theme, "passed");
    }
    await page.close();
  }
  assert.deepEqual([...new Set(errors)], []);
} finally {
  await browser.close();
}
