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
  for (const variant of ["auto", "webgl", "failed-gpu", "canvas", "reduced"]) {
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
        if (v === "failed-gpu") {
          const original = HTMLCanvasElement.prototype.getContext;
          let failed = false;
          Object.defineProperty(navigator, "gpu", {
            value: {
              requestAdapter: async () => {
                failed = true;
                throw Error("adapter failed");
              },
            },
          });
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            if (failed && type === "webgl2") window.lockedCanvas ??= this;
            if (this === window.lockedCanvas) return null;
            return original.call(this, type, ...args);
          };
        }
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
      if (variant === "canvas") {
        await page.locator(".main-view .buildFallback").waitFor();
        await page.locator("#pipeline").evaluate((el) => el.scrollIntoView());
        await page.locator(".assemblyStill").first().waitFor();
        assert.equal(await page.locator(".assemblyStill:visible").count(), 3);
        assert.equal(await canvas.count(), 0);
        await page.close();
        continue;
      }
      await canvas.waitFor();
      if (variant === "failed-gpu") {
        await page.waitForSelector(".main-view[data-ready=true]");
        assert.equal(await canvas.getAttribute("data-renderer"), "WebGL2");
        assert.equal(await canvas.count(), 1);
        assert.ok(
          await canvas.evaluate(
            (el) => window.lockedCanvas && el !== window.lockedCanvas,
          ),
        );
        await page.close();
        continue;
      }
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
        const initial = await canvas.screenshot();
        await canvas.hover();
        await page.mouse.down();
        await page.mouse.move(100, 350, { steps: 8 });
        await page.mouse.up();
        assert.ok(initial.equals(await canvas.screenshot()), "static hero");
        assert.equal((await sample(canvas, 200)).rendered, 0);
      }
      await page
        .locator("#pipeline")
        .evaluate((el) => el.scrollIntoView({ block: "center" }));
      const pipeline = page.locator(".process-view canvas");
      assert.equal(
        await page.locator("#pipeline button, #pipeline .hint").count(),
        0,
      );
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
        assert.ok(+row.hero.draws <= 3);
        assert.ok(+row.hero.vertices >= 5000);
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
