// Run against next start. Use --before on the original build for the comparison,
// or --webkit for a second browser engine. The touch traces use Chromium CDP.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium, webkit } from "playwright";
import sharp from "sharp";

const baseURL = process.env.BASE || "http://127.0.0.1:3598";
const before = process.argv.includes("--before");
const safari = process.argv.includes("--webkit");
const folder = process.env.PCB_EVIDENCE || "verification/pcb-art-mobile";
const output = folder + "/" + (before ? "before" : safari ? "webkit" : "after");
const path = "/tools/pcb-art-studio";
const sizes = {
  desktop: [1440, 900],
  "small-portrait": [320, 568],
  "compact-portrait": [375, 844],
  "iphone-portrait": [390, 844],
  "max-portrait": [430, 932],
  "android-portrait": [360, 780],
  "small-landscape": [568, 320],
  "compact-landscape": [844, 375],
  "iphone-landscape": [844, 390],
  "max-landscape": [932, 430],
  "android-landscape": [780, 360],
};
const steps = before
  ? ["art", "style", "board", "finish", "share"]
  : ["start", "art", "style", "board-finish", "preview", "order"];
mkdirSync(output, { recursive: true });
const browser = safari
  ? await webkit.launch()
  : await chromium.launch({
      channel: "chrome",
      args: ["--disable-background-networking"],
    });
const results = {};
const errors = [];
const button = (page, name) => page.getByRole("button", { name, exact: true });
async function tool(page, name) {
  // Base UI releases the popup after restoring focus to its trigger.
  await page.locator(".pcbMoreMenu").waitFor({ state: "detached" });
  if (!(await button(page, name).isVisible())) await button(page, "More").tap();
  await button(page, name).tap();
  await page.locator(".pcbMoreMenu").waitFor({ state: "detached" });
}
const select = (page, index) =>
  page.locator(".pcbSteps button").nth(index).click();

async function open(name) {
  const [width, height] = sizes[name];
  const mobile = name !== "desktop";
  const page = await browser.newPage({
    viewport: { width, height },
    baseURL,
    hasTouch: mobile,
    isMobile: mobile,
    deviceScaleFactor: mobile ? (name.startsWith("iphone") ? 3 : 2) : 1,
    reducedMotion: "reduce",
  });
  page.on("pageerror", (err) => {
    errors.push(err.message);
    console.error(err.stack);
  });
  page.setDefaultTimeout(15000);
  await page.route("**/*", (r) =>
    r.request().url().startsWith(baseURL) ||
    r.request().url().startsWith("blob:")
      ? r.continue()
      : r.abort(),
  );
  await page.addInitScript(() => {
    localStorage.setItem("sa-dismiss", String(Date.now() + 3600000));
    localStorage.setItem("shipatoms-theme-v2", "light");
  });
  const response = await page.goto(path, {
    waitUntil: "domcontentloaded",
    timeout: 45000,
  });
  assert.equal(response.status(), 200);
  assert.ok((await response.body()).length < 400000);
  await page.waitForSelector(".pcbUpload:enabled");
  await page.evaluate(() => document.fonts.ready);
  if (mobile) await page.locator(".pcbLive .pcb3dRoot").tap();
  await page.waitForSelector('.pcbLive [data-ready="1"]', { timeout: 25000 });
  if (!before && width < height) await page.waitForSelector(".pcbDockViewport");
  await page.waitForTimeout(500);
  return page;
}

