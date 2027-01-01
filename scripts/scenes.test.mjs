import { checkPhotos } from "./card-photos.mjs";
import { tsImport } from "tsx/esm/api";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const { wearables } = await tsImport("../lib/wearables.ts", import.meta.url);
const baseURL = process.env.BASE || "http://127.0.0.1:3792";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
try {
  for (const touch of [true, false]) {
    const page = await browser.newPage({
      baseURL,
      viewport: { width: touch ? 390 : 1440, height: 900 },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: touch ? "reduce" : "no-preference",
    });
    await page.route("**/*", (r) =>
      r.request().url().startsWith(baseURL) ? r.continue() : r.abort(),
    );
    await checkPhotos(page);
    await page.goto("/collections/voice-assistants");
    const previews = page.locator(".library-panel .project-thumb");
    assert.equal(await previews.count(), 18);
    assert(await previews.evaluateAll((nodes) =>
      nodes.every((el) => el.querySelector("img, .scene") && el.clientHeight >= 100),
    ));
    await page.getByRole("searchbox", { name: "Search voice projects" }).fill("dotty-stackchan");
    await page.locator('.library-panel a[href="/software/brettkinny--dotty-stackchan"]').first().waitFor();
    await page.goto("/collections/edge-ai-vision");
    const title = page.locator("h1");
    assert.match(await title.innerText(), /Edge AI Vision/);
    assert(await title.evaluate(el => parseFloat(getComputedStyle(el).wordSpacing) > 0));
    const images = page.locator("#projects article img");
    assert((await images.count()) > 1);
    assert(await images.evaluateAll(nodes => nodes.every(img => img.width && img.height)));
    await page.goto("/collections/open-wearables");
    const designs = page.getByRole("group", { name: "Matching designs" }).locator(":scope > section");
    assert.equal(await designs.count(), wearables.length);
    await page.getByRole("button", { name: "Smart glasses", exact: true }).click();
    await page.waitForURL(/category=Smart/);
    await designs.nth(wearables.length - 1).waitFor({ state: "detached" });
    assert((await designs.count()) > 0);
    await page.getByRole("button", { name: "All " + wearables.length, exact: true }).click();
    await designs.nth(wearables.length - 1).waitFor();
    assert.equal(await designs.count(), wearables.length);
    const trigger = page.locator(".browse-trigger").first();
    await trigger.focus();
    await page.keyboard.press("Enter");
    const sheet = page.locator(".browse-sheet[open]");
    await sheet.waitFor();
    if (touch) assert.equal(await sheet.evaluate(el => getComputedStyle(el).animationName), "none");
    await page.keyboard.press("Escape");
    await sheet.waitFor({ state: "hidden" });
    assert(await trigger.evaluate(el => el === document.activeElement));
    await page.goto("/build-logs", { waitUntil: "networkidle" });
    const captureLog = async (label, selector) => {
      if (!process.env.SCENE_SHOTS) return;
      if (label === "build-logs") {
        for (const card of await page.locator("#runs .resource-link").all()) {
          await card.scrollIntoViewIfNeeded();
          await page.waitForTimeout(300);
        }
      }
      await page.evaluate(() => document.fonts.ready);
      await page.locator(selector).screenshot({
        path: process.env.SCENE_SHOTS + "/" + label + "-" + page.viewportSize().width + ".png",
      });
    };
    await captureLog("build-logs", ".collection");
    const runs = page.locator("#runs");
    await runs.locator(".browse-trigger").click();
    const record = "/build-logs/microduck-kinematics";
    for (const [label, value] of [
      ["device", "Microduck"],
      ["type", "Software test"],
      ["outcome", "Passed"],
    ]) {
      const group = runs.getByRole("group", { name: label, exact: true });
      const search = group.getByRole("searchbox");
      if (await search.count()) await search.fill(value);
      else if (await group.locator(".facet-more").count()) await group.locator(".facet-more").click();
      await group.getByRole("button", { name: value, exact: true }).click();
      assert.equal(new URL(page.url()).searchParams.get(label), value);
    }
    await runs.locator(".browse-foot button:last-child").click();
    const logSearch = runs.getByRole("searchbox");
    await logSearch.fill("kinematics");
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await logSearch.inputValue(), "kinematics");
    await runs.locator(`a[href="${record}"]`).waitFor();
    await logSearch.fill("no-such-build-123");
    await runs.getByRole("button", { name: "Show all results" }).click();
    assert.equal(new URL(page.url()).search, "");
    await page.goBack();
    await runs.getByText("No matches", { exact: true }).waitFor();
    for (const path of [
      "/projects/pollen-robotics--microduck",
      "/products/pollen-robotics-microduck",
    ]) {
      await page.goto(path);
      await page.locator(`#build-logs a[href="${record}"]`).first().waitFor();
    }
    await page.goto("/projects/pollen-robotics--microduck");
    const hero = page.locator("article > .detail-lead");
    assert.equal(await hero.locator(":scope > .project-motion img").count(), 1);
    const actions = hero.locator(".lead-actions");
    const [source, explore, logs] = await actions.locator(".btn").evaluateAll(
      (buttons) => buttons.map((button) => button.getBoundingClientRect().toJSON()),
    );
    assert.equal(explore.y, logs.y);
    assert.ok(Math.abs(explore.width - logs.width) < 1);
    if (touch) {
      assert.ok(source.bottom <= explore.y);
      assert.equal(source.width, (await actions.boundingBox()).width);
    } else {
      assert.equal(source.y, explore.y);
      assert.ok(Math.abs(source.width - explore.width) < 1);
    }
    const inline = page.locator("#build-logs");
    assert.ok((await inline.locator(".run-report").count()) >= 2);
    await captureLog("inline", "#build-logs");
    assert.match(await inline.innerText(), /53.1 cm/);
    await inline.locator('a[href="/build-logs/microduck-walk"]').first().click();
    await captureLog("walk", "article.wrap");
    await page.locator("#repeat details summary").click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(record);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto("/products", { waitUntil: "networkidle" });
    assert.equal(
      await page.evaluate(() => matchMedia("(hover:hover)").matches),
      !touch,
    );
    const assets = () =>
      page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .map((e) => e.name)
          .filter((n) => n.includes("/scenes/")),
      );
    const backgrounds = await page
      .locator(".bc-grid .scene")
      .evaluateAll((nodes) =>
        nodes.slice(0, 4).map((e) => e.getAttribute("data-art")),
      );
    // Hardware cards use the neutral wash behind the actual board cutout.
    assert.deepEqual(backgrounds, Array(4).fill("abstract"));
    assert.equal(await page.locator(".bc-grid .scene-frame img").first().evaluate(img => img.naturalWidth > 0), true);
    const light = await assets();
    assert(light.some((url) => url.includes("/scenes/devices-")));
    assert(!light.some((url) => url.includes("/scenes/dark-")));
    await page.locator("header .theme").click();
    await page.waitForFunction(() =>
      performance
        .getEntriesByType("resource")
        .some((e) => e.name.includes("/scenes/dark-devices-")),
    );
    assert(
      await page
        .locator(".scene-banner")
        .evaluate((e) =>
          getComputedStyle(e, "::before").backgroundImage.includes(
            "dark-devices",
          ),
        ),
    );
    const nav = page.locator("header nav button").first();
    if (touch) {
      await page.locator(".burger").tap();
      await nav.tap();
      assert.equal(
        await page
          .locator(".dropdown")
          .evaluate((e) => getComputedStyle(e).animationName),
        "none",
      );
      await nav.tap();
      await page.locator(".burger").tap();
      const compare = page.locator(".bc-grid button").first();
      await compare.tap();
      assert.equal(await compare.getAttribute("aria-pressed"), "true");
      await compare.tap();
      assert.equal(await compare.getAttribute("aria-pressed"), "false");
      assert.equal(
        await compare.evaluate(
          (e) => getComputedStyle(e.closest("article")).translate,
        ),
        "none",
      );
    } else {
      await nav.focus();
      await page.keyboard.press("Enter");
      await page.locator(".dropdown").waitFor();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Escape");
      await page.locator(".dropdown").waitFor({ state: "detached" });
      assert(
        await nav.evaluate(
          (e) =>
            e === document.activeElement &&
            getComputedStyle(e).outlineStyle !== "none",
        ),
      );
    }
    await page.goto("/catalog", { waitUntil: "networkidle" });
    const search = page.getByRole("searchbox", { name: "Search catalog" });
    await search.fill("StackChan");
    await page.waitForFunction(() => location.search.includes("StackChan"));
    await page.locator(".uCard").first().waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    console.log(
      touch ? "Touch and reduced motion" : "Keyboard and focus",
      "passed, results:",
      await page.locator(".uCard").count(),
    );
    const save = page.locator(".uGrid .card-save").first();
    await save.waitFor();
    const path = await save.getAttribute("data-save");
    assert(path?.startsWith("/projects/"));
    assert.equal(await page.locator("a .card-save").count(), 0);
    const link = save.locator("..").locator("a.uCard");
    assert.equal(await link.getAttribute("href"), path);
    const before = page.url();
    await link.focus();
    await page.keyboard.press("Tab");
    assert(await save.evaluate(el => el === document.activeElement));
    await page.keyboard.press("Space");
    await page.locator('.uGrid .card-save[aria-pressed="true"]').first().waitFor();
    assert.equal(page.url(), before);
    await page.goto(path);
    await page.locator('.project-save button[aria-pressed="true"]').waitFor();
    await page.locator(".project-save button").click();
    await page.locator('.project-save button[aria-pressed="false"]').waitFor();
    await page.goto(before, { waitUntil: "networkidle" });
    await page.locator('.card-save[data-save="' + path + '"][aria-pressed="false"]').waitFor();
    await search.fill("zz-no-matching-entry-zz");
    await page.locator(".no-matches").waitFor();
    await page.getByRole("button", { name: "Clear all" }).click();
    await page.locator(".uCard").first().waitFor();
    // These colors must also apply on devices without hover.
    await page.locator("header .theme").click();
    for (const path of [
      "/glossary/bits-to-atoms",
      "/charts/heat-set-insert-dimensions",
      "/compare/atopile-vs-tscircuit",
      "/guides/prompt-to-pcb",
      "/tools/fab-estimator",
    ]) {
      await page.goto(path);
      if (path.startsWith("/tools/")) {
        assert.equal(await page.locator("main nav[aria-label=Breadcrumb]").count(),1);
        assert.equal(await page.locator(".intro > .eyebrow").count(),0);
      }
      const panel = await page.locator("#key-facts").evaluate((el) => {
        const style = getComputedStyle(el);
        const luminance = (rgb) => {
          const [r, g, b] = rgb.match(/\d+/g).map((value) => {
            const c = Number(value) / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const background = luminance(style.backgroundColor);
        // Resolve the same light theme tokens used on active links and tables.
        const sample = document.createElement("span");
        sample.style.cssText = "color:var(--green);background:var(--selected)";
        document.body.append(sample);
        const colors = getComputedStyle(sample);
        const selected = (luminance(colors.backgroundColor) + 0.05) /
          (luminance(colors.color) + 0.05);
        sample.remove();
        return [selected, ...Array.from(
          el.querySelectorAll("small,b,span,a"),
          (node) =>
            (background + 0.05) /
            (luminance(getComputedStyle(node).color) + 0.05),
        )];
      });
      assert.ok(panel.length && Math.min(...panel) >= 4.5, path + " " + panel);
    }
    assert.equal((await page.goto("/missing-page-for-test")).status(), 404);
    assert.equal(await page.title(), "Page not found | ShipAtoms");
    await page.locator("main a[href='/guides']").first().waitFor();
    await page.goto("/build-finder", { waitUntil: "networkidle" });
    const finder = page.locator(".finder");
    await finder.locator(".device-grid button").filter({ hasText: "ESP32-DevKitC" }).click();
    await finder.getByRole("button", { name: "+ BME280", exact: true }).click();
    const card = finder.locator(".finder-ready .resource-link:only-child");
    await card.waitFor();
    if (touch) {
      const photo = await card.locator("img").boundingBox();
      const title = await card.locator("strong").boundingBox();
      assert.ok(photo.width <= 80 && title.y < photo.y + photo.height);
    }
    for (const theme of ["light", "dark"]) {
      if ((await page.locator("html").getAttribute("data-theme")) !== theme)
        await page.locator("header .theme").click();
      const ratios = await finder.locator('button[aria-pressed="true"]').evaluateAll((buttons) => {
        function luminance(color) {
          const [r, g, b] = color.match(/\d+/g).map(Number).map((n) => {
            const c = n / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        }
        return buttons.map((button) => {
          const bg = luminance(getComputedStyle(button).backgroundColor);
          const fg = luminance(getComputedStyle(button.querySelector("span")).color);
          return (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
        });
      });
      assert.equal(ratios.length, 4);
      assert.ok(Math.min(...ratios) >= 7, theme + " finder contrast " + ratios);
    }
    await page.close();
  }
  const audit = await browser.newPage({ baseURL });
  await audit.route("**/*", (r) =>
    r.request().url().startsWith(baseURL) ? r.continue() : r.abort(),
  );
  const errors = [];
  audit.on("response", (res) => {
    if (res.url().includes("/scenes/") && !res.ok()) errors.push(res.url());
  });
  audit.on("pageerror", (e) => errors.push(e.message));
  for (const path of [
    "/",
    "/directory",
    "/authors/adafruit",
    "/authors/h-rat",
    "/collections/voice-assistants",
    "/collections/edge-ai-vision",
    "/projects/1technophile--openmqttgateway",
    "/catalog",
    "/products",
    "/esp32-build-planner",
    "/tools",
    "/data",
    "/badges",
    "/guides",
    "/guides/code-first-eda",
    "/glossary/bits-to-atoms",
    "/directory/board",
    "/tools/esp32-pinout",
    "/newsletter/archive",
    "/research/hwe-bench",
    "/platforms/arduino",
    "/platforms/waveshare",
    "/platforms/lilygo",
    "/projects/waveshareteam--esp32-s3-touch-lcd-4.3",
    "/projects/waveshareteam--pico_epaper_code",
    "/catalog?type=software",
    "/blog/agent-native-hardware",
    "/products/espressif-esp32-devkitc-v4-wroom-32e",
    "/software",
    "/software/espressif--esp-idf",
    "/collections",
    "/collections/stackchan",
    "/microduck",
    "/newsletter",
    "/showcase",
    "/research",
    "/platforms",
    "/authors",
    "/blog",
    "/trends",
    "/build-planner",
  ]) {
    const response = await audit.goto(path, {
      timeout: 90000,
      waitUntil: "domcontentloaded",
    });
    assert.equal(response.status(), 200, path);
    for (const width of [390, 1440]) {
      await audit.setViewportSize({ width, height: 900 });
      await audit.evaluate(() => document.fonts.ready);
      const issues = await audit.evaluate(() => {
        const issues = [];
        const title = document.querySelector(".page-hero");
        if (title) {
          const rect = title.getBoundingClientRect();
          // The background can bleed beyond the frame. Measure the actual text.
          const range = document.createRange();
          range.selectNodeContents(title.querySelector("h1"));
          const text = range.getBoundingClientRect();
          if (
            rect.width < Math.min(270, innerWidth * 0.7) ||
            text.left < rect.left - 1 ||
            text.right > rect.right + 1 ||
            text.bottom > rect.bottom + 1 ||
            text.top < rect.top - 1
          )
            issues.push(
              "clipped or compressed title " + rect.width + "x" + rect.height,
            );
          if (getComputedStyle(title, "::before").backgroundImage === "none")
            issues.push("missing banner art");
        }
        const intro = document.querySelector(".mapTitle p, .hubIntro p");
        if (
          title &&
          intro &&
          intro.getBoundingClientRect().top <
            title.querySelector("h1").getBoundingClientRect().bottom
        )
          issues.push("intro sits beside title");
        if (
          document.querySelector(
            'img[src^="/platforms/"][src*="--"][src$=".svg"],.studio-split img[src="/layers.webp"],.pf-grid img[src$=".svg"],.journal-card picture.plate,.journal-lead picture.plate',
          )
        )
          issues.push("legacy illustration");
        if (document.querySelector(".rotationGrid article:not(:has(.scene))"))
          issues.push("missing spotlight art");
        const tiles = [...document.querySelectorAll(".uGrid .scene-tile")];
        if (tiles.length >= 7 && new Set(tiles.slice(0, 7).map(e => e.dataset.art)).size < 4)
          issues.push("repetitive catalog scenes");
        return issues;
      });
      errors.push(
        ...issues.map((issue) => path + " at " + width + " " + issue),
      );
      if (process.env.SCENE_SHOTS) {
        await audit.evaluate(() => window.scrollTo(0, 0));
        await audit.waitForTimeout(230);
        const name = path.slice(1).replaceAll("/", "-") || "home";
        const shot = async (label) =>
          audit.screenshot({
            path: process.env.SCENE_SHOTS + "/" + label + "-" + width + ".png",
          });
        await shot(name);
        const section = {
          "/": ".scene-shelf",
          "/platforms": ".pf-grid",
          "/blog": ".journal-grid",
          "/directory": ".cards",
        }[path];
        if (section && (await audit.locator(section).count())) {
          await audit
            .locator(section)
            .first()
            .evaluate((e) =>
              scrollTo(0, e.getBoundingClientRect().top + scrollY - 70),
            );
          await audit.waitForTimeout(450);
          await shot(name + "-cards");
        }
      }
      const overflow = await audit.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow > 1)
        errors.push(path + " at " + width + " overflow " + overflow);
    }
    console.log(path, await audit.locator("h1").first().textContent());
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
