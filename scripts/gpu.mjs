import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  ...(process.env.CHROME_CHANNEL
    ? { channel: process.env.CHROME_CHANNEL }
    : {}),
  args: ["--enable-unsafe-swiftshader", "--disable-background-networking"],
});
const base = process.env.BASE || "http://127.0.0.1:3328",
  results = [];
const dir = "verification/studio";
fs.mkdirSync(dir, { recursive: true });
try {
  for (const variant of [
    "auto",
    "upgrade",
    "webgl",
    "lost",
    "broken-model",
    "canvas",
    "autoplay-blocked",
    "media-failure",
    "reduced",
    "saver",
  ]) {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 960 },
        hasTouch: width === 390,
        isMobile: width === 390,
        reducedMotion: variant === "reduced" ? "reduce" : "no-preference",
      });
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const requests = [];
      let fieldRequested = false;
      page.on("request", (r) => {
        if (r.url().endsWith("/hero/field.webp")) fieldRequested = true;
        if (/\/models\/bricks|\/hero\/.*\.(webm|mp4)/.test(r.url()))
          requests.push(r.url());
      });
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
        localStorage.setItem("sa-dismiss", String(Date.now() + 3600000));
        if (v === "saver")
          Object.defineProperty(navigator, "connection", {
            value: { saveData: true },
          });
        if (v === "canvas" || v === "webgl")
          Object.defineProperty(navigator, "gpu", { value: undefined });
        if (v === "upgrade" || v === "lost") {
          // Pretend to be a fast desktop with a real GPU so the film-first
          // hero upgrades to the live particle scene after load.
          const mm = window.matchMedia.bind(window);
          window.matchMedia = (q) =>
            /pointer: fine|hover: hover/.test(q)
              ? {
                  matches: true,
                  media: q,
                  addEventListener() {},
                  removeEventListener() {},
                  addListener() {},
                  removeListener() {},
                }
              : mm(q);
          Object.defineProperty(navigator, "hardwareConcurrency", { value: 8 });
          Object.defineProperty(navigator, "deviceMemory", { value: 8 });
          const gp = WebGL2RenderingContext.prototype.getParameter;
          WebGL2RenderingContext.prototype.getParameter = function (k) {
            const value = gp.call(this, k);
            return typeof value === "string" && /swiftshader/i.test(value)
              ? "ANGLE (NVIDIA, NVIDIA GeForce RTX 4070)"
              : value;
          };
        }
        if (v === "autoplay-blocked") {
          const play = HTMLVideoElement.prototype.play;
          let interacted = false;
          document.addEventListener(
            "click",
            () => {
              interacted = true;
            },
            { capture: true, once: true },
          );
          HTMLVideoElement.prototype.play = function () {
            if (this.classList.contains("hero-film") && !interacted)
              return Promise.reject(
                new DOMException("Low power mode", "NotAllowedError"),
              );
            return play.call(this);
          };
        }
        if (["canvas", "autoplay-blocked", "media-failure"].includes(v)) {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (t, ...args) {
            return t === "2d" ? original.call(this, t, ...args) : null;
          };
        }
      }, variant);
      if (variant === "broken-model")
        await page.route("**/models/bricks/nvidia-*.bin", (r) => r.abort());
      if (variant === "media-failure")
        await page.route(/\/hero\/.*\.(mp4|webm)$/, (r) => r.abort());
      await page.goto(base);
      const canvas = page.locator(".main-view canvas");
      const movie = page.locator(".main-view video");
      const pause = page.locator(".hero-pause");
      const hero = page.locator(".hero");
      const area = await hero.boundingBox();
      const viewport = { x: 0, y: 0, ...page.viewportSize() };
      assert.deepEqual(area, viewport, "the hero extends underneath the header");
      assert.deepEqual(await hero.locator(".stage").boundingBox(), viewport);
      const target = await hero.locator(".hero-focus").boundingBox();
      const title = await hero.locator("h1").boundingBox();
      assert.ok(Math.abs(target.x + target.width / 2 - width / 2) < 1);
      assert.ok(title.y < target.y + target.height, "copy overlays the scene");
      const poster = page.locator(".main-view .buildFallback");
      await poster.evaluate((img) => img.decode());
      if (variant === "media-failure") {
        await page.waitForFunction(
          () => document.querySelector(".hero video")?.error,
        );
        assert.equal(await pause.count(), 0);
        assert.equal(
          await poster.evaluate((e) => getComputedStyle(e).opacity),
          "1",
        );
        assert.deepEqual(errors, []);
        await page.close();
        continue;
      }
      if (variant === "autoplay-blocked") {
        // The film has no controls. If autoplay is declined, the poster stays.
        await movie.waitFor({ state: "attached" });
        await page.waitForTimeout(800);
        assert.equal(await pause.count(), 0);
        assert.equal(
          await poster.evaluate((img) => getComputedStyle(img).opacity),
          "1",
        );
        assert.equal(await movie.evaluate((v) => v.paused), true);
        assert.deepEqual(errors, []);
        await page.close();
        continue;
      }
      if (["reduced", "saver"].includes(variant)) {
        await page.waitForTimeout(380);
        assert.equal(
          (await canvas.count()) +
            (await movie.count()) +
            (await pause.count()),
          0,
        );
        assert.equal(requests.length, 0);
        assert.equal(fieldRequested, variant === "reduced");
        if (variant === "reduced") {
          await page.locator("#pipeline").evaluate((el) => el.scrollIntoView());
          assert.equal(await page.locator(".assemblyStill:visible").count(), 3);
          await page.evaluate(() => scrollTo(0, 0));
          await page.emulateMedia({ reducedMotion: "no-preference" });
          // Leaving reduced motion starts the film, not the live scene.
          await page.locator(".main-view video.hero-film").waitFor();
          await page.emulateMedia({ reducedMotion: "reduce" });
          await movie.waitFor({ state: "detached" });
        }
        assert.deepEqual(errors, []);
        await page.close();
        continue;
      }
      if (variant === "lost" && width >= 1024) {
        // Only a spoofed capable desktop reaches the live scene, where a
        // lost context falls back to the film.
        await page
          .locator('.main-view[data-ready=true] canvas[data-loaded="4"]')
          .waitFor({ timeout: 20000 });
        await canvas.evaluate((c) =>
          c
            .getContext("webgl2")
            .getExtension("WEBGL_lose_context")
            .loseContext(),
        );
      }
      if (["canvas", "broken-model"].includes(variant) || (variant === "lost" && width >= 1024)) {
        await movie.waitFor();
        await page.waitForFunction(
          () => document.querySelector(".hero video")?.currentTime > 0.2,
        );
        assert.equal(await canvas.count(), 0);
        assert.ok(
          await movie.evaluate(
            (v) => v.muted && v.loop && v.playsInline && !v.controls,
          ),
        );
        // The film plays without a pause control.
        assert.equal(await pause.count(), 0);
        const time = await movie.evaluate((v) => v.currentTime);
        await page.locator(".theme").click();
        await page.waitForFunction(() => {
          const v = document.querySelector(".hero video");
          return (
            v.readyState >= 2 &&
            !v.seeking &&
            /\/hero\/night(-mobile)?\./.test(v.currentSrc)
          );
        });
        // Theme changes keep the film playing from the same moment.
        assert.ok(
          await movie.evaluate(
            (v, t) => !v.paused && v.currentTime + 0.05 >= t,
            time,
          ),
        );
        await page.screenshot({
          path: dir + "/film-" + variant + "-" + width + ".png",
        });
        await page.waitForFunction(
          (t) => document.querySelector(".hero video").currentTime > t + 0.18,
          time,
        );
        await page.locator("#pipeline").evaluate((el) => el.scrollIntoView());
        await page.waitForFunction(
          () => document.querySelector(".hero video").paused,
        );
        if (variant === "canvas") {
          await page
            .locator(".process-view[data-still=true]")
            .waitFor({ state: "attached" });
          assert.equal(await page.locator(".assemblyStill:visible").count(), 3);
        }
        assert.deepEqual(errors, []);
        await page.close();
        continue;
      }
      if (["auto", "webgl"].includes(variant) || ((variant === "upgrade" || variant === "lost") && width < 1024)) {
        await movie.waitFor();
        await page.waitForFunction(
          () => document.querySelector(".hero video.hero-film")?.currentTime > 0.2,
        );
        await page.waitForTimeout(3500);
        assert.equal(await canvas.count(), 0, variant + " keeps the film");
        assert.equal(
          requests.some((u) => u.includes("/models/bricks")),
          false,
          "no particle models without the upgrade",
        );
        assert.equal(await pause.count(), 0);
        if (width < 1024)
          assert.ok(await movie.evaluate((v) => v.currentSrc.includes("-mobile.")));
        assert.deepEqual(errors, []);
        results.push({ variant, width, film: await movie.evaluate((v) => v.currentSrc) });
        await page.close();
        continue;
      }
      if (variant === "upgrade") {
        await movie.waitFor();
        assert.equal(
          requests.some((u) => u.includes("/models/bricks")),
          false,
          "particle models wait until after the film",
        );
      }
      await page
        .locator('.main-view[data-ready=true] canvas[data-loaded="4"]')
        .waitFor({ timeout: 20000 });
      // The first canvas frame starts the crossfade. Wait for it to finish.
      await movie.waitFor({ state: "detached" });
      assert.equal(await movie.count(), 0);
      assert.deepEqual(await canvas.boundingBox(), viewport);
      // The film plays first, so its field mask and encode are requested
      // before the live scene takes over.
      assert.equal(fieldRequested, true, "the film used the field mask");
      assert.ok(
        requests.some((u) => /\/hero\/(day|night)\./.test(u)),
        "the full-size film played before the upgrade",
      );
      assert.equal(await page.locator(".main-view").getAttribute("data-live"), "on");
      await pause.press("Space");
      await page.getByRole("button", { name: "Resume animation" }).waitFor();
      assert.equal((await sample(canvas, 180)).rendered, 0);
      await pause.press("Enter");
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
          for (const slug of [
            "nvidia-jetson-orin-nano-super-developer-kit",
            "pollen-robotics-microduck",
            "pollen-robotics-reachy-mini",
            "m5stack-stackchan",
          ]) {
            await page
              .locator('[data-device="' + slug + '"] canvas[data-phase="hold"]')
              .waitFor({ timeout: 15000 });
            const link = page.locator(".hero-caption a");
            assert.equal(
              await link.getAttribute("href"),
              slug.endsWith("microduck") ? "/microduck" : "/products/" + slug,
            );
            await page.screenshot({ path: dir + "/cycle-" + slug + ".png" });
          }
        }
      }
      await page
        .locator("#pipeline")
        .evaluate((el) => el.scrollIntoView({ block: "center" }));
      const pipeline = page.locator(".process-view canvas");
      assert.equal(
        await page.locator("#pipeline button, #pipeline .hint").count(),
        0,
      );
      await pipeline.waitFor();
      await page.waitForTimeout(300);
      row.offscreen = await sample(canvas, 200);
      assert.equal(row.offscreen.rendered, 0);
      const backend = await pipeline.getAttribute("data-renderer");
      if (variant === "webgl") assert.equal(backend, "WebGL2");
      else assert.ok(["WebGL2", "WebGPU"].includes(backend), backend);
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
      await page.evaluate(() => {
        Object.defineProperty(document, "visibilityState", {
          configurable: true,
          value: "hidden",
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      // Let a frame that was already in flight finish, then confirm the
      // pipeline stays stopped while the tab is hidden.
      await page.waitForTimeout(120);
      row.hidden = await sample(pipeline, 200);
      assert.equal(row.hidden.rendered, 0);
      assert.deepEqual(errors, []);
      results.push(row);
      await page.close();
    }
  }
} finally {
  await browser.close();
  fs.writeFileSync(dir + "/results.json", JSON.stringify(results, null, 2));
}
