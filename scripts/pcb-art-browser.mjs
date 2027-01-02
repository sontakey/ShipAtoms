import { chromium } from "playwright";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import sharp from "sharp";
import {
  templates,
  slugs,
  presets,
  samples,
} from "../lib/pcb-art-studio/design.ts";
import {
  studioPath,
  encodeDesign,
  parseDesign,
} from "../lib/pcb-art-studio/share.ts";

const dev = process.argv.includes("--dev");
const base = process.env.BASE || "http://127.0.0.1:" + (dev ? "3597" : "3598");
const output =
  process.env.PCB_EVIDENCE ||
  (process.argv.some((arg) => arg.startsWith("--motion"))
    ? "verification/pcb-art-motion"
    : "verification/pcb-art-v2");
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking", "--enable-unsafe-swiftshader"],
});
const errors = [];
async function setup(
  width,
  height,
  {
    theme = "light",
    motion = "no-preference",
    fallback = false,
    scale = 1,
  } = {},
) {
  const mobile = width <= 850;
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: scale,
    hasTouch: mobile,
    isMobile: mobile,
    baseURL: base,
    reducedMotion: motion,
  });
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => {
    console.error(e.stack);
    errors.push(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error" && !fallback)
      console.log(m.type(), m.text().slice(0, 480));
  });
  await page.route("**/*", (r) =>
    r.request().url().startsWith(base) || r.request().url().startsWith("blob:")
      ? r.continue()
      : r.abort(),
  );
  await page.addInitScript(
    ({ theme, fallback }) => {
      localStorage.setItem("sa-dismiss", String(Date.now() + 3600000));
      localStorage.setItem("shipatoms-theme-v2", theme);
      // Capture event payloads without sending analytics or invoking a native share.
      window.studioEvents = [];
      window.gtag = (...args) => window.studioEvents.push(args);

      if (fallback) {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type === "webgl2" ? null : get.call(this, type, ...args);
        };
      }
    },
    { theme, fallback },
  );
  return page;
}
const prepared = '.pcbStage[aria-busy="false"]';
const ready = '.pcbLive [data-ready="1"]';
const waitForBoard = async (page) => {
  await page.waitForSelector(prepared);
  if (
    page.viewportSize().width <= 850 &&
    !(await page.locator(ready).count())
  ) {
    await page.locator(".pcbLive .pcb3dRoot").tap();
  }
  await page.waitForSelector(ready);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(520);
};
const ui = async (page) =>
  page.evaluate(() => {
    const el = document.querySelector(".pcbLive .pcb3dRoot");
    const gl = document.querySelector(".pcbView canvas")?.getContext("webgl2");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    const size = (s) => {
      const r = document.querySelector(s).getBoundingClientRect();
      return [r.x, r.y, r.width, r.height].map(Math.round);
    };
    return {
      width: innerWidth,
      overflow: document.documentElement.scrollWidth - innerWidth,
      gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null,
      stage: size(".pcbStage"),
      art: size(".pcbViewport"),
      steps: size(".pcbSteps"),
      stats: { ...el.dataset },
    };
  });
const capture = async (page, name) => {
  const metrics = await ui(page);
  assert.equal(metrics.overflow, 0, name + " viewport overflow");
  await page.screenshot({
    path: output + "/" + name + ".png",
    animations: "disabled",
  });
  return metrics;
};
const byName = (page, name) => page.getByRole("button", { name, exact: true });
async function cameraAction(page, name) {
  const mobile = page.viewportSize().width <= 850;
  const action = byName(page, name);
  if (mobile && !(await action.isVisible())) await byName(page, "More").tap();
  if (mobile) await action.tap();
  else await action.click();
}
const step = (page, index) =>
  page.locator(".pcbSteps button").nth(index).click();
const share = async (page) => {
  const button = page.locator(".pcbActions .primary");
  if (await button.isVisible()) await button.click();
  else {
    await step(page, 4);
    await byName(page, "Share a remix link or PNG").tap();
  }
  await page.locator(".pcbSheet .pcbSnapshot img").waitFor();
  await page
    .locator(".pcbSheet .pcbSnapshot img")
    .evaluate((image) => image.decode());
  await page.waitForTimeout(200);
};
const live = async (page, path = studioPath) => {
  const res = await page.goto(path, {
    waitUntil: "domcontentloaded",
    timeout: 45000,
  });
  assert.equal(res.status(), 200);
  await waitForBoard(page);
};
const report = (key, results) => {
  writeFileSync(
    output + "/" + key + ".json",
    JSON.stringify(results, null, 2) + "\n",
  );
  console.log(key, JSON.stringify(results).slice(0, 1360));
};
async function gallery() {
  const results = {};
  for (const device of ["desktop", "mobile"]) {
    const mobile = device === "mobile";
    const page = mobile
      ? await setup(390, 844, { scale: 3 })
      : await setup(1440, 1000);
    await live(page);
    for (const [i, slug] of slugs.entries()) {
      if (i) {
        const btn = page.locator(".pcbPreset").nth(i);
        if (mobile) await btn.tap();
        else await btn.click();
        await page.mouse.move(4, 4);
        await page.waitForFunction(
          (slug) =>
            document.querySelector(".pcbDetails strong")?.textContent === slug,
          samples[i + 4],
        );
        await page.evaluate(() =>
          window.scrollTo({ top: 0, behavior: "instant" }),
        );
        await page.waitForTimeout(550);
      }
      if (!mobile) {
        await page.waitForFunction(
          () =>
            document.querySelector(".pcbLive .pcb3dRoot")?.dataset.mode ===
            "raytraced",
          undefined,
          { timeout: 25000 },
        );
        await page.waitForTimeout(200);
      }
      const key = device + "-" + slug;
      results[key] = await capture(page, key);
      if (mobile) assert.equal(results[key].stats.mode, "pbr");
      console.log("Captured", key, results[key].stats.samples);
    }
    await share(page);
    results[device + "-share-sheet"] = await capture(
      page,
      device + "-share-sheet",
    );
    await page.close();
  }
  report("gallery", results);
}
function instrumentDraws(page, motion = false) {
  return page.addInitScript((motion) => {
    let stage;
    if (motion)
      window.drawTimes = { intro: [], playing: [], still: [], paused: [] };
    const proto = WebGL2RenderingContext.prototype;
    for (const name of [
      "drawElements",
      "drawArrays",
      "drawElementsInstanced",
      "drawArraysInstanced",
    ]) {
      const draw = proto[name];
      proto[name] = function (...args) {
        if (motion) {
          if (!stage && this.canvas.matches?.(".pcbLive canvas:not(.pcbTrace)"))
            stage = {
              canvas: this.canvas,
              root: this.canvas.closest(".pcb3dRoot"),
            };
          if (this.canvas === stage?.canvas) {
            const times = window.drawTimes[stage.root.dataset.motion];
            const time = document.timeline.currentTime;
            if (times && time != null && times.at(-1) !== time)
              times.push(time);
          }
        }
        const probe = window.frameProbe;
        if (probe && this.canvas === probe.canvas) probe.drawn = true;
        return Reflect.apply(draw, this, args);
      };
    }
    window.addEventListener(
      "pointerdown",
      (e) =>
        (window.pointer = {
          pointerId: e.pointerId,
          pointerType: e.pointerType,
        }),
      true,
    );
  }, motion);
}

// Use Chrome's native document timeline for distinct WebGL frames. This
// probe never replaces requestAnimationFrame or advances the camera clock.
async function motionFrameRate() {
  const results = [];
  for (const [width, height, scale, cpuSlowdown] of [
    [1440, 900, 1, 1],
    [390, 844, 3, 4],
    [360, 780, 2, 4],
  ]) {
    const mobile = width <= 850;
    const page = await setup(width, height, { scale });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpuSlowdown });
    await instrumentDraws(page, true);
    await page.goto(studioPath, { waitUntil: "domcontentloaded" });
    await page.locator('.pcbLive [data-motion="intro"]').waitFor();
    await page.locator('.pcbLive [data-motion="still"]').waitFor();
    await byName(page, "Cinematic preview").click();
    await page.waitForFunction(
      () => {
        const { playing } = window.drawTimes;
        return playing.at(-1) - playing[0] >= 12000;
      },
      null,
      { timeout: 24000, polling: 100 },
    );
    const { stats, gpu, overflow } = await ui(page);
    assert.equal(stats.motion, "playing");
    assert.equal(overflow, 0);
    const times = await page.evaluate(() => window.drawTimes);
    for (const name of ["intro", "playing"]) {
      const frames = times[name];
      const duration = frames.at(-1) - frames[0];
      const intervals = frames
        .slice(1)
        .map((t, i) => t - frames[i])
        .sort((a, b) => a - b);
      assert.ok(duration >= (name === "intro" ? 4500 : 12000));
      results.push({
        device: mobile ? "mobile" : "desktop",
        cpuSlowdown,
        browser: browser.version(),
        viewport: page.viewportSize(),
        gpu,
        deviceDpr: scale,
        phase: name === "intro" ? name : "cinematic",
        frames: frames.length,
        elapsedMs: +duration.toFixed(1),
        drawFps: +(((frames.length - 1) * 1000) / duration).toFixed(2),
        p95FrameMs: +intervals[Math.floor(intervals.length * 0.95)].toFixed(2),
        over33ms: intervals.filter((n) => n > 33.5).length,
        worstMs: +intervals.at(-1).toFixed(1),
        worstAtMs: Math.round(
          frames.find((t, i) => i && t - frames[i - 1] === intervals.at(-1)) -
            frames[0],
        ),
      });
    }
    await page.close();
  }
  report("motion-fps", results);
}