async function capture(page, key) {
  const metrics = await page.evaluate(() => {
    const box = (selector) => {
      const rect = document.querySelector(selector)?.getBoundingClientRect();
      return rect && [rect.x, rect.y, rect.width, rect.height].map(Math.round);
    };
    const targets = [
      ...document.querySelectorAll(
        ".pcbApp :is(button, summary, a, input, select, textarea, .pcbGrip)",
      ),
    ].filter((el) => el.getClientRects().length && !el.closest("[inert]"));
    // A translated drawer can report 43.999969px for a 44px target. Keep
    // subpixel regressions visible while removing transform roundoff.
    const targetSize = (el) => {
      const { width, height } = el.getBoundingClientRect();
      return Math.round(Math.min(width, height) * 1000) / 1000;
    };
    const inputs = targets.filter((el) => el.matches("input,select,textarea"));
    const scroll = document.querySelector(".pcbScroll");
    const viewer = document.querySelector(".pcbLive .pcb3dRoot");
    return {
      scroll: scrollY,
      overflow: document.documentElement.scrollWidth - innerWidth,
      stage: box(".pcbStage"),
      order: box(".pcbSteps button:last-child"),
      rail: box(".pcbRail"),
      art: box(".pcbViewport"),
      steps: box(".pcbSteps"),
      panel: box(".pcbPanel"),
      body: box(".pcbScroll"),
      grip: box(".pcbGripRow"),
      header: box("body > header"),
      footer: box(".pcbNext"),
      snap: document.querySelector(".pcbGrid").dataset.snap,
      tabSize: parseFloat(
        getComputedStyle(document.querySelector(".pcbSteps button")).fontSize,
      ),
      inputSize: inputs.length
        ? Math.min(
            ...inputs.map((el) => parseFloat(getComputedStyle(el).fontSize)),
          )
        : null,
      shortest: Math.min(...targets.map(targetSize)),
      short: targets
        .filter((el) => targetSize(el) < 44)
        .map((el) => [
          el.outerHTML.slice(0, 135),
          el.offsetWidth,
          el.offsetHeight,
        ]),
      nestedOverflow: scroll && scroll.scrollWidth - scroll.clientWidth,
      mode: viewer.dataset.mode,
      dpr: Number(viewer.dataset.dpr),
      samples: Number(viewer.dataset.samples),
    };
  });
  results[key] = metrics;
  const screenshot = await page.screenshot({
    path: output + "/" + key + ".png",
    animations: "disabled",
    scale: "css",
  });
  if (before) return;
  assert.deepEqual(metrics.short, [], key);
  if (key.startsWith("desktop")) return;
  const { width, height } = page.viewportSize();
  const { stage, body, steps, grip, header, art } = metrics;
  assert.equal(metrics.scroll, 0, key);
  assert.equal(metrics.overflow, 0, key);
  assert.equal(metrics.nestedOverflow, 0, key);
  assert.ok(
    metrics.tabSize >= 12 &&
      (metrics.inputSize === null || metrics.inputSize >= 16),
    key,
  );
  assert.ok(
    metrics.dpr <= 1.75 && metrics.samples === 0 && metrics.mode === "pbr",
    key,
  );
  assert.equal(header[1], 0, key);
  assert.equal(stage[1], header[3], key);
  assert.ok(art[3] > 95, key);
  assert.ok(
    Math.abs(stage[0] + stage[2] / 2 - (art[0] + art[2] / 2)) <= 1,
    key + " preview center",
  );
  if (width < height) assert.ok(art[1] + art[3] <= grip[1] + 1, key);
  else assert.ok(art[0] + art[2] <= grip[0] + 1, key);
  if (!key.endsWith("-dialog")) {
    const [left, top, w, h] = art;
    const image = await sharp(screenshot)
      .extract({ left, top, width: w, height: h })
      .greyscale()
      .raw()
      .toBuffer();
    assert.ok(
      image.filter((value) => value < 120).length > 5000,
      key + " preview is missing",
    );
  }
  assert.ok(Math.abs(steps[1] + steps[3] - height) <= 1, key);
  const [x, y, w, h] = metrics.order;
  assert.ok(x + w <= width && y >= steps[1] && y + h <= height, key);
  if (width < height && metrics.snap === "peek") {
    assert.equal(body[3], 0, key);
    assert.equal(grip[3], 56, key);
    assert.ok(Math.abs(grip[1] - steps[1]) <= 1, key);
  } else assert.ok(Math.abs(body[1] + body[3] - steps[1]) <= 1, key);
  if (width < height)
    assert.ok(Math.abs(stage[1] + stage[3] - grip[1]) <= 1, key);
  else assert.ok(Math.abs(stage[0] + stage[2] - grip[0]) <= 1, key);
}

