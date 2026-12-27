import { chromium } from "playwright";
import assert from "node:assert/strict";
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
    assert.deepEqual(backgrounds, [
      "devices",
      "devices-alt",
      "devices",
      "devices-alt",
    ]);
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
    "/research/hwe-bench",
    "/platforms/arduino",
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