// Count distinct animation frames in which the interactive WebGL context
// issued actual draw calls. An idle requestAnimationFrame loop cannot pass.
async function frameRate() {
  const rows = [];
  for (const [width, height, scale, cpuSlowdown] of [
    [1440, 900, 1, 1],
    [1440, 900, 1, 4],
    [390, 844, 3, 4],
    [360, 780, 2, 4],
  ]) {
    const mobile = width <= 850;
    const page = await setup(width, height, { scale });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpuSlowdown });
    await instrumentDraws(page);
    await live(page);
    const before = await ui(page);
    if (!mobile)
      await page.waitForFunction(
        () =>
          document.querySelector(".pcbLive .pcb3dRoot").dataset.mode ===
          "raytraced",
        null,
        { timeout: 25000 },
      );
    const [x, y, w, h] = before.art,
      point = { x: Math.round(x + w / 2), y: Math.round(y + h / 2) };
    if (mobile)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [point],
      });
    else {
      await page.mouse.move(point.x, point.y);
      await page.mouse.down();
    }
    await page.waitForFunction(() => !!window.pointer);
    const after = await ui(page);
    assert.equal(after.stats.mode, "pbr");
    const measurement = await page.evaluate(
      async ({ point, w, h }) => {
        const canvas = document.querySelector(".pcbLive .pcbView canvas");
        const probe = (window.frameProbe = { canvas, drawn: false });
        const frames = [];
        let calls = 0,
          start = 0,
          last = 0;
        await new Promise((resolve) => {
          function move(t) {
            if (!start) start = t;
            const elapsed = t - start;
            if (elapsed > 600) {
              calls++;
              if (probe.drawn) frames.push(t);
            }
            probe.drawn = false;
            if (elapsed > 5600) {
              last = t;
              resolve();
              return;
            }
            canvas.dispatchEvent(
              new PointerEvent("pointermove", {
                ...window.pointer,
                isPrimary: true,
                buttons: 1,
                bubbles: true,
                clientX: point.x + w * 0.19 * Math.sin(elapsed * 0.0024),
                clientY: point.y + h * 0.16 * Math.sin(elapsed * 0.0033),
              }),
            );
            requestAnimationFrame(move);
          }
          requestAnimationFrame(move);
        });
        window.frameProbe = null;
        const intervals = frames
          .slice(1)
          .map((t, i) => t - frames[i])
          .sort((a, b) => a - b);
        const duration = frames.at(-1) - frames[0];
        return {
          frames: frames.length,
          animationFrames: calls,
          elapsedMs: Math.round(last - start - 600),
          drawFps: +(((frames.length - 1) * 1000) / duration).toFixed(2),
          p95FrameMs:
            +intervals[Math.floor(intervals.length * 0.95)].toFixed(2),
          over33ms: intervals.filter((n) => n > 33.5).length,
          canvas: [canvas.width, canvas.height],
          pointer: window.pointer.pointerType,
        };
      },
      { point, w, h },
    );
    if (mobile)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    else await page.mouse.up();
    assert.equal(measurement.pointer, mobile ? "touch" : "mouse");
    assert.ok(measurement.drawFps > 0);
    rows.push({
      device: mobile ? "mobile" : "desktop",
      cpuSlowdown,
      gpu: before.gpu,
      viewport: page.viewportSize(),
      browser: browser.version(),
      deviceDpr: scale,
      renderDpr: (await ui(page)).stats.dpr,
      ...measurement,
    });
    await page.close();
  }
  report("fps", rows);
}

async function crawler() {
  const { parse } = await import("parse5");
  const custom = encodeDesign({
    ...presets[0],
    title: "Summit",
    x: 37,
    y: 82,
    size: 4,
    mask: "Green",
    thin: 1,
    hole: true,
    qr: "shipatoms.com",
  });
  const entries = [];
  for (const [name, code] of [
    ["studio", ""],
    ["conference-badge", "v21"],
    ["custom", custom],
  ]) {
    const path = studioPath + (code ? "/s/" + code : "");
    const result = await fetch(base + path, {
      headers: { "user-agent": "Twitterbot/1.0" },
    });
    assert.equal(result.status, 200);
    const html = await result.text(),
      bytes = Buffer.byteLength(html);
    assert.ok(bytes < 400000);
    const standard = await fetch(base + path, {
      headers: {
        "user-agent":
          "Mozilla/5.0 AppleWebKit/537.36 Chrome/159.0 Safari/537.36",
      },
    });
    const browserHtmlBytes = (await standard.arrayBuffer()).byteLength;
    assert.ok(standard.status === 200 && browserHtmlBytes < 400000);
    const tags = {};
    function visit(el) {
      if (el.tagName === "meta" || el.tagName === "link") {
        const attrs = Object.fromEntries(
          el.attrs.map((a) => [a.name, a.value]),
        );
        if (attrs.rel === "canonical") tags.canonical = attrs.href;
        if (attrs.name || attrs.property)
          tags[attrs.name || attrs.property] = attrs.content;
      }
      for (const child of el.childNodes || []) visit(child);
    }
    visit(parse(html));
    const imagePath = code
      ? "/api/pcb-art-og?code=" + code
      : "/pcb-art/og/studio.png";
    assert.equal(tags["og:image"], "https://shipatoms.com" + imagePath);
    assert.equal(tags["twitter:card"], "summary_large_image");
    assert.equal(tags["twitter:image"], tags["og:image"]);
    assert.equal(tags["og:image:width"], "1200");
    assert.equal(tags["og:image:height"], "630");
    assert.equal(tags["og:url"], "https://shipatoms.com" + path);
    assert.equal(tags.canonical, "https://shipatoms.com" + studioPath);
    if (code) {
      assert.match(tags.robots, /noindex/);
      assert.equal(result.headers.get("x-robots-tag"), "noindex");
      assert.ok(html.includes("Remix this board"));
    }
    const img = await fetch(base + imagePath);
    assert.equal(img.status, 200);
    assert.equal(img.headers.get("content-type"), "image/png");
    const png = Buffer.from(await img.arrayBuffer());
    const dims = await sharp(png).metadata();
    assert.deepEqual(
      [dims.format, dims.width, dims.height],
      ["png", 1200, 630],
    );
    if (code) writeFileSync(output + "/og-" + name + ".png", png);
    entries.push({
      name,
      path,
      bytes,
      browserHtmlBytes,
      ogImage: tags["og:image"],
      twitterCard: tags["twitter:card"],
      title: tags["og:title"],
      robots: tags.robots,
      pngBytes: png.length,
      image: [dims.width, dims.height],
    });
  }
  assert.equal(
    (await fetch(base + "/api/pcb-art-og?code=invalid")).status,
    404,
  );
  const invalid = await fetch(base + studioPath + "/s/invalid", {
    headers: { "user-agent": "Twitterbot/1.0" },
  });
  assert.equal(invalid.status, 404);
  report("metadata", entries);
}

