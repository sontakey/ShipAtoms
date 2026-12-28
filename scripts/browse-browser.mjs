import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(9000);
    const url = process.env.BASE || "http://127.0.0.1:3462";
    const shots = process.env.BROWSE_SHOTS;
    if (shots) mkdirSync(shots, { recursive: true });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", (r) =>
      r.request().url().startsWith(url) ? r.continue() : r.abort(),
    );
    for (const width of [320, 390, 1366])
      for (const theme of ["light", "dark"]) {
        await page.setViewportSize({
          width,
          height: width === 320 ? 680 : 850,
        });

        await page.goto(url + "/collections/x-hardware-discoveries", {
          waitUntil: "networkidle",
          timeout: 120000,
        });
        await page.evaluate((t) => {
          localStorage.setItem("shipatoms-theme-v2", t);
          document.documentElement.dataset.theme = t;
        }, theme);
        const shot = async (state) => {
          await page.waitForTimeout(220);
          if (shots)
            await page.screenshot({
              path: shots + "/" + width + "-" + theme + "-" + state + ".png",
            });
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
        };
        const trigger = page.locator(".browse-trigger"),
          input = page.locator(".browse-search input"),
          dialog = page.locator(".browse-sheet");
        await page.mouse.move(1, 1);
        await shot("initial");
        const rail = page.locator(".section-nav");
        assert.equal(await rail.locator("div").first().evaluate(el => el.scrollLeft), 0);
        assert(await rail.getByLabel("Previous links").isHidden());
        for (const slug of ["stackchan", "microduck"]) {
          const link = rail.locator('a[href="/collections/' + slug + '"]');
          assert(
            await link.evaluate(
              (el) =>
                el.getBoundingClientRect().right <=
                el.parentElement.getBoundingClientRect().right,
            ),
          );
        }
        await rail.getByLabel("More links").click();
        await page.waitForFunction(
          () => document.querySelector(".section-nav>div").scrollLeft > 0,
        );
        await rail.getByLabel("Previous links").click();
        await trigger.click();
        await shot("sheet");
        assert.equal(
          await page.evaluate(() => document.documentElement.style.overflow),
          "hidden",
        );
        await dialog.locator(".facet .browse-search input").first().fill("esp");
        await dialog.locator(".facet .browse-search input").first().fill("");
        await dialog.locator(".facet-more").first().click();
        await dialog.locator(".facet-more").first().click();
        await dialog.locator(".browse-head button").focus();
        await page.keyboard.press("Shift+Tab");
        assert(
          await page
            .locator(".browse-foot button:last-child")
            .evaluate((el) => el === document.activeElement),
        );
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "hidden" });
        assert(await trigger.evaluate((el) => el === document.activeElement));
        await trigger.click();
        await dialog.locator(".facet-options button").first().click();
        await page.mouse.move(1, 1);
        assert.equal(await dialog.locator("[aria-pressed=true]").count(), 1);
        await shot("selected");
        await page.locator(".browse-foot button:last-child").click();
        await page.mouse.move(1, 1);
        await shot("active");
        const filtered = page.url();
        await page.locator(".browse-sort select").selectOption("az");
        assert(page.url().includes("sort=az"));
        await page.goBack();
        await page.waitForURL(filtered);
        await page.goForward();
        await page.waitForURL(/sort=az/);
        await page.reload({ waitUntil: "networkidle" });
        assert.equal(
          await page.locator(".browse-sort select").inputValue(),
          "az",
        );
        await page.getByText("Clear all", { exact: true }).click();
        await input.fill("ESP32-S3");
        await shot("search");
        if (width === 320) {
          const field = await input.boundingBox();
          const clear = await page.getByLabel("Clear search", { exact: true }).boundingBox();
          assert(field.width >= 145 && clear.x + clear.width <= field.x + field.width - 4);
          assert(await page.locator(".browse-tools .browse-search > svg").isHidden());
        }
        await input.fill("zzzznomatch");
        await page.locator(".no-matches").waitFor();
        await page.getByLabel("Clear search", { exact: true }).click();
        await page.locator(".uCard").first().waitFor();
        assert.deepEqual(errors, []);
        console.log(width, theme, "passed");
      }
  } finally {
    await browser.close();
  }
})();
