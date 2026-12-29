import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const baseURL = process.env.BASE || "http://127.0.0.1:3792";
const { date, items } = JSON.parse(
  fs.readFileSync("data/daily/editions.json"),
)[0];
const path = "/trends/daily/" + date;
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({
      baseURL,
      viewport: { width, height: 920 },
      isMobile: width < 500,
      hasTouch: width < 500,
      reducedMotion: width < 500 ? "reduce" : "no-preference",
    });
    await page.route("**/*", (r) =>
      r.request().url().startsWith(baseURL) ? r.continue() : r.abort(),
    );
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const [label, url] of Object.entries({
      home: "/",
      trends: "/trends",
      archive: "/trends/daily",
      edition: path,
    })) {
      assert.equal(
        (await page.goto(url, { waitUntil: "networkidle" })).status(),
        200,
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        label + " overflow",
      );
      if (label !== "edition")
        assert(await page.locator('main a[href^="' + path + '"]').count());
      else {
        assert.equal(await page.locator(".daily-list article").count(), 5);
        await page.locator("main summary").first().click();
        for (const image of await page.locator(".daily-photo img").all()) {
          await image.scrollIntoViewIfNeeded();
          await image.evaluate((i) => i.decode());
        }
      }
      if (label === "home" || label === "trends" || label === "archive") {
        const cover = page.locator(".daily-cover").first();
        for (const [index, item] of items.entries()) {
          if (!item.device) continue;
          const img = cover.locator(".daily-art").nth(index).locator("img");
          assert.equal(await img.count(), 1, item.name + " thumbnail missing");
          assert.equal(
            await img.getAttribute("src"),
            "/products/" + item.device + ".webp",
          );
          await img.scrollIntoViewIfNeeded();
          assert(
            await img.evaluate(async (i) => {
              await i.decode();
              return (
                i.naturalWidth > 0 && i.offsetHeight > 0 && i.offsetWidth > 0
              );
            }),
            item.name,
          );
        }
      }
      if (label === "archive") {
        const chips = page.locator(".filter-chips button");
        await chips.nth(1).click();
        assert.equal(await chips.nth(1).getAttribute("aria-pressed"), "true");
        await chips.first().click();
      }
      if (process.env.DAILY_SHOTS) {
        const target =
          label === "edition"
            ? page.locator("main")
            : label === "archive"
              ? page.locator(".collection")
              : page
                  .locator("section.shelf")
                  .filter({ hasText: "Daily five" })
                  .first();
        for (const image of await target.locator(".daily-art img").all()) {
          await image.scrollIntoViewIfNeeded();
          await image.evaluate((i) => i.decode());
        }
        await target.screenshot({
          path: process.env.DAILY_SHOTS + "/" + label + "-" + width + ".png",
          animations: "disabled",
        });
      }
      console.log(width, label);
    }
    for (const link of new Set(
      items.flatMap((i) => [
        ...(i.device ? [i.related] : []),
        ...(i.project ? ["/projects/" + i.project] : []),
      ]),
    )) {
      await page.goto(link);
      const editions = page.getByRole("navigation", {
        name: "Daily five editions",
      });
      await editions.getByRole("link", { name: "All editions" }).waitFor();
      assert(
        await editions.evaluate((nav) => {
          const bounds = nav.getBoundingClientRect();
          return [...nav.querySelectorAll("a")].every((link) => {
            const rect = link.getBoundingClientRect();
            return (
              rect.left >= Math.max(0, bounds.left) &&
              rect.right <= Math.min(innerWidth, bounds.right) &&
              rect.top >= bounds.top &&
              rect.bottom <= bounds.bottom &&
              rect.height >= 44 &&
              link.scrollWidth <= link.clientWidth &&
              link.scrollHeight <= link.clientHeight
            );
          });
        }),
        link + " clipped edition link at " + width,
      );
      assert(
        await page.locator('main a[href^="' + path + '#pick-"]').count(),
        link,
      );
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