async function getDownload(page, button) {
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 30000 }),
    button.click(),
  ]);
  const file = ".cache/pcb-art-verification/" + download.suggestedFilename();
  mkdirSync(".cache/pcb-art-verification", { recursive: true });
  await download.saveAs(file);
  return readFileSync(file);
}
function requireLocalStorage() {
  assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname));
  assert.notEqual(
    process.env.PCB_ART_SHARES,
    "supabase",
    "Use a local verification server with no external writes",
  );
}
async function workflow() {
  requireLocalStorage();
  const page = await setup(1440, 1000);
  const writes = [];
  page.on("request", (r) => {
    if (
      r.method() === "POST" &&
      r.url().startsWith(base + "/api/pcb-art-design")
    )
      writes.push(r.url());
  });
  await page.addInitScript(() => {
    window.previewFrames = 0;
    const RealWorker = window.Worker;
    window.Worker = class extends RealWorker {
      constructor(...args) {
        super(...args);
        this.addEventListener("message", ({ data }) => {
          if (data?.maps?.[0].normal && data?.maps?.[1].rgb)
            window.previewFrames++;
        });
      }
    };
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (data) => {
        window.testShare = data;
      },
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.testCopy = text;
        },
      },
    });
  });
  const details = () => page.locator(".pcbDetails").innerText();
  await live(page);
  const reportData = {};
  await page.locator(".pcbPreset").nth(1).focus();
  await page.waitForSelector('.pcbPreset:nth-child(2) [data-ready="1"]');
  await page.keyboard.press("Enter");
  await page.mouse.move(8, 8);
  await page.waitForTimeout(340);
  assert.match(await details(), /Luna/);
  await page.keyboard.press("Control+z");
  assert.match(await details(), /Afterglow/);
  await page.keyboard.press("Meta+Shift+z");
  assert.match(await details(), /Luna/);
  await step(page, 2);
  await page.getByLabel("Invert brightness").check();
  await page.getByLabel("Invert brightness").uncheck();
  await page.getByRole("slider", { name: "Mask cutoff" }).press("ArrowRight");
  await cameraAction(page, "Layers");
  await page.locator(".pcbFlat canvas").waitFor();
  assert.match(
    await page.locator(".pcbBottom .pcbBalance").innerText(),
    /Metal/,
  );
  for (const label of ["Copper", "Mask", "Ink", "Drills"]) {
    await byName(page, label).click();
    const front = page.locator(".pcbFlat canvas");
    await page.waitForFunction(
      (label) =>
        document
          .querySelector(".pcbFlat canvas")
          .getAttribute("aria-label")
          .includes(label),
      label,
    );
    assert.match(await front.getAttribute("aria-label"), /^Front/);
    const file = {
      Copper: "F_Cu.gtl",
      Mask: "F_Mask.gts",
      Ink: "F_Silkscreen.gto",
    }[label];
    if (file)
      assert.equal(await page.locator(".pcbLegend span").innerText(), file);
    await byName(page, "Show back layers").click();
    await page.waitForFunction(() =>
      document
        .querySelector(".pcbFlat canvas")
        .getAttribute("aria-label")
        .startsWith("Back"),
    );
    const reverse = {
      Copper: "B_Cu.gbl",
      Mask: "B_Mask.gbs",
      Ink: "Empty layer",
    }[label];
    if (reverse)
      assert.equal(await page.locator(".pcbLegend span").innerText(), reverse);
    await byName(page, "Show front layers").click();
  }
  await byName(page, "All").click();
  await byName(page, "3D").click();
  reportData.films = 8;
  await step(page, 3);
  await page.getByLabel("Board shape").selectOption("0");
  await byName(page, "1.0 mm").click();
  await page.getByLabel("3.2 mm lanyard hole").check();
  await page.getByLabel("Mouse-bite perforations").check();
  await page.getByLabel("Made at ShipAtoms", { exact: false }).check();
  await step(page, 1);
  await page.getByLabel("Title", { exact: true }).fill("NIGHT SKY");
  await page.getByLabel("URL or text").fill("shipatoms.com");
  await page
    .getByRole("slider", { name: "Horizontal", exact: true })
    .press("Home");
  await page.locator(".pcbProblem").waitFor();
  await page
    .getByRole("slider", { name: "Horizontal", exact: true })
    .evaluate((el) => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set;
      setter.call(el, "34");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
  await page.locator(".pcbProblem").waitFor({ state: "detached" });
  await step(page, 2);
  for (const name of [
    "White",
    "Matte Black",
    "Black",
    "Purple",
    "Red",
    "Blue",
    "Green",
  ]) {
    await byName(page, name).click();
    assert.ok((await details()).includes(name));
    await page.waitForTimeout(320);
  }
  await step(page, 3);
  await page.locator(".pcbMetal").nth(1).click();
  await page.waitForTimeout(480);
  assert.match(await details(), /HASL Silver/);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await capture(page, "desktop-finish");
  await byName(page, "View back").click();
  await page.waitForTimeout(190);
  await capture(page, "desktop-rear");
  await byName(page, "Reset view").click();
  await step(page, 5);
  await page.waitForSelector('.pcbProof[data-ready="yes"]');
  assert.match(
    await page.locator(".pcbProof").innerText(),
    /Files match the preview/,
  );

  assert.equal(
    await page.locator(".pcbFab a").getAttribute("href"),
    "https://pcbway.com/g/UEB5kp",
  );
  assert.match(
    await page.locator(".pcbHandoff").innerText(),
    /upload the ZIP on the quote page/,
  );
  const zip = await getDownload(page, byName(page, "Download Gerber ZIP"));
  const files = unzipSync(zip);
  assert.equal(Object.keys(files).length, 9);
  assert.ok(files["B_Silkscreen.gbo"].length > 110);
  assert.match(strFromU8(files["README.txt"]), /Green mask.*HASL/);
  assert.equal(
    strFromU8(files["drill.drl"])
      .split("\n")
      .filter((row) => row.startsWith("X")).length,
    15,
  );
  reportData.zipBytes = zip.length;
  const hash = createHash("sha256").update(zip).digest("hex");
  await page.locator(".pcbExports summary").click();
  await page.locator(".pcbRevision").waitFor();
  const receipt = JSON.parse(
    await getDownload(page, byName(page, "Save receipt")),
  );
  assert.equal(receipt.sha256, hash);
  assert.equal(receipt.byteLength, zip.length);
  assert.equal(receipt.fab, "PCBWay");
  assert.ok(receipt.checks.every((c) => c.status !== "failed"));
  assert.equal(
    receipt.checks.find((c) => c.id === "lettering").status,
    "passed",
  );
  assert.equal(receipt.checks.find((c) => c.id === "slots").status, "skipped");
  reportData.sha256 = hash;
  reportData.checks = receipt.checks.length;
  assert.deepEqual(await getDownload(page, byName(page, "Saved ZIP")), zip);
  await byName(page, "Dismiss message").click();
  await share(page);
  const link = await page
    .getByLabel("Remix link", { exact: true })
    .inputValue();
  const url = new URL(link);
  assert.equal(url.searchParams.get("utm_source"), "copy");
  assert.equal(url.searchParams.get("utm_campaign"), "pcb_art_share");
  const code = url.pathname.split("/").at(-1);
  const d = parseDesign(code);
  assert.ok(
    d.mask === "Green" &&
      d.bites &&
      d.mark &&
      d.qr === "shipatoms.com" &&
      d.thin === 1 &&
      d.title === "NIGHT SKY",
  );
  await byName(page, "Copy link").click();
  assert.equal(await page.evaluate(() => window.testCopy), link);
  await byName(page, "Share via device").click();
  assert.equal(
    new URL(await page.evaluate(() => window.testShare.url)).searchParams.get(
      "utm_source",
    ),
    "web_share",
  );
  const social = await page
    .locator(".pcbSocial a")
    .evaluateAll((links) => links.map((a) => a.href));
  assert.match(new URL(social[0]).searchParams.get("text"), /@ShipAtoms/);
  assert.match(social[1], /linkedin.com/);
  await page.locator(".pcbSocial a").evaluateAll((links) =>
    links.forEach((link) => {
      link.addEventListener("click", (event) => event.preventDefault(), {
        once: true,
      });
      link.click();
    }),
  );
  reportData.previewFrames = await page.evaluate(() => window.previewFrames);
  assert.ok(
    reportData.previewFrames >= 7,
    "edits should use the texture worker",
  );
  assert.equal(writes.length, 0, "ordinary sharing should be stateless");
  await byName(page, "Shorten link").click();
  await page.getByText("Short link ready.", { exact: true }).waitFor();
  const shortened = new URL(
    await page.getByLabel("Remix link", { exact: true }).inputValue(),
  );
  const key = shortened.pathname.split("/").at(-1);
  assert.match(key, /^d-[A-Za-z0-9_-]{22}$/);
  assert.equal(writes.length, 1);
  const stored = await fetch(base + "/api/pcb-art-design?code=" + key);
  assert.equal(stored.status, 200);
  assert.deepEqual(await stored.json(), { code });
  const originalOG = await fetch(base + "/api/pcb-art-og?code=" + code);
  const shortOG = await fetch(base + "/api/pcb-art-og?code=" + key);
  assert.equal(originalOG.status, 200);
  assert.equal(shortOG.status, 200);
  assert.deepEqual(
    Buffer.from(await shortOG.arrayBuffer()),
    Buffer.from(await originalOG.arrayBuffer()),
  );
  reportData.shortDesign = {
    codeLength: key.length,
    explicitSave: true,
    matchingImage: true,
  };
  const png = await getDownload(page, byName(page, "Download high-res PNG"));
  const meta = await sharp(png).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ["png", 2400, 1500]);
  reportData.pngBytes = png.length;
  reportData.png = [meta.width, meta.height];
  writeFileSync(output + "/custom-render.png", png);
  await page.keyboard.press("Escape");
  await page.locator(".pcbSheet").waitFor({ state: "detached" });
  const events = await page.evaluate(() =>
    window.studioEvents.filter((e) => e[1]?.startsWith("studio_")),
  );
  const methods = events
    .filter((e) => e[1] === "studio_share")
    .map((e) => e[2].method);
  assert.ok(
    events.some((e) => e[1] === "studio_export" && e[2].fab === "PCBWay"),
  );
  assert.ok(!JSON.stringify(events).includes(hash));
  for (const method of [
    "native_share",
    "copy_link",
    "shorten_link",
    "x",
    "linkedin",
    "download_png",
  ])
    assert.ok(methods.includes(method));
  assert.ok(!JSON.stringify(events).includes(d.title));
  reportData.shareEvents = methods;
  await page.reload();
  await waitForBoard(page);
  assert.match(await details(), /NIGHT SKY/);
  await step(page, 5);
  await page.locator(".pcbExports summary").click();
  assert.deepEqual(await getDownload(page, byName(page, "Saved ZIP")), zip);
  assert.equal(
    JSON.parse(await getDownload(page, byName(page, "Save receipt"))).id,
    receipt.id,
  );
  reportData.historySurvivedReload = true;
  const fresh = await setup(390, 844, { scale: 2 });
  await live(fresh, shortened.pathname + shortened.search);
  assert.match(await fresh.locator(".pcbDetails").innerText(), /NIGHT SKY/);
  await step(fresh, 1);
  assert.equal(await fresh.getByLabel("URL or text").inputValue(), d.qr);
  await step(fresh, 3);
  assert.equal(
    await fresh.getByLabel("Mouse-bite perforations").isChecked(),
    true,
  );
  assert.equal(
    await fresh.locator('meta[property="og:image"]').getAttribute("content"),
    "https://shipatoms.com/api/pcb-art-og?code=" + key,
  );
  await share(fresh);
  assert.equal(
    await fresh.getByLabel("Remix link", { exact: true }).inputValue(),
    shortened.href,
  );
  assert.equal(await byName(fresh, "Shorten link").count(), 0);
  await fresh.keyboard.press("Escape");
  await live(fresh, url.pathname + url.search);
  assert.match(await fresh.locator(".pcbDetails").innerText(), /NIGHT SKY/);
  await fresh.locator(".pcbRemix").waitFor();
  await capture(fresh, "mobile-shared");
  assert.equal(
    await fresh.evaluate(() => localStorage.getItem("pcb-studio-v2")),
    null,
  );
  await step(fresh, 2);
  await byName(fresh, "Blue").tap();
  await fresh.waitForURL(base + studioPath);
  await byName(fresh, "Undo").tap();
  assert.match(await fresh.locator(".pcbDetails").innerText(), /Green/);
  await byName(fresh, "Redo").tap();
  assert.match(await fresh.locator(".pcbDetails").innerText(), /Blue/);
  await fresh.waitForTimeout(490);
  await fresh.reload();
  await waitForBoard(fresh);
  assert.match(await fresh.locator(".pcbDetails").innerText(), /Blue/);
  await live(fresh, url.pathname);
  assert.match(await fresh.locator(".pcbDetails").innerText(), /Green/);
  await byName(fresh, "Remix this board").tap();
  await fresh.waitForURL(base + studioPath);
  assert.equal(await fresh.locator(".pcbRemix").count(), 0);
  const remix = await fresh.evaluate(() =>
    window.studioEvents.find(
      (e) => e[1] === "studio_share" && e[2].method === "remix",
    ),
  );
  assert.ok(remix);
  assert.ok(!JSON.stringify(remix).includes(code));
  await fresh.close();
  await page.close();
  report("workflow", {
    ...reportData,
    keyboardUndo: true,
    mobileUndo: true,
    autosave: true,
    sharedOriginalIntact: true,
  });
}

