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
    let embeds = 0;
    await page.route("**/*", (route) => {
      const req = route.request();
      if (
        req
          .url()
          .startsWith("https://www.youtube-nocookie.com/embed/w9fAmMABi1w?")
      ) {
        embeds++;
        return route.fulfill({
          contentType: "text/html",
          body: "<p>Player</p>",
        });
      }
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
      const grid = page.locator(".firmware-grid");
      const columns = () =>
        grid.evaluate(
          (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
        );
      assert.equal(await columns(), mobile ? 1 : 4);
      const titles = await grid.locator("h2").allTextContents();
      assert.equal(new Set(titles).size, 12);
      assert.equal(await grid.locator(".hub-buy").count(), 0);
      const cover = await grid.locator(".firmware-photo").first().boundingBox();
      assert(Math.abs(cover.width / cover.height - 16 / 9) < 0.01);
      if (!mobile) {
        for (const [w, c] of [
          [1200, 3],
          [800, 2],
          [1440, 4],
        ]) {
          await page.setViewportSize({ width: w, height: 1000 });
          assert.equal(await columns(), c);
        }
      }
      await button("Creative Displays").click();
      await page.waitForURL(/category=Creative/);
      assert(
        (
          await grid
            .locator(".firmware-card")
            .evaluateAll((els) => els.map((el) => el.dataset.category))
        ).every((c) => c === "Creative Displays"),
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
      assert.equal(await page.locator(".firmware-card").count(), 4);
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
      await grid.getByRole("link", { name: /Desk Buddy/ }).click();
      await page.waitForURL(/apps\/desk-buddy/);
      await shot("detail");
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
      await page.goto("/flash/apps/popkawatch");
      assert.equal(embeds, theme === "light" ? 0 : 1);
      const before = embeds;
      await shot("watch");
      assert.equal(await page.locator("#install button.primary").count(), 0);
      assert.equal(await page.locator("iframe").count(), 0);
      await button("Play demo").click();
      await page.locator(".demo-stage iframe").waitFor();
      await page.waitForLoadState("load");
      assert.equal(embeds, before + 1);
      const thumbs = page.locator(".demo-strip button");
      await thumbs.first().press("ArrowRight");
      assert.equal(await thumbs.nth(1).getAttribute("aria-pressed"), "true");
      assert.equal(await page.locator("iframe").count(), 0);
      await thumbs.nth(1).press("End");
      assert.equal(await thumbs.last().getAttribute("aria-pressed"), "true");
      await thumbs.nth(2).click();
      await shot("gallery");
      await page.goto(
        "/flash/apps/home-assistant-display?board=m5stack-tab5&variant=ST7123",
      );
      const controller = page.getByLabel("Display controller");
      await page.waitForFunction(
        () =>
          document.querySelector("#install select:last-child") &&
          location.search.includes("ST7123") &&
          document.querySelector("#install button.primary:not(:disabled)"),
      );
      assert.equal(await controller.inputValue(), "ST7123");
      await controller.selectOption("ILI9881C");
      await button("Flash in browser").click();
      assert.match(await modal.innerText(), /ILI9881C only/);
      assert.match(await modal.innerText(), /has not tested/);
      await page.keyboard.press("Escape");
      await page.getByLabel("Supported board").selectOption("waveshare-p4-7b");
      assert.equal(await controller.count(), 0);
      assert(!page.url().includes("variant"));
      assert.match(
        await page.locator("#install .selected-board").getAttribute("href"),
        /waveshare-p4-7b/,
      );
      await page.getByLabel("Supported board").selectOption("m5stack-tab5");
      assert.equal(await controller.inputValue(), "");
      assert.equal(await page.locator("#install button.primary").count(), 0);
      await page.goto("/flash/apps/xiaozhi");
      await page
        .getByLabel("Supported board")
        .selectOption("m5stack-cardputer-adv");
      assert.match(
        await page.locator("#install code").innerText(),
        /cardputer-adv.zip/,
      );
      assert.match(
        await page
          .locator("#install .hub-buy [data-merchant=Amazon]")
          .getAttribute("href"),
        /tag=shvetasonta0d-20/,
      );
      await page.goto("/flash/apps/launcher");
      await thumbs.last().click();
      await button("Play demo").click();
      await button("Stop animation").click();
      await page.goto("/flash/apps/slate?board=unknown");
      await page.locator("#install [role=alert]").waitFor();
      assert.equal(await page.locator("#install button.primary").count(), 0);
      assert.match(
        await page.locator("#gallery figcaption").innerText(),
        /Official board photo/,
      );
      await page.goto("/flash#submit");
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
      const boardLinks = await grid
        .locator(".firmware-card")
        .evaluateAll((els) => els.map((a) => a.href));
      assert(
        boardLinks.length &&
          boardLinks.every((link) => link.includes("?board=waveshare-lcd-7")),
      );
      assert.equal(await grid.locator(".compatible b").count(), 0);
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
