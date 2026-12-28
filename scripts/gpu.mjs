import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--disable-background-networking"],
});
const base = process.env.BASE || "http://127.0.0.1:3328",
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
        for (const theme of ["light", "dark"]) {
          if (theme === "dark")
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
      if (variant === "auto") {
        assert.ok(row.hero.rendered > 0);
        await page.evaluate(() => {
          Object.defineProperty(document, "visibilityState", {
            configurable: true,
            value: "hidden",
          });
          document.dispatchEvent(new Event("visibilitychange"));
        });
        await page.waitForTimeout(150);
        assert.equal((await sample(canvas, 250)).rendered, 0);
        await page.evaluate(() => {
          delete document.visibilityState;
          document.dispatchEvent(new Event("visibilitychange"));
        });
        assert.ok((await sample(canvas, 300)).rendered > 0);
        if (width === 390) {
          // Capture a full cycle, starting near the first transition.
          for (let i = 0; i <= 10; i++) {
            await page.screenshot({ path: dir + "/cycle-" + i + ".png" });
            if (i < 10) await page.waitForTimeout(1950);
          }
        }
      }
      if (variant === "reduced") {
        assert.equal(row.hero.rendered, 0);
        const {
          x: left,
          y: top,
          width: w,
          height: h,
        } = await canvas.boundingBox();
        const x = left + w / 2,
          y = top + h / 2;
        const initial = await canvas.screenshot();
        const scroll = await page.evaluate(() => scrollY);
        if (width === 390) {
          const cdp = await page.context().newCDPSession(page);
          async function swipe(dx, dy) {
            for (let i = 0; i <= 10; i++) {
              await cdp.send("Input.dispatchTouchEvent", {
                type: i ? "touchMove" : "touchStart",
                touchPoints: [{ x: x + (dx * i) / 10, y: y + (dy * i) / 10 }],
              });
              await page.waitForTimeout(20);
            }
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchEnd",
              touchPoints: [],
            });
          }
          await page.touchscreen.tap(x, y);
          assert.ok((await sample(canvas, 250)).rendered > 1);
          await page.waitForTimeout(900);
          assert.ok(
            initial.equals(await canvas.screenshot()),
            "tap should settle",
          );
          await swipe(90, 0);
          await page.waitForTimeout(750);
          assert.equal(await page.evaluate(() => scrollY), scroll);
          assert.ok(
            !initial.equals(await canvas.screenshot()),
            "horizontal drag should orbit",
          );
          await swipe(0, -120);
        } else {
          await page.mouse.move(x, y);
          assert.ok((await sample(canvas, 150)).rendered > 1);
          await page.waitForTimeout(650);
          assert.ok(
            initial.equals(await canvas.screenshot()),
            "hover should settle",
          );
          await page.mouse.down();
          await page.mouse.move(x + 90, y + 25, { steps: 8 });
          await page.mouse.up();
          await page.waitForTimeout(750);
          assert.ok(
            !initial.equals(await canvas.screenshot()),
            "mouse drag should orbit",
          );
          await page.mouse.wheel(0, 140);
        }
        await page.waitForFunction((start) => scrollY > start + 30, scroll);
        await page.waitForTimeout(350);
        await page.locator(".main-view .stage").press("ArrowRight");
        await page.waitForTimeout(200);
        assert.equal((await sample(canvas, 200)).rendered, 0);
      }
      await page
        .locator("#pipeline")
        .evaluate((el) => el.scrollIntoView({ block: "center" }));
      const pipeline = page.locator(".process-view canvas");
      assert.equal(await page.locator("#pipeline button, #pipeline .hint").count(), 0);
      if (variant === "reduced" || variant === "canvas") {
        await page.locator(".assemblyStill").first().waitFor();
        assert.equal(await page.locator(".assemblyStill:visible").count(), 3);
        results.push(row);
        await page.close();
        continue;
      }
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
        await page.locator('[data-beat="1"]').waitFor();
        await shots("gate");
        await page.locator('[data-beat="2"]').waitFor();
        await page.waitForTimeout(1400);
        await shots("atoms");
      }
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