async function uploadAndRecover() {
  requireLocalStorage();
  const page = await setup(390, 844, { scale: 2 });
  const writes = [];
  page.on("request", (r) => {
    if (
      r.method() === "POST" &&
      r.url().startsWith(base + "/api/pcb-art-design")
    )
      writes.push(r.url());
  });
  await live(page);
  const input = page.locator('input[type="file"]');
  await input.setInputFiles({
    name: "broken.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid"),
  });
  await page.getByText(/Could not read this image/).waitFor();
  await byName(page, "Dismiss message").tap();
  const chooser = page.waitForEvent("filechooser");
  await page.locator(".pcbUpload").tap();
  await (
    await chooser
  ).setFiles({
    name: "photo.jpg",
    mimeType: "image/jpeg",
    buffer: await sharp("public/pcb-art/cards/business-card-small.webp")
      .jpeg()
      .toBuffer(),
  });
  await page.getByText(/Replace your image/).waitFor();
  await page.locator(prepared).waitFor();
  assert.equal(writes.length, 0);
  const source =
    '<svg xmlns="http://www.w3.org/2000/svg" width="550" height="370"><rect width="100%" height="100%" fill="#000"/><circle cx="275" cy="185" r="148" fill="#b8b8b8"/><circle cx="330" cy="145" r="124" fill="#454545"/><path d="M292 152l25 49 57 8-41 40 10 56-50-27-50 27 10-56-41-40 57-8Z" fill="white"/></svg>';
  await input.setInputFiles({
    name: "moon.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(source),
  });
  await page.getByText(/Replace your image/).waitFor();
  await page.waitForTimeout(370);
  const saved = await page.evaluate(() =>
    localStorage.getItem("pcb-studio-v2"),
  );
  assert.match(saved, /1000x673\./);
  assert.ok(!saved.includes("<svg"));
  assert.equal(writes.length, 0);
  await page.reload();
  await waitForBoard(page);
  await page.getByText(/Replace your image/).waitFor();
  await share(page);
  assert.equal(writes.length, 0);
  await byName(page, "Create remix link").tap();
  const address = page.getByLabel("Remix link", { exact: true });
  await address.waitFor();
  const link = new URL(await address.inputValue()),
    code = link.pathname.split("/").at(-1);
  assert.match(code, /^u-[\w-]{22}$/);
  assert.equal(writes.length, 1);
  const response = await fetch(base + "/api/pcb-art-design?code=" + code);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), saved);
  const image = await fetch(base + "/api/pcb-art-og?code=" + code);
  assert.equal(image.status, 200);
  const png = Buffer.from(await image.arrayBuffer());
  const meta = await sharp(png).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ["png", 1200, 630]);
  writeFileSync(output + "/og-upload.png", png);
  await page.close();
  const fresh = await setup(1024, 840, { motion: "reduce" });
  await live(fresh, link.pathname);
  await fresh.locator(".pcbRemix").waitFor();
  assert.equal(
    await fresh.evaluate(() => localStorage.getItem("pcb-studio-v2")),
    null,
  );
  const og = await fresh
    .locator('meta[property="og:image"]')
    .getAttribute("content");
  assert.equal(og, "https://shipatoms.com/api/pcb-art-og?code=" + code);
  await capture(fresh, "desktop-upload-remix");
  await byName(fresh, "Remix this board").click();
  await fresh.waitForURL(base + studioPath);
  await fresh.waitForTimeout(360);
  assert.equal(
    await fresh.evaluate(() => localStorage.getItem("pcb-studio-v2")),
    saved,
  );
  await fresh.context().setOffline(true);
  await step(fresh, 2);
  await byName(fresh, "Purple").click();
  await fresh
    .locator(".pcbNext")
    .getByText("Offline", { exact: true })
    .waitFor();
  await fresh.waitForTimeout(450);
  const offline = JSON.parse(
    await fresh.evaluate(() => localStorage.getItem("pcb-studio-v2")),
  );
  assert.equal(parseDesign(offline.code).mask, "Purple");
  assert.equal(offline.art, JSON.parse(saved).art);
  await share(fresh);
  await byName(fresh, "Create remix link").click();
  await fresh.getByText(/Could not create a link/).waitFor();
  const download = await getDownload(
    fresh,
    byName(fresh, "Download high-res PNG"),
  );
  assert.equal((await sharp(download).metadata()).width, 2400);
  await fresh.keyboard.press("Escape");
  await fresh.context().setOffline(false);
  await fresh.reload();
  await waitForBoard(fresh);
  assert.match(await fresh.locator(".pcbDetails").innerText(), /Purple/);
  assert.equal(
    await (await fetch(base + "/api/pcb-art-design?code=" + code)).text(),
    saved,
  );
  await fresh.close();
  const fallback = await setup(320, 680, { fallback: true });
  await fallback.goto(studioPath);
  await fallback.locator(prepared).waitFor();
  await fallback.locator(".pcbLive .pcb3dRoot").tap();
  await fallback.locator(".pcbFallback").waitFor();
  await fallback.locator(".pcbFlat canvas").waitFor();
  const failMetrics = await capture(fallback, "mobile-fallback");
  assert.equal(await fallback.locator(".pcbCamera").count(), 0);
  const bounds = await fallback.locator(".pcbFlat canvas").boundingBox();
  assert.ok(
    bounds.y >= failMetrics.art[1] &&
      bounds.y + bounds.height <= failMetrics.art[1] + failMetrics.art[3] + 1,
  );
  await share(fallback);
  const flat = await getDownload(fallback, byName(fallback, "Download 2D PNG"));
  assert.equal((await sharp(flat).metadata()).width, 2400);
  await fallback.close();
  report("upload", {
    imageWidth: 1000,
    savedBytes: saved.length,
    explicitShare: true,
    shortCodeLength: code.length,
    offlineEditing: true,
    offlineDownload: true,
    originalUnchanged: true,
    webglFallback: true,
  });
}