async function layouts(page, name) {
  const portrait = name.endsWith("portrait");
  const mobile = name !== "desktop";
  if (mobile && !before) {
    assert.equal(await button(page, "Share").count(), 0);
    assert.equal(await button(page, "More").count(), 1);
    assert.equal(await button(page, "Order").count(), 1);
    assert.equal(
      await page
        .locator(".pcbActions:visible, .pcbDesktopCamera:visible")
        .count(),
      0,
    );
    assert.equal(await page.locator(".pcbSteps button:visible").count(), 6);
    assert.equal(
      await page.locator('input[type="file"]').getAttribute("accept"),
      "image/*",
    );
  }
  for (const [i, step] of steps.entries()) {
    if (i === 5 && !before) await button(page, "Order").click();
    else if (i) await select(page, i);
    const key = name + "-" + step;
    if (i === 5 && !before) {
      await page.waitForSelector('.pcbProof[data-ready="yes"]');
      assert.ok(await button(page, "Download Gerber ZIP").isEnabled());
      if (portrait) {
        assert.equal(
          await page.locator(".pcbGrid").getAttribute("data-snap"),
          "full",
        );
        await button(page, "Collapse controls").tap();
      }
    }
    await page.waitForTimeout(220);
    if (before || !mobile) {
      await capture(page, key);
      if (i === 3 && mobile) {
        await page.locator(".pcbMetal").last().scrollIntoViewIfNeeded();
        await capture(page, key + "-end");
      }
      continue;
    }
    await capture(page, key + (portrait ? "-half" : ""));
    if (portrait) {
      await button(page, "Expand controls").tap();
      await capture(page, key + "-full");
      await button(page, "Collapse controls").tap();
      await button(page, "Collapse controls").tap();
      await capture(page, key + "-peek");
      assert.equal(results[key + "-peek"].body[3], 0);
      assert.ok(
        results[key + "-half"].body[3] < results[key + "-full"].body[3],
      );
      await button(page, "Expand controls").tap();
    }
    if (i === 3) {
      await page.locator(".pcbScroll").evaluate((el) => {
        el.scrollTop = el.scrollHeight;
      });
      await capture(page, key + "-end");
      const end = await page.locator(".pcbPanel .pcbGuideJump").boundingBox();
      assert.ok(end.y + end.height <= results[key + "-end"].steps[1] + 1);
      await page.locator(".pcbMetal").last().tap();
      await page.waitForSelector('.pcbStage[aria-busy="false"]');
      assert.equal(
        await page.locator(".pcbMetal").last().getAttribute("aria-pressed"),
        "true",
      );
      await tool(page, "Undo");
      await page.waitForSelector('.pcbStage[aria-busy="false"]');
    }
  }
  if (before || !mobile) return;
  await tool(page, "Layers");
  await button(page, "Copper").tap();
  await capture(page, name + "-layers");
  await button(page, "Show back layers").tap();
  await page.locator('.pcbFlat canvas[aria-label^="Back"]').waitFor();
  await tool(page, "3D");
  await button(page, "Cinematic preview").tap();
  await page.waitForSelector('.pcbLive [data-motion="paused"]');
  await capture(page, name + "-cinematic");
  await button(page, "Done").tap();
  await select(page, 4);
  await button(page, "Share a remix link or PNG").tap();
  await page.waitForSelector(".pcbSheet .pcbSnapshot img");
  await capture(page, name + "-share-dialog");
  await button(page, "Close share dialog").tap();
}

// Check what was actually drawn, independent of the renderer's camera math.
// The default black board is the only dark region in the center of the stage.
async function silhouette(page) {
  const png = await page.locator(".pcbViewport").screenshot({ scale: "css" });
  const { data, info } = await sharp(png)
    .removeAlpha()
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let pixels = 0,
    center = 0;
  for (let i = 0; i < data.length; i++)
    if (data[i] < 120) {
      center += i % info.width;
      pixels++;
    }
  assert.ok(pixels > 5000);
  return { pixels, x: Math.round(center / pixels) };
}

