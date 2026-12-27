import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = "http://127.0.0.1:3348",
  dir = process.argv[2] || "verification/field-notes";
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [390, 1440])
    for (const theme of ["light", "dark"]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 960 },
        isMobile: width === 390,
        hasTouch: width === 390,
      });
      await page.route("**/*", (r) =>
        r.request().url().startsWith(base) ? r.continue() : r.abort(),
      );
      await page.addInitScript(
        (t) => localStorage.setItem("shipatoms-theme-v2", t),
        theme,
      );
      const shot = async (name, fullPage = false) => {
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            [...document.querySelectorAll(".notes img, img.nl-art")]
              .filter((i) => i.offsetWidth)
              .map((i) => {
                i.loading = "eager";
                return i.decode();
              }),
          );
        });
        await page.waitForTimeout(600);
        await page.evaluate(async () => {
          await Promise.all(
            document
              .getAnimations()
              .filter(
                (a) =>
                  a.timeline === document.timeline &&
                  Number.isFinite(a.effect?.getComputedTiming().endTime),
              )
              .map((a) => a.finished.catch(() => {})),
          );
        });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await page.screenshot({
          path: dir + "/" + width + "-" + theme + "-" + name + ".png",
          fullPage,
        });
        console.log(width, theme, name);
      };
      for (const [name, path] of [
        ["newsletter", ""],
        ["archive", "/archive"],
        ["confirmed", "/confirmed?status=ok"],
        ["unsubscribed", "/unsubscribed?status=ok"],
        ["issue", "/issues/2026-12-27-field-notes-01"],
      ]) {
        assert.equal(
          (await page.goto(base + "/newsletter" + path)).status(),
          200,
        );
        if (name === "issue")
          for (const href of await page
            .locator(".issue section a")
            .evaluateAll((as) => as.map((a) => a.href)))
            assert.equal((await page.request.get(href)).status(), 200, href);
        if (name === "newsletter") {
          assert(
            await page
              .locator('[data-source="hero"] button')
              .evaluate(
                (el) => el.getBoundingClientRect().bottom <= innerHeight,
              ),
            "Hero signup should fit in the first viewport",
          );
          await shot("hero");
        }
        // Full-page screenshots do not trigger offscreen intersection observers.
        for (const scene of await page.locator(".notes .scene:visible").all()) {
          await scene.scrollIntoViewIfNeeded();
          await page.waitForFunction(
            (el) => el.hasAttribute("data-visible"),
            await scene.elementHandle(),
            { timeout: 4000 },
          );
        }
        await page.evaluate(() =>
          window.scrollTo({ top: 0, behavior: "instant" }),
        );
        await shot(name, true);
      }
      await page.goto(base);
      await page.waitForTimeout(850);
      await page.evaluate(() => {
        const a = document.querySelector("header a");
        a.id = "restore-focus";
        a.focus({ preventScroll: true });
      });
      await page.evaluate(() =>
        window.scrollTo(0, document.body.scrollHeight * 0.65),
      );
      await page.locator(".nl-dialog[open]").waitFor({ timeout: 6000 });
      await shot("prompt");
      if (width === 390) {
        assert(await page.locator(".nl-dialog[open]:not(:modal)").count());
        assert(await page.locator("#restore-focus:focus").count());
        assert(
          await page.evaluate(
            () =>
              getComputedStyle(document.documentElement).overflowY !== "hidden",
          ),
        );
      } else {
        assert(await page.locator(".nl-start:focus").count());
        for (const key of ["Tab", "Shift+Tab", "Tab", "Tab", "Tab", "Tab"]) {
          await page.keyboard.press(key);
          assert(await page.locator(".nl-dialog :focus").count(), key);
        }
      }
      await page.keyboard.press("Escape");
      await page
        .locator(".nl-dialog")
        .waitFor({ state: "detached", timeout: 3000 });
      assert(
        await page.evaluate(
          () => Number(localStorage.getItem("sa-dismiss")) > Date.now(),
        ),
      );
      assert(
        await page.locator("#restore-focus:focus").count(),
        "focus restoration",
      );
      await page
        .locator("main .subscribe:visible")
        .first()
        .evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await shot("home");
      await page
        .locator("footer .subscribe")
        .evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await shot("footer");
      for (const path of [
        "/catalog",
        "/products",
        "/products/m5stack-stackchan",
        "/projects/openai--openai-live-esp32",
        "/directory",
        "/software",
        "/trends",
        "/pinouts",
        "/microduck",
      ]) {
        assert.equal((await page.goto(base + path)).status(), 200, path);
        const cards = page.locator(
          "main .subscribe:visible,footer .subscribe:visible",
        );
        assert.equal(await cards.count(), 1, path);
        assert.equal(
          await cards.first().getAttribute("data-source"),
          "content",
          path,
        );
      }
      await page.close();
    }
} finally {
  await browser.close();
}