async function responsive() {
  const results = [],
    issues = [];
  for (const theme of ["light", "dark"])
    for (const [width, height] of [
      [320, 568],
      [320, 680],
      [390, 844],
      [768, 1024],
      [1024, 840],
      [1440, 1000],
    ]) {
      const page = await setup(width, height, { theme, motion: "reduce" });
      await live(page);
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        theme,
      );
      assert.equal((await ui(page)).stats.mode, "pbr");
      const item = { width, height, theme, steps: [], share: 0 };
      const key = height === 568 ? "320-short" : String(width);
      if (width === 390 || width === 1440)
        await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
      async function audit(panel) {
        if (![390, 1440].includes(width)) return;
        const selector = panel === "sheet" ? ".pcbSheet" : ".pcbApp";
        const checks = await page.evaluate(async (selector) => {
          const result = await window.axe.run(selector, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
            },
          });
          return result.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.map((n) => [n.target, n.failureSummary]),
          }));
        }, selector);
        if (checks.length) issues.push({ width, theme, panel, checks });
      }
      for (const i of [0, 1, 2, 3, 4, 5]) {
        await step(page, i);
        if (i === 3) await page.getByLabel("Board shape").selectOption("1");
        if (i === 5) {
          await page.waitForSelector('.pcbProof[data-ready="yes"]');

          await page.locator(".pcbWarnings summary").click();
          await page.locator(".pcbResults summary").click();
        }
        await page.waitForTimeout(110);
        const numbers = await page.evaluate(() => {
          const target = document.querySelector(".pcbPanel");
          const controls = [
            ...document.querySelectorAll(
              ".pcbApp button, .pcbApp select, .pcbApp summary,.pcbApp a,.pcbApp .pcbSwitch",
            ),
          ];
          const short = controls
            .filter(
              (el) =>
                el.getBoundingClientRect().height > 0 &&
                el.getBoundingClientRect().height < 43.95,
            )
            .map((el) => [
              el.getAttribute("aria-label") ||
                el.textContent.trim().slice(0, 24),
              el.getBoundingClientRect().height,
            ]);
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            inspector: target.scrollWidth - target.clientWidth,
            short,
          };
        });
        if (i === 3) {
          const switches = await page
            .locator(".pcbSwitch input")
            .evaluateAll((inputs) =>
              inputs.map((input) => {
                const box = input.getBoundingClientRect();
                const track = getComputedStyle(input, "::before");
                return {
                  checked: input.checked,
                  hit: [box.width, box.height],
                  track: [parseFloat(track.width), parseFloat(track.height)],
                  color: track.backgroundColor,
                  thumb: parseFloat(getComputedStyle(input, "::after").left),
                };
              }),
            );
          const on = switches.find((toggle) => toggle.checked);
          const off = switches.find((toggle) => !toggle.checked);
          assert.ok(
            on && off && on.color !== off.color && on.thumb > off.thumb,
          );
          assert.ok(
            switches.every(
              (toggle) =>
                Math.min(...toggle.hit) >= 44 &&
                toggle.track[0] > toggle.track[1] &&
                toggle.track[1] >= 22 &&
                toggle.color !== "rgba(0, 0, 0, 0)",
            ),
          );
          item.switches = [on, off];
        }
        item.steps.push(numbers);
        if (numbers.overflow || numbers.inspector > 1 || numbers.short.length)
          console.log("Layout", width, theme, i, numbers);
        await audit(i);
        if (
          width === 320 ||
          width === 1024 ||
          (width === 390 && theme === "dark")
        ) {
          await page.evaluate(() =>
            document
              .querySelector(".pcbApp")
              .scrollIntoView({ block: "start", behavior: "instant" }),
          );
          await page.screenshot({
            path: output + "/layout-" + key + "-" + theme + "-" + i + ".png",
            animations: "disabled",
          });
        }
      }
      await cameraAction(page, "Layers");
      await page.locator(".pcbFilms").waitFor();
      await byName(page, "Mask").click();
      await byName(page, "Show back layers").click();
      await page.locator('.pcbFlat canvas[aria-label^="Back"]').waitFor();
      item.films = await page.evaluate(() => {
        const controls = [...document.querySelectorAll(".pcbFilms button")].map(
          (el) => el.getBoundingClientRect(),
        );
        return {
          min: Math.min(...controls.map((el) => Math.min(el.width, el.height))),
          inside: controls.every((el) => el.x >= 0 && el.right <= innerWidth),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      await audit("films");
      if (width <= 390) {
        await page.screenshot({
          path: output + "/layers-" + key + "-" + theme + ".png",
          animations: "disabled",
        });
      }
      await byName(page, "3D").click();
      await share(page);
      item.share = await page
        .locator(".pcbSheet")
        .evaluate((el) => el.scrollWidth - el.clientWidth);
      await audit("sheet");
      await page.keyboard.press("Escape");
      await page.locator(".pcbSheet").waitFor({ state: "detached" });
      if (width <= 390) {
        await step(page, 1);
        await page.getByLabel("Title", { exact: true }).fill("A".repeat(79));
        await page.locator(".pcbProblem").waitFor();
        await page.locator(prepared).waitFor();
        item.longTitle = (await ui(page)).overflow;
        await page.evaluate(() => {
          const panel = document.querySelector(".pcbScroll");
          panel.scrollTop = panel.scrollHeight;
        });
        await page.waitForTimeout(150);
        item.deep = await page.evaluate(() => {
          const box = (s) => document.querySelector(s).getBoundingClientRect();
          const header = box("body>header"),
            stage = box(".pcbStage"),
            steps = box(".pcbSteps"),
            body = box(".pcbScroll"),
            last = box(".pcbGuideJump");
          return {
            above: Math.round(stage.top - header.bottom),
            below: Math.round(steps.top - body.bottom),
            usableHeight: Math.round(body.height),
            lastVisible:
              last.top >= body.top &&
              last.bottom <= steps.top + 1 &&
              window.scrollY === 0,
          };
        });
        await page.screenshot({
          path: output + "/scrolled-" + key + "-" + theme + ".png",
          animations: "disabled",
        });
      }
      results.push(item);
      await page.close();
    }
  report("responsive", { results, issues });
  for (const it of results) {
    for (const view of it.steps) {
      assert.equal(view.overflow, 0);
      assert.ok(view.inspector <= 1);
      assert.deepEqual(view.short, []);
    }
    assert.ok(
      it.films.inside && it.films.min >= 43.95 && it.films.overflow === 0,
      JSON.stringify(it.films),
    );
    assert.equal(it.share, 0);
    assert.equal(it.longTitle ?? 0, 0);
    if (it.deep) {
      assert.ok(
        Math.abs(it.deep.above) <= 1 && Math.abs(it.deep.below) <= 1,
        JSON.stringify(it.deep),
      );
      assert.ok(
        it.deep.usableHeight > 170 && it.deep.lastVisible,
        JSON.stringify(it.deep),
      );
    }
  }
  assert.deepEqual(issues, []);
}

async function materials() {
  const results = {};
  for (const [w, h] of [
    [1366, 768],
    [1280, 720],
  ]) {
    const page = await setup(w, h, { motion: "reduce" });
    await live(page);
    const key = "laptop-" + w;
    const size = (results[key] = await capture(page, key));
    assert.ok(size.stage[1] + size.stage[3] <= h, JSON.stringify(size.stage));
    await page.close();
  }
  const phone = await setup(390, 844, { scale: 3 });
  await phone.goto(studioPath);
  await phone.locator(prepared).waitFor();
  await phone.locator(".pcbLive .pcbPoster").evaluate((img) => img.decode());
  await phone.evaluate(() => document.fonts.ready);
  assert.equal(await phone.locator(".pcbLive canvas").count(), 0);
  const poster = await capture(phone, "mobile-poster");
  await waitForBoard(phone);
  const active = await capture(phone, "mobile-pbr");
  assert.deepEqual(poster.art, active.art);
  assert.deepEqual(poster.steps, active.steps);
  results.poster = { deferred: true, sameBounds: true };
  await phone.close();

  const page = await setup(1440, 1000);
  await live(page);
  const first = page.locator(".pcbPreset").nth(1);
  await first.hover();
  await first.locator('[data-ready="1"]').waitFor();
  await page.mouse.move(0, 0);
  await first.locator(".pcbPoster").waitFor();
  assert.equal(await first.locator("canvas").count(), 0);
  results.hoverRelease = true;
  await step(page, 3);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const stage = page.locator(".pcbViewport");
  const samples = [];
  for (const [i, metal] of ["gold", "silver"].entries()) {
    await step(page, 3);
    await page.locator(".pcbMetal").nth(i).click();
    await step(page, 2);
    for (const name of [
      "Black",
      "Matte Black",
      "White",
      "Green",
      "Blue",
      "Red",
      "Purple",
    ]) {
      await byName(page, name).click();
      await page.locator(prepared).waitFor();
      await page.waitForTimeout(380);
      assert.equal(
        await byName(page, name).getAttribute("aria-pressed"),
        "true",
      );
      const key =
        "material-" + name.toLowerCase().replaceAll(" ", "-") + "-" + metal;
      const shot = await stage.screenshot({
        path: output + "/" + key + ".png",
      });
      const { channels } = await sharp(shot).stats();
      assert.ok(
        channels[0].stdev > 10 && channels[1].stdev > 10,
        "blank preview " + key,
      );
      samples.push({ name, metal, file: key + ".png", bytes: shot.byteLength });
    }
  }
  results.finishes = samples;
  await page.waitForFunction(
    () =>
      document.querySelector(".pcbLive .pcb3dRoot").dataset.mode ===
      "raytraced",
    null,
    { timeout: 25000 },
  );
  await byName(page, "Zoom in").click();
  assert.equal((await ui(page)).stats.mode, "pbr");
  await byName(page, "Reset view").click();
  await page.waitForFunction(
    () =>
      document.querySelector(".pcbLive .pcb3dRoot").dataset.mode ===
      "raytracing",
    null,
    { timeout: 12000 },
  );
  await page.locator(".pcbLive .pcbTrace").evaluate((canvas) => {
    const gl = canvas.getContext("webgl2");
    gl.getExtension("WEBGL_lose_context").loseContext();
  });
  await page.waitForFunction(
    () => document.querySelector(".pcbLive .pcb3dRoot").dataset.mode === "pbr",
  );
  await page.locator(ready).waitFor();
  await page
    .locator(".pcbLive .pcbView canvas")
    .first()
    .evaluate((canvas) => {
      const gl = canvas.getContext("webgl2");
      gl.getExtension("WEBGL_lose_context").loseContext();
    });
  await page.locator(".pcbFallback").waitFor();
  await page.locator(".pcbFlat canvas").waitFor();
  await byName(page, "Retry").click();
  await waitForBoard(page);
  assert.match(
    await page.locator(".pcbDetails").innerText(),
    /Purple.*HASL Silver/,
  );
  assert.equal(await page.locator(".pcbFallback").count(), 0);
  results.recoveredWebGL = true;
  await page.close();
  report("materials", results);
}

async function storageFailure() {
  const page = await setup(320, 568, { motion: "reduce" });
  await page.addInitScript(() => {
    const nativeSet = Storage.prototype.setItem;
    window.canSave = false;
    Storage.prototype.setItem = function (key, value) {
      if (!window.canSave && key === "pcb-studio-v2")
        throw new DOMException("Draft quota reached", "QuotaExceededError");
      return nativeSet.call(this, key, value);
    };
  });
  await live(page);
  await page.locator('.pcbSaved[title="Unsaved"]').waitFor();
  await page.getByText(/Autosave is unavailable/).waitFor();
  await capture(page, "mobile-storage-denied");
  await byName(page, "Dismiss message").tap();
  await step(page, 2);
  await byName(page, "Red").tap();
  await page.locator('.pcbSaved[title="Unsaved"]').waitFor();
  assert.equal(await page.locator(".pcbMessage").count(), 0);
  await share(page);
  const png = await getDownload(page, byName(page, "Download high-res PNG"));
  assert.equal((await sharp(png).metadata()).width, 2400);
  await page.keyboard.press("Escape");
  await page.evaluate(() => {
    window.canSave = true;
  });
  await step(page, 2);
  await byName(page, "White").tap();
  await page.locator('.pcbSaved[title="Saved on device"]').waitFor();
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("pcb-studio-v2")),
  );
  assert.equal(parseDesign(saved.code).mask, "White");
  await page.close();
  report("storage", { deniedWarning: true, canExport: true, recovered: true });
}

