// Run on both builds with the same Chromium and viewport. Read the actual
// composited WebGL silhouette, including artwork and edges of every color.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const baseURL = process.env.BASE || "http://127.0.0.1:3598";
const out = process.env.PCB_EVIDENCE || "verification/pcb-order/after";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const results = {};
const viewport = { width: 375, height: 844 };

function measure() {
  const canvas = document.querySelector(".pcbLive .pcbView canvas");
  const { width, height } = canvas;
  const rect = canvas.getBoundingClientRect();
  const copy = document.createElement("canvas");
  copy.width = width;
  copy.height = height;
  const ctx = copy.getContext("2d");
  ctx.drawImage(canvas, 0, 0);
  const rgba = ctx.getImageData(0, 0, width, height).data;
  let visible = 0,
    covered = 0;
  // One sample per CSS pixel at its center. The two contact shadow passes
  // stay below 50% alpha. Require near-opaque coverage and exclude any
  // point that hits a control or the sheet instead of the live canvas.
  for (let y = 0.5; y < innerHeight; y++) {
    const row = Math.floor(((y - rect.top) * height) / rect.height);
    if (row < 0 || row >= height) continue;
    for (let x = 0.5; x < innerWidth; x++) {
      const col = Math.floor(((x - rect.left) * width) / rect.width);
      if (col < 0 || col >= width) continue;
      if (rgba[(row * width + col) * 4 + 3] < 240) continue;
      if (document.elementFromPoint(x, y) === canvas) visible++;
      else covered++;
    }
  }
  return {
    visible,
    covered,
    viewport: innerWidth * innerHeight,
    percent: (100 * visible) / (innerWidth * innerHeight),
    canvas: [rect.width, rect.height],
    buffer: [width, height],
  };
}

try {
  for (const name of ["afterglow", "lake-travis-night-skyline"]) {
    const page = await browser.newPage({
      baseURL,
      viewport,
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 3,
      reducedMotion: "reduce",
    });
    await page.route("**/*", (route) =>
      route.request().url().startsWith(baseURL)
        ? route.continue()
        : route.abort(),
    );
    await page.addInitScript(() => {
      localStorage.setItem("sa-dismiss", String(Date.now() + 3600000));
      localStorage.setItem("shipatoms-theme-v2", "light");
      // Readback only. No changes to board geometry, zoom or pixel density.
      const context = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, options) {
        if (kind === "webgl2" && this.closest(".pcbLive"))
          options = { ...options, preserveDrawingBuffer: true };
        return context.call(this, kind, options);
      };
    });
    const starter = name === "afterglow" ? "" : "?starter=" + name;
    const response = await page.goto("/tools/pcb-art-studio" + starter);
    assert.equal(response.status(), 200);
    await page.waitForSelector(".pcbDockViewport");
    await page.waitForSelector('.pcbStage[aria-busy="false"]');
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".pcbSteps button").first().tap();
    await page.locator(".pcbLive .pcb3dRoot").tap();
    await page.waitForSelector('.pcbLive [data-ready="1"]');
    const tap = (label) =>
      page.getByRole("button", { name: label, exact: true }).tap();
    for (const snap of ["half", "full", "peek"]) {
      if (snap === "full") await tap("Expand controls");
      if (snap === "peek") {
        await tap("Collapse controls");
        await tap("Collapse controls");
      }
      await page.locator('.pcbGrid[data-snap="' + snap + '"]').waitFor();
      await page.waitForTimeout(450);
      const key = name + "-375-" + snap;
      await page.screenshot({ path: out + "/" + key + ".png", scale: "css" });
      const area = await page.evaluate(measure);
      console.log(key, area);
      assert.ok(area.visible > 3000, "WebGL board missing");
      results[key] = area;
    }
    await page.close();
  }
} finally {
  writeFileSync(out + "/area.json", JSON.stringify(results, null, 2) + "\n");
  await browser.close();
}
