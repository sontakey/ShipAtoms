import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--disable-background-networking"],
});
const base = "http://127.0.0.1:3328",
  results = [];
const dir = "verification/studio";
fs.mkdirSync(dir, { recursive: true });
try {
  for (const variant of ["auto", "webgl", "canvas", "reduced"]) {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 960 },
        hasTouch: width === 390,
        isMobile: width === 390,
        reducedMotion: variant === "reduced" ? "reduce" : "no-preference",
      });
      page.setDefaultTimeout(8000);
      page.on("pageerror", (e) => console.log(e.message));
      page.on("console", (m) => {
        if (
          ["error", "warning"].includes(m.type()) &&
          !m.text().includes("net::ERR")
        )
          console.log(m.text().slice(0, 600));
      });
      await page.route("**/*", (r) =>
        r.request().url().startsWith(base) ? r.continue() : r.abort(),
      );
      await page.addInitScript((v) => {
        if (v === "canvas" || v === "webgl")
          Object.defineProperty(navigator, "gpu", { value: undefined });
        if (v === "canvas") {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (t, ...args) {
            return t === "2d" ? original.call(this, t, ...args) : null;
          };
        }
      }, variant);
      await page.goto(base);
      const canvas = page.locator(".main-view canvas");
      await canvas.waitFor();
      await page.waitForTimeout(1200);
      async function sample(el, ms) {
        return el.evaluate(async (c, ms) => {
          const start = c.renderedFrames,
            t = performance.now();
          await new Promise((resolve) => setTimeout(resolve, ms));
          return {
            ...c.dataset,
            rendered: c.renderedFrames - start,
            fps:
              Math.round(
                ((c.renderedFrames - start) * 10000) / (performance.now() - t),
              ) / 10,
          };
        }, ms);
      }
      const row = {
        variant,
        width,
        hero: await sample(
          canvas,
          variant === "auto" || variant === "webgl" ? 2500 : 350,
        ),
      };
      if (variant === "auto")
        row.adapter = await page.evaluate(async () => {
          const adapter = await navigator.gpu?.requestAdapter();
          if (!adapter) return null;
          const { vendor, architecture, isFallbackAdapter } = adapter.info;
          return { vendor, architecture, isFallbackAdapter };
        });
      console.log(row);
      async function shots(name) {
        for (const theme of ["dark", "light"]) {
          if (theme === "light")
            await page.locator(".theme").evaluate((b) => b.click());
          await page.waitForTimeout(100);
          await page.screenshot({
            path: dir + "/" + name + "-" + width + "-" + theme + ".png",
          });
        }
        await page.locator(".theme").evaluate((b) => b.click());
      }
      await shots(variant);
      assert.ok(await canvas.evaluate((c) => c.renderedFrames > 0));
      if (variant === "webgl") assert.equal(row.hero.renderer, "WebGL2");
      if (variant === "canvas") assert.equal(row.hero.renderer, "Canvas2D");
      if (variant === "reduced") {
        assert.equal(row.hero.rendered, 0);
        await page
          .locator(".main-view")
          .getByRole("button", { name: "Resume orbit" })
          .waitFor();
      }
      await page
        .locator("#pipeline")
        .evaluate((el) => el.scrollIntoView({ block: "center" }));
      const pipeline = page.locator(".process-view canvas");
      await pipeline.waitFor();
      await page.waitForTimeout(300);
      row.offscreen = await sample(canvas, 200);
      assert.equal(row.offscreen.rendered, 0);
      assert.equal(
        await pipeline.getAttribute("data-renderer"),
        row.hero.renderer,
      );
      if (variant !== "canvas") {
        assert.equal(row.hero.draws, "1");
        assert.ok(+row.hero.instances >= 10000);
      }
      if (variant === "auto") {
        await shots("bits");
        for (const i of [1, 2]) {
          await page.locator(".step button").nth(i).click();
          if (i === 1) {
            await page.waitForTimeout(310);
            await shots("morph");
          }
          await page.waitForTimeout(1000);
          await shots(i === 1 ? "gate" : "atoms");
        }
      } else await page.locator(".step button").nth(1).click();
      await page.waitForTimeout(300);
      row.pipeline = await sample(
        pipeline,
        variant === "auto" || variant === "webgl" ? 2200 : 300,
      );
      if (variant === "reduced") assert.equal(row.pipeline.rendered, 0);
      await page.evaluate(() => {
        Object.defineProperty(document, "visibilityState", {
          configurable: true,
          value: "hidden",
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      row.hidden = await sample(pipeline, 200);
      assert.equal(row.hidden.rendered, 0);
      results.push(row);
      await page.close();
    }
  }
} finally {
  await browser.close();
  fs.writeFileSync(dir + "/results.json", JSON.stringify(results, null, 2));
}