async function fabrication() {
  requireLocalStorage();
  const rows = [];
  const page = await setup(1440, 1000, { motion: "reduce" });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (value) => {
          window.settings = value;
        },
      },
    });
  });
  await live(page);
  await step(page, 5);
  const choose = (name) =>
    page.locator(".pcbRates button").filter({ hasText: name }).click();
  const wait = (state) =>
    page.waitForSelector('.pcbProof[data-ready="' + state + '"]');
  const review = async (state) => {
    await wait(state);
    const count = await page.locator("[data-check]").count();
    assert.equal(count, 30);
    assert.equal(
      await byName(page, "Download Gerber ZIP").isEnabled(),
      state === "yes",
    );
    assert.equal(
      !!(await byName(page, "Copy fab settings").count()),
      state === "yes",
    );
  };
  await review("yes");
  await page.locator(".pcbWarnings summary").click();
  assert.match(await page.locator(".pcbWarnings").innerText(), /slivers/);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await capture(page, "desktop-checked");

  await choose("Elecrow");
  await review("no");
  assert.ok(
    await page.locator("[data-check=edge][data-status=failed]").count(),
  );
  assert.equal(await page.locator(".pcbFab a").count(), 0);
  await byName(page, "Apply wide margins").click();
  await review("yes");
  await byName(page, "Undo").click();
  await review("no");
  await byName(page, "Redo").click();
  await review("yes");
  await choose("OSH Park");
  await review("no");
  assert.equal(
    await page.locator('[data-check="hash"]').getAttribute("data-status"),
    "skipped",
  );
  assert.equal(
    await page.locator('[data-check="F_Cu.gtl"]').getAttribute("data-status"),
    "skipped",
  );
  await byName(page, "Use purple, 1.6 mm and gold").click();
  await review("yes");
  assert.match(await page.locator(".pcbDetails").innerText(), /Purple/);
  await step(page, 0);
  await page.locator(".pcbPreset").nth(1).click();
  await step(page, 5);
  await review("yes");

  for (const fab of ["PCBWay", "Elecrow", "JLCPCB", "OSH Park"]) {
    await choose(fab);
    await review("yes");
    const order = await page.locator(".pcbHandoff").innerText();
    const assumptions = await page.locator(".pcbAssumptions").textContent();
    assert.match(assumptions, /per square inch/);
    assert.match(assumptions, /shipping/);
    assert.match(await page.locator(".pcbRates").innerText(), /\$110\.44/);
    await byName(page, "Copy fab settings").click();
    const settings = await page.evaluate(() => window.settings);
    assert.ok(settings.endsWith(" / " + fab));
    const anchors = page.locator(".pcbFab a");
    const partner = fab === "PCBWay" || fab === "Elecrow";
    assert.equal(await anchors.count(), Number(fab !== "OSH Park"));
    if (fab !== "OSH Park") {
      const url = new URL(await anchors.getAttribute("href"));
      assert.equal(
        await anchors.getAttribute("rel"),
        partner ? "sponsored nofollow noopener" : "noopener noreferrer",
      );
      if (fab === "PCBWay") {
        assert.equal(url.href, "https://pcbway.com/g/UEB5kp");
        assert.match(order, /upload the ZIP on the quote page/);
      } else if (fab === "JLCPCB") {
        assert.equal(url.href, "https://cart.jlcpcb.com/quote");
      } else {
        assert.equal(url.hostname, "www.awin1.com");
        assert.equal(url.searchParams.get("awinmid"), "82721");
        assert.equal(url.searchParams.get("awinaffid"), "3208103");
        assert.equal(
          url.searchParams.get("ued"),
          "https://www.elecrow.com/pcb-manufacturing.html",
        );
      }
      await anchors.evaluate((a) =>
        a.addEventListener("click", (e) => e.preventDefault(), { once: true }),
      );
    }
    const zip = await getDownload(
      page,
      fab === "OSH Park" ? byName(page, "Download Gerber ZIP") : anchors,
    );
    if (fab !== "OSH Park") {
      assert.ok(
        await page.evaluate(
          (fab) =>
            window.studioEvents.some(
              (e) => e[1] === "studio_order_click" && e[2].fab === fab,
            ),
          fab,
        ),
      );
    }
    const files = unzipSync(zip);
    assert.ok(strFromU8(files["README.txt"]).startsWith(settings + "\n"));
    const routed = fab === "JLCPCB" || fab === "Elecrow";
    assert.equal(strFromU8(files["drill.drl"]).includes("G85"), !routed);
    assert.equal(
      strFromU8(files["Edge_Cuts.gm1"]).match(/D02\*/g).length,
      routed ? 2 : 1,
    );
    const sha256 = createHash("sha256").update(zip).digest("hex");
    await page
      .locator(".pcbRevision")
      .first()
      .filter({ hasText: sha256 })
      .waitFor({ state: "attached" });
    await byName(page, "Dismiss message").click();
    rows.push({
      fab,
      partner,
      slot: routed ? "Edge_Cuts.gm1" : "G85",
      sha256,
      bytes: zip.length,
      checks: await page.locator(".pcbTally").innerText(),
    });
  }
  assert.equal(new Set(rows.map((r) => r.sha256)).size, 4);
  assert.equal(await page.locator(".pcbRevision").count(), 4);
  await page.locator(".pcbExports summary").click();
  for (const [i, row] of rows.toReversed().entries()) {
    const receipt = JSON.parse(
      await getDownload(page, byName(page, "Save receipt").nth(i)),
    );
    assert.equal(receipt.sha256, row.sha256);
    assert.equal(receipt.fab, row.fab);
    const bytes = await getDownload(page, byName(page, "Saved ZIP").nth(i));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), row.sha256);
  }
  // Simulate damage in this isolated, disposable browser context.
  await page.evaluate(
    (hash) =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open("shipatoms-pcb-exports");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const database = open.result;
          const tx = database.transaction("archives", "readwrite");
          tx.objectStore("archives").put(new Blob(["bad data"]), hash);
          tx.oncomplete = () => {
            database.close();
            resolve();
          };
          tx.onabort = () => reject(tx.error);
        };
      }),
    rows.at(-1).sha256,
  );
  await byName(page, "Saved ZIP").first().click();
  await page.getByText(/saved ZIP is missing or its hash changed/).waitFor();
  await choose("Elecrow");
  await choose("JLCPCB");
  await choose("PCBWay");
  await review("yes");
  assert.equal(
    await page.locator(`.pcbRates button[aria-pressed=true] span`).innerText(),
    "PCBWay",
  );
  assert.match(await page.locator(".pcbHandoff").innerText(), /Instant Quote/);
  const latest = await getDownload(page, byName(page, "Download Gerber ZIP"));
  assert.equal(
    createHash("sha256").update(latest).digest("hex"),
    rows[0].sha256,
  );
  await page.close();

  const denied = await setup(390, 844, { motion: "reduce" });
  await denied.addInitScript(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === "archives" && !window.allowArchive)
        throw new DOMException("No quota", "QuotaExceededError");
      return original.apply(this, args);
    };
  });
  await live(denied);
  await step(denied, 5);
  await denied.waitForSelector('.pcbProof[data-ready="yes"]');
  const zip = await getDownload(denied, byName(denied, "Download Gerber ZIP"));
  await denied.locator(".pcbUnsaved").waitFor();
  const receipt = JSON.parse(
    await getDownload(denied, byName(denied, "Save receipt")),
  );
  assert.equal(receipt.sha256, createHash("sha256").update(zip).digest("hex"));
  assert.equal((await ui(denied)).overflow, 0);
  await denied.evaluate(() => {
    window.allowArchive = true;
  });
  await getDownload(denied, byName(denied, "Download Gerber ZIP"));
  await denied.locator(".pcbUnsaved").waitFor({ state: "detached" });
  await denied.locator(".pcbExports summary").click();
  await denied.locator(".pcbRevision").waitFor();
  assert.equal(await denied.locator(".pcbRevision").count(), 1);
  await byName(denied, "Dismiss message").click();
  await denied
    .locator(".pcbRevision")
    .evaluate((el) => el.scrollIntoView({ block: "end", behavior: "instant" }));
  await capture(denied, "mobile-receipt");
  await denied.close();

  const interrupted = await setup(390, 844, { motion: "reduce" });
  await live(interrupted);
  await interrupted.evaluate(() => {
    const WorkerConstructor = window.Worker;
    window.Worker = class extends WorkerConstructor {
      constructor(...args) {
        if (!window.allowWorker) throw new Error("Unavailable worker");
        super(...args);
      }
    };
  });
  await step(interrupted, 5);
  await interrupted.waitForSelector('.pcbProof[data-ready="no"]');
  assert.equal(
    await interrupted.locator('[data-status="skipped"]').count(),
    30,
  );
  assert.equal(
    await byName(interrupted, "Download Gerber ZIP").isDisabled(),
    true,
  );
  await interrupted.evaluate(() => {
    window.allowWorker = true;
  });
  await byName(interrupted, "Retry checks").click();
  await interrupted.waitForSelector('.pcbProof[data-ready="yes"]');
  await interrupted.close();
  report("fabrication", {
    rows,
    workerRecovery: true,
    corruptHistoryBlocked: true,
    quotaFallback: true,
    atomicStorage: true,
    undoMargins: true,
    profileSwitch: true,
  });
}