async function gestures(page, name) {
  const cdp = await page.context().newCDPSession(page);
  async function swipe(from, to, drawer = false) {
    const send = (type, coords) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: coords.map(([x, y], id) => ({ x, y, id })),
      });
    await send("touchStart", from);
    for (let i = 1; i <= 18; i++) {
      await send(
        "touchMove",
        from.map(([x, y], j) => [
          x + ((to[j][0] - x) * i) / 18,
          y + ((to[j][1] - y) * i) / 18,
        ]),
      );
      await page.waitForTimeout(16);
      if (drawer && i === 10) {
        const gap = await page.evaluate(() => {
          const stage = document
            .querySelector(".pcbStage")
            .getBoundingClientRect();
          const grip = document
            .querySelector(".pcbGripRow")
            .getBoundingClientRect();
          return grip.top - stage.bottom;
        });
        assert.ok(Math.abs(gap) < 1, "preview lost the drawer during a drag");
      }
    }
    await send("touchEnd", []);
    await page.waitForTimeout(230);
    assert.equal(
      await page.evaluate(() => scrollY),
      0,
      "gesture moved the document",
    );
  }
  const { width, height } = page.viewportSize();
  if (width < height) {
    const frame = await page.locator(".pcbDrawerArea").boundingBox();
    for (const [target, fraction] of [
      ["full", 0.71],
      ["half", 0.54],
      ["peek", 0],
      ["half", 0.54],
    ]) {
      const b = await page.locator(".pcbGrip").boundingBox(),
        x = b.x + b.width / 2;
      const y =
        frame.y + frame.height - Math.max(56, frame.height * fraction) + 22;
      await swipe([[x, b.y + 22]], [[x, y]], true);
      assert.equal(
        await page.locator(".pcbGrid").getAttribute("data-snap"),
        target,
      );
    }
  }
  await select(page, 3);
  const body = await page.locator(".pcbScroll").boundingBox();
  const middle = body.x + body.width / 2;
  await swipe([[middle, body.y + body.height - 24]], [[middle, body.y + 25]]);
  assert.ok(
    await page.locator(".pcbScroll").evaluate((el) => el.scrollTop > 65),
  );
  assert.equal(
    await page.locator(".pcbGrid").getAttribute("data-snap"),
    "half",
  );
  await capture(page, name + "-finish-scroll");
  const box = await page.locator(".pcbViewport").boundingBox();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  const start = await silhouette(page);
  await swipe([[x, y]], [[x + 67, y + 8]]);
  const orbit = await silhouette(page);
  assert.ok(
    Math.abs(start.pixels - orbit.pixels) > start.pixels * 0.12,
    "orbit",
  );
  if (width < height) {
    await button(page, "Expand controls").tap();
    await button(page, "Collapse controls").tap();
    const held = await silhouette(page);
    assert.ok(
      Math.abs(held.pixels - orbit.pixels) < orbit.pixels * 0.01,
      "camera moved after snap",
    );
  }
  await tool(page, "Reset view");
  await swipe(
    [
      [x - 55, y],
      [x + 55, y],
    ],
    [
      [x - 78, y],
      [x + 78, y],
    ],
  );
  const pinch = await silhouette(page);
  assert.ok(pinch.pixels > start.pixels * 1.15, "pinch");
  // Measure pan at the fitted scale. A pinched board can cover both
  // edges of the frame, hiding movement from the silhouette centroid.
  await tool(page, "Reset view");
  await swipe(
    [
      [x - 45, y],
      [x + 45, y],
    ],
    [
      [x + 17, y],
      [x + 107, y],
    ],
  );
  const pan = await silhouette(page);
  assert.ok(pan.x > start.x + 16, "pan");
  await tool(page, "Reset view");
  const reset = await silhouette(page);
  assert.ok(
    Math.abs(start.pixels - reset.pixels) < start.pixels * 0.01,
    "reset",
  );
  results[name + "-gestures"] = { start, orbit, pinch, pan, reset };
  console.log(name, "gestures", results[name + "-gestures"]);
}

// Real safe-area values in Chromium's layout engine, including a return
// from landscape to an expanded drawer with an edited field.
async function rotate(page) {
  const cdp = await page.context().newCDPSession(page);
  async function resize(width, height, top, right, bottom, left, key) {
    await cdp.send("Emulation.setSafeAreaInsetsOverride", {
      insets: { top, right, bottom, left },
    });
    await page.setViewportSize({ width, height });
    await page
      .locator(".pcbDockViewport")
      .waitFor({ state: width < height ? "visible" : "detached" });
    await page.waitForTimeout(250);
    await capture(page, key);
    const { steps, stage, header } = results[key];
    assert.ok(stage[0] >= left && steps[0] + steps[2] <= width - right);
    assert.equal(header[3], top + 53);
    const button = await page.locator(".pcbSteps button").first().boundingBox();
    assert.ok(button.y + button.height <= height - bottom);
    assert.ok(
      await page
        .locator(".skip-content")
        .evaluate((el) => el.getBoundingClientRect().bottom <= 0),
    );
  }
  await select(page, 0);
  await resize(390, 844, 47, 0, 34, 0, "safe-area-portrait");
  await button(page, "Expand controls").tap();
  await select(page, 1);
  await page.getByLabel("Title", { exact: true }).fill("SUNDOWN");
  await page.keyboard.press("Tab");
  await page.waitForSelector('.pcbStage[aria-busy="false"]');
  await capture(page, "safe-area-title");
  await resize(844, 390, 0, 47, 21, 47, "safe-area-landscape");
  assert.equal(
    await page.getByLabel("Title", { exact: true }).inputValue(),
    "SUNDOWN",
  );
  await select(page, 3);
  await tool(page, "Layers");
  await resize(568, 320, 0, 0, 0, 0, "compact-landscape-layers");
  await tool(page, "3D");
  await button(page, "Cinematic preview").tap();
  await page.waitForSelector('.pcbLive [data-motion="paused"]');
  await capture(page, "compact-landscape-cinematic");
  await button(page, "Done").tap();
  await resize(390, 844, 0, 0, 0, 0, "rotated-back");
  assert.equal(results["rotated-back"].snap, "full");
  await page.locator(".pcbPanel .pcbGuideJump").tap();
  await page.waitForFunction(() => scrollY > 250);
  await page.locator(".pcbLearn .pcbGuideJump").tap();
  await page.waitForFunction(() => scrollY === 0);
}