async function denseExport() {
  requireLocalStorage();
  const page = await setup(390, 844, { motion: "reduce", scale: 3 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  page.setDefaultTimeout(65000);
  const uploads = [];
  page.on("request", (r) => {
    if (r.method() === "POST") uploads.push(r.url());
  });
  await live(page);
  await page.locator(".pcbPreset").nth(3).tap();
  let seed = 173;
  const pixels = Buffer.alloc(1_000_000);
  for (let i = 0; i < pixels.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    pixels[i] = seed >>> 24;
  }
  const image = await sharp(pixels, {
    raw: { width: 1000, height: 1000, channels: 1 },
  })
    .png()
    .toBuffer();
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: "grain.png", mimeType: "image/png", buffer: image });
  await page.getByText(/Replace your image/).waitFor();
  await step(page, 3);
  for (const name of ["Width", "Height"])
    await page.getByRole("slider", { name }).press("End");
  await page.locator(prepared).waitFor();
  assert.match(await page.locator(".pcbDetails").innerText(), /200 × 200/);
  const start = Date.now();
  await step(page, 5);
  await page.waitForSelector('.pcbProof:not([data-ready="pending"])');
  assert.equal(
    await page.locator(".pcbProof").getAttribute("data-ready"),
    "yes",
    await page.locator(".pcbProof").innerText(),
  );
  const verifyMs = Date.now() - start;
  const zip = await getDownload(page, byName(page, "Download Gerber ZIP"));
  const files = unzipSync(zip);
  const flashes = (strFromU8(files["F_Cu.gtl"]).match(/D03\*/g) ?? []).length;
  assert.ok(flashes > 200000);
  await page.locator(".pcbExports summary").click();
  const receipt = JSON.parse(
    await getDownload(page, byName(page, "Save receipt")),
  );
  assert.equal(receipt.sha256, createHash("sha256").update(zip).digest("hex"));
  assert.equal(receipt.checks.filter((c) => c.status === "failed").length, 0);
  assert.deepEqual(uploads, []);
  assert.equal((await ui(page)).overflow, 0);
  report("dense", {
    cpuSlowdown: 4,
    inputPixels: pixels.length,
    dimensions: "200 × 200 mm",
    flashes,
    verifyMs,
    bytes: zip.length,
    sha256: receipt.sha256,
    uploads: 0,
  });
  await page.close();
}

// Capture the four handoff images at their stated pixel sizes. Keep the
// gallery's separate high-DPR phone shots for detailed visual inspection.
async function deliveryShots() {
  const dir = output + "/handoff";
  mkdirSync(dir, { recursive: true });
  const results = [];
  for (const [key, width, height, design] of [
    ["mobile", 390, 844, 2],
    ["desktop", 1440, 1152, 0],
    ["remix", 1440, 1240, 4],
  ]) {
    const page = await setup(width, height, { scale: width === 390 ? 3 : 1 });
    const shared = key === "remix";
    const path = shared ? studioPath + "/s/v2" + design : studioPath;
    await live(page, path);
    if (shared) {
      await byName(page, "Remix this board").waitFor();
      assert.equal(
        await page.evaluate(() => localStorage.getItem("pcb-studio-v2")),
        null,
      );
    } else if (design) {
      await page.locator(".pcbPreset").nth(design).tap();
      await page
        .locator('.pcbPreset[aria-pressed="true"]')
        .filter({ hasText: samples[presets[design].sample] })
        .waitFor();
      await page.locator(prepared).waitFor();
      await page.waitForTimeout(580);
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    if (width > 850) {
      await page.waitForFunction(
        () =>
          document.querySelector(".pcbLive .pcb3dRoot")?.dataset.mode ===
          "raytraced",
        undefined,
        { timeout: 30000 },
      );
      await page.waitForTimeout(350);
    }
    const layout = await ui(page);
    assert.equal(layout.overflow, 0);
    assert.ok(layout.stage[1] + layout.stage[3] <= height);
    const png = await page.screenshot({
      path: dir + "/" + key + ".png",
      scale: "css",
      animations: "disabled",
    });
    const meta = await sharp(png).metadata();
    assert.deepEqual([meta.width, meta.height], [width, height]);
    results.push({
      key,
      path,
      width,
      height,
      renderer: layout.stats.mode,
      sha256: createHash("sha256").update(png).digest("hex"),
    });
    await page.close();
  }
  const path = "/api/pcb-art-og?code=v21";
  const response = await fetch(base + path);
  assert.equal(response.status, 200);
  const png = Buffer.from(await response.arrayBuffer());
  const meta = await sharp(png).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ["png", 1200, 630]);
  writeFileSync(dir + "/og.png", png);
  results.push({
    key: "og",
    path,
    width: meta.width,
    height: meta.height,
    sha256: createHash("sha256").update(png).digest("hex"),
  });
  report("handoff", results);
}

// Exercise public controls with real mouse, touch and keyboard input. No
// screenshot clock is installed for the motion or frame-rate checks.
async function checkMotion() {
  const rows = [];
  for (const [w, h] of [
    [1440, 1152],
    [390, 844],
  ]) {
    const mobile = w === 390;
    const page = await setup(w, h, { scale: mobile ? 3 : 1 });
    const root = page.locator(".pcbLive .pcb3dRoot");
    const canvas = root.locator("canvas").first();
    const timeline = page.getByRole("slider", { name: "Cinematic timeline" });
    const invoke = (label) => cameraAction(page, label);
    const mode = (m) =>
      page.locator('.pcbLive [data-motion="' + m + '"]').waitFor();
    const time = async () => Number(await timeline.inputValue());
    const draws = async () =>
      page.evaluate(() =>
        Object.values(window.drawTimes).reduce(
          (count, n) => count + n.length,
          0,
        ),
      );
    const stopped = async () => {
      await page.waitForTimeout(160);
      const start = await draws();
      await page.waitForTimeout(380);
      assert.equal(
        await draws(),
        start,
        "hidden or paused viewer kept rendering",
      );
    };
    const nativeTouch = async () => {
      if (mobile) await canvas.tap();
      else await canvas.click();
    };
    await instrumentDraws(page, true);
    await page.goto(studioPath, { waitUntil: "domcontentloaded" });
    await mode("intro");
    await nativeTouch();
    await mode("still");
    await stopped();
    await invoke("Cinematic preview");
    await mode("playing");
    await page.waitForFunction(
      () => document.querySelector(".pcbTransport input")?.valueAsNumber > 0.15,
    );
    await invoke("Pause cinematic preview");
    await mode("paused");
    await stopped();
    const bounds = await timeline.boundingBox();
    assert.ok(bounds.width >= 44 && bounds.height >= 44);
    const point = {
      x: bounds.x + bounds.width * 0.38,
      y: bounds.y + bounds.height / 2,
    };
    if (mobile) await page.touchscreen.tap(point.x, point.y);
    else await page.mouse.click(point.x, point.y);
    const seek = await time();
    assert.ok(
      seek > 4 && seek < 5,
      "expected first close pass after scrubbing, got " + seek,
    );
    assert.ok(await root.evaluate((el) => el.hasAttribute("data-detail")));
    await timeline.press("ArrowRight");
    assert.equal(await time(), +(seek + 0.01).toFixed(2));
    await page.mouse.move(0, 0);
    // Keep the keyboard focus ring on the transport outside the sample.
    const image = async () => {
      const { x, y, width, height } = await canvas.boundingBox();
      return page.screenshot({
        scale: "css",
        clip: {
          x: x + 25,
          y: y + 25,
          width: width - 50,
          height: height - 50,
        },
      });
    };
    await stopped();
    const paused = await image();
    await share(page);
    const shareTime = Number(
      await page.locator(".pcbTransport input").inputValue(),
    );
    const png = await getDownload(page, byName(page, "Download high-res PNG"));
    const meta = await sharp(png).metadata();
    assert.deepEqual([meta.width, meta.height], [2400, 1500]);
    await invoke("Close share dialog");
    await mode("paused");
    await page.mouse.move(0, 0);
    await stopped();
    assert.equal(await time(), shareTime);
    assert.ok(
      (await image()).equals(paused),
      "share changed the selected shot",
    );

    await invoke("Play cinematic preview");
    await mode("playing");
    await root.evaluate((el) => {
      el.style.transform = "translateY(-400vh)";
    });
    await stopped();
    const offscreen = await time();
    await root.evaluate((el) => {
      el.style.transform = "";
    });
    await page.waitForFunction(
      (t) => document.querySelector(".pcbTransport input").valueAsNumber > t,
      offscreen,
    );
    assert.ok(
      (await time()) - offscreen < 0.25,
      "resuming skipped hidden time",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mode("paused");
    await stopped();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await mode("paused");
    await invoke("Play cinematic preview");
    await nativeTouch();
    await mode("still");
    await stopped();
    await invoke("Reset view");
    await invoke("Cinematic preview");
    await invoke("Layers");
    await page.locator(".pcbFlat canvas").waitFor();
    await invoke("3D");
    await mode("still");
    await invoke("Cinematic preview");
    await page.keyboard.press("Escape");
    await mode("still");
    await page.waitForFunction(
      () =>
        document.activeElement?.getAttribute("aria-label") ===
        "Cinematic preview",
    );
    await invoke("Cinematic preview");
    if (mobile) await step(page, 0);
    await page.locator(".pcbPreset").nth(1).click();
    await mode("still");
    await page.locator(prepared).waitFor();
    assert.equal((await ui(page)).overflow, 0);
    rows.push({
      width: w,
      input: mobile ? "touch" : "mouse",
      seek,
      offscreen,
      pngBytes: png.length,
    });
    await page.close();
  }

  // Touch before import must cancel the queued intro. Reduced motion keeps
  // the poster until activation and opens the film stopped at its first frame.
  for (const motion of ["reduce", "no-preference"]) {
    const page = await setup(320, 568, { motion });
    await page.goto(studioPath, { waitUntil: "domcontentloaded" });
    await page.locator(prepared).waitFor();
    if (motion === "reduce") await page.waitForTimeout(2700);
    assert.equal(await page.locator(".pcbLive canvas").count(), 0);
    await page.locator(".pcbLive .pcb3dRoot").tap();
    await page.locator('.pcbLive [data-motion="still"]').waitFor();
    await byName(page, "Cinematic preview").tap();
    const state = motion === "reduce" ? "paused" : "playing";
    await page.locator('.pcbLive [data-motion="' + state + '"]').waitFor();
    if (motion === "reduce") {
      await page.waitForTimeout(350);
      assert.equal(await page.locator(".pcbTransport input").inputValue(), "0");
      await byName(page, "Play cinematic preview").tap();
      await page.locator('.pcbLive [data-motion="playing"]').waitFor();
    }
    assert.equal((await ui(page)).overflow, 0);
    await byName(page, "Done").tap();
    await page.locator('.pcbLive [data-motion="still"]').waitFor();
    rows.push({ width: 320, motion, initial: "still", cinematic: state });
    await page.close();
  }
  report("motion-controls", rows);
}

// Main runner.
try {
  if (process.argv.includes("--motion-fps")) await motionFrameRate();
  else if (process.argv.includes("--motion")) await checkMotion();
  else if (process.argv.includes("--fps")) await frameRate();
  else if (process.argv.includes("--delivery")) await deliveryShots();
  else if (process.argv.includes("--dense")) await denseExport();
  else if (process.argv.includes("--fabrication")) await fabrication();
  else if (process.argv.includes("--materials")) await materials();
  else if (process.argv.includes("--storage")) await storageFailure();
  else if (process.argv.includes("--responsive")) await responsive();
  else if (process.argv.includes("--upload")) await uploadAndRecover();
  else if (process.argv.includes("--workflow")) await workflow();
  else if (process.argv.includes("--meta")) await crawler();
  else await gallery();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