// The same target must open ordering from peek, the editing sheet and a
// scrolled panel. A blank upload can never hand off the previous board.
async function orderAndRail(page) {
  const order = button(page, "Order");
  const rail = page.locator(".pcbRail");
  const more = button(page, "More");
  const opacity = () =>
    rail.evaluate((el) => Number(getComputedStyle(el).opacity));
  await select(page, 0);
  await page.locator(".pcbLive .pcb3dRoot").tap();
  await page.waitForTimeout(3250);
  assert.equal(await opacity(), 0.28);
  await capture(page, "idle-rail");
  await more.focus();
  assert.equal(await opacity(), 1);
  await page.keyboard.press("Enter");
  await page.locator(".pcbMoreMenu").waitFor();
  await page.keyboard.press("Escape");
  await page.locator(".pcbMoreMenu").waitFor({ state: "detached" });
  assert.ok(await more.evaluate((el) => document.activeElement === el));
  await button(page, "Collapse controls").tap();
  await capture(page, "collapsed");
  const peek = await order.boundingBox();
  await order.tap();
  await page.waitForSelector('.pcbProof[data-ready="yes"]');
  await capture(page, "from-peek");
  const expanded = await order.boundingBox();
  assert.ok(
    Math.abs(peek.x - expanded.x) < 1 && Math.abs(peek.y - expanded.y) < 3,
  );
  await more.tap();
  const menu = page.locator(".pcbMoreMenu");
  await menu.getByRole("button", { name: "View back" }).tap({ trial: true });
  assert.ok(await menu.evaluate((el) => el.scrollHeight <= el.clientHeight));
  const box = await menu.boundingBox(),
    stage = await page.locator(".pcbStage").boundingBox();
  assert.ok(box.y >= stage.y && box.y + box.height <= stage.y + stage.height);
  await capture(page, "more");
  await button(page, "View back").tap();
  await tool(page, "View front");
  await tool(page, "Zoom in");
  await tool(page, "Zoom out");
  await tool(page, "Reset view");
  await button(page, "10 boards").tap();
  await page.waitForSelector('.pcbProof[data-ready="yes"]');
  const scroller = page.locator(".pcbScroll");
  await scroller.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await order.tap();
  assert.equal(await scroller.evaluate((el) => el.scrollTop), 0);
  assert.equal(
    await button(page, "10 boards").getAttribute("aria-pressed"),
    "true",
  );
  await select(page, 0);
  await page.locator("input[type=file]").setInputFiles({
    name: "empty.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"/>',
    ),
  });
  await page.getByText(/No artwork remains/).waitFor();
  await order.tap();
  await page.getByText("Add artwork or pick a starter first.").waitFor();
  await capture(page, "no-art");
  assert.equal(await page.locator(".pcbFab a").count(), 0);
  assert.equal(await button(page, "Download Gerber ZIP").count(), 0);
  await button(page, "Choose artwork").tap();
  await page.locator(".pcbPreset").first().tap();
  await order.tap();
  await page.waitForSelector('.pcbProof[data-ready="yes"]');
  assert.ok(await button(page, "Download Gerber ZIP").isEnabled());
}

try {
  for (const name of Object.keys(sizes)) {
    if (process.env.DEVICE && name !== process.env.DEVICE) continue;
    console.log("Capturing", name);
    const page = await open(name);
    await layouts(page, name);
    if (!safari && !before && name !== "desktop") await gestures(page, name);
    if (!safari && !before && name === "iphone-portrait") await rotate(page);
    if (!before && name === "compact-portrait") await orderAndRail(page);
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  writeFileSync(
    output + "/measurements.json",
    JSON.stringify(results, null, 2) + "\n",
  );
  await browser.close();
}
