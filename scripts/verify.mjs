import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--disable-background-networking"],
});
const base = process.env.BASE || "http://127.0.0.1:3328";
const reports = [];
const paths = {
  hero: "/",
  directory: "/directory",
  snapshots: "/vibe-manufacturing",
  heat: "/tools/heat-set-insert-calculator",
  pinout: "/tools/esp32-pinout",
  fab: "/tools/fab-estimator",
  chart: "/charts/heat-set-insert-dimensions",
  compare: "/compare/atopile-vs-tscircuit",
  glossary: "/glossary/bits-to-atoms",
  guide: "/guides/prompt-to-pcb",
  project: "/projects/armoredturtle--boxturtle",
  additive: "/additive-manufacturing",
};
async function run(width, light = false) {
  const suffix = light ? "-light" : "";
  const save = (name) => "verification/" + name + "-" + width + suffix + ".png";
  const mobile = width < 600;
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 844 : 960 },
    hasTouch: mobile,
    isMobile: mobile,
    deviceScaleFactor: 1,
  });
  await page.addInitScript(() => sessionStorage.setItem("sa-shown", "1"));
  page.on("pageerror", (e) =>
    reports.push({ error: e.message, url: page.url() }),
  );
  await page.route("**/*", (route) =>
    route.request().url().startsWith(base) ? route.continue() : route.abort(),
  );
  if (!light) {
    await page.goto(base);
    await page.locator(".theme").click();
    await page.waitForFunction(
      () => localStorage.getItem("shipatoms-theme-v2") === "dark",
    );
  }
  for (const [name, path] of Object.entries(paths)) {
    await page.goto(base + path, { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].slice(0, 9).map((x) => {
          x.loading = "eager";
          return x.decode().catch(() => null);
        }),
      );
    });
    await page.waitForTimeout(name === "hero" ? 1150 : 180);
    const file = save(name);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.dataset.theme || "light",
      ),
      light ? "light" : "dark",
    );
    async function shot(f, sel) {
      if (sel) {
        const el = page.locator(sel).first();
        await el.scrollIntoViewIfNeeded();
        await el.screenshot({ path: f, animations: "disabled" });
      } else await page.screenshot({ path: f, animations: "disabled" });
    }
    const metrics = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      h1: document.querySelectorAll("h1").length,
      missing: [...document.images]
        .filter((x) => x.complete && !x.naturalWidth)
        .map((x) => x.src),
      renderer: document.querySelector(".main-view canvas")?.dataset.renderer,
      dom: Math.round(
        performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd,
      ),
    }));
    reports.push({ name, light, width, ...metrics, requested: width });
    if (["directory", "snapshots", "additive"].includes(name)) {
      await shot(save(name + "-hub"));
      await page
        .locator(".cards")
        .first()
        .evaluate((e) =>
          window.scrollTo(
            0,
            e.getBoundingClientRect().top + window.scrollY - 18,
          ),
        );
    }
    await shot(file);
    if (["heat", "pinout", "fab", "chart", "compare"].includes(name))
      await shot(
        file.replace(".png", "-detail.png"),
        {
          heat: ".workbench",
          pinout: ".workbench",
          fab: ".workbench",
          chart: ".chart",
          compare: "#reference",
        }[name],
      );
    if (name === "heat") await shot(save("signup"), "article .subscribe");
    if (name === "hero") {
      assert.equal(
        await page
          .locator(".main-view :is(button,input,.hint,.figure)")
          .count(),
        0,
      );
      // Film-first hero: the pre-rendered film plays with no pause control.
      // Only a capable desktop upgrades to the live canvas later.
      const movie = page.locator(".main-view video.hero-film");
      await movie.waitFor({ state: "attached" });
      await page.waitForFunction(
        () => document.querySelector(".hero video.hero-film")?.currentTime > 0.2,
      );
      assert.ok(
        await movie.evaluate(
          (v) => v.muted && v.loop && v.playsInline && !v.controls && !v.paused,
        ),
      );
      assert.equal(await page.locator(".hero-pause").count(), 0);
      if (mobile)
        assert.ok(
          await movie.evaluate((v) => v.currentSrc.includes("-mobile.")),
          "phones play the small mobile film",
        );
      await page
        .locator("#pipeline")
        .evaluate((el) => el.scrollIntoView({ block: "start" }));
      await page.waitForTimeout(440);
      await shot(save("assembly"));
      await page.waitForTimeout(1450);
      assert.equal(
        await page.locator("#pipeline button, #pipeline .hint").count(),
        0,
      );
      await page.waitForTimeout(960);
      await shot(save("pipeline"), "#pipeline");
      await shot(save("pillars"), "#pillars");
      await shot(save("utilities"), "#tools");
      await shot(save("workspaces"), "#workspaces");
      await page.keyboard.press("Control+k");
      await page.locator(".command input").fill("esp32");
      await page.locator(".matches a").first().waitFor();
      await page.keyboard.press("ArrowDown");
      assert.equal(
        await page.locator("#result-1").getAttribute("class"),
        "current",
      );
      await shot(save("command"));
      await page.keyboard.press("Escape");
      if (await page.locator(".command").isVisible())
        throw Error("command did not close");
      await shot(save("footer"), "footer");
    }
    if (name === "compare") {
      const matrix = page.locator(".matrix");
      assert.equal(await matrix.locator("tbody").count(), 2);
      assert.ok(
        await matrix.evaluate((el) =>
          matchMedia("(max-width:850px)").matches
            ? el.scrollWidth <= el.clientWidth &&
              [...el.querySelectorAll("td")].every(
                (cell) => cell.querySelector(".cell-label")?.offsetHeight > 0,
              )
            : getComputedStyle(el.querySelector("thead th")).position ===
              "sticky",
        ),
      );
    }
    if (name === "guide" && !mobile) {
      await page.locator("header a.search").click();
      await page.locator(".command input").fill("heat-set insert calculator");
      await page.locator(".matches a").first().waitFor();
      assert.equal(
        await page.locator(".matches a").first().getAttribute("href"),
        "/tools/heat-set-insert-calculator",
      );
      await page.keyboard.press("Escape");
    }
    if (name === "directory") {
      await page.locator("#search").fill("iphone-agent");
      await page.locator(".browse-trigger").click();
      const licenses = page.getByRole("group", { name: "Licenses" });
      await licenses.getByRole("searchbox").fill("MIT");
      await licenses.getByRole("button", { name: "MIT", exact: true }).click();
      await page
        .locator(".browse-foot")
        .getByRole("button", { name: /^Show\b/ })
        .click();
      await page.waitForURL(/license=MIT/);
      await page
        .locator('a[href="/projects/onehumanbeing--esp32-iphone-agent"]')
        .waitFor({ state: "visible", timeout: 4000 });
    }
    if (name === "heat") {
      await page.getByRole("button", { name: "M6", exact: true }).click();
      assert.ok(
        (await page.locator('dl[aria-live="polite"]').innerText()).includes(
          "8.10",
        ),
      );
      await page.locator(".allowance summary").click();
      assert.ok(
        (await page.locator(".allowance output").innerText()).includes("20.70"),
      );
      await page.getByRole("button", { name: "SLA", exact: true }).click();
      assert.ok(await page.locator(".warn").isVisible());
    }
    if (name === "pinout") {
      await page.getByRole("button", { name: "ESP32-C3" }).click();
      assert.equal(await page.locator(".pins button").count(), 30);
    }
    if (name === "fab") {
      await page.locator(".fab input").first().fill("0.05");
      assert.equal(await page.getByText("Below minimum").count(), 4);
    }
    if (name === "chart") await page.locator(".chart select").selectOption("2");
  }
  await page.close();
}
try {
  for (const light of [false, true])
    await Promise.all([run(1440, light), run(390, light)]);
} finally {
  await browser.close();
  fs.writeFileSync(
    "verification/browser.json",
    JSON.stringify(reports, null, 2),
  );
  console.log(
    "Checks",
    reports.length,
    "issues",
    reports.filter(
      (r) =>
        r.error || r.width > r.requested || r.missing?.length || r.h1 !== 1,
    ),
  );
}

assert.equal(reports.length, 48);
assert.deepEqual(
  reports.filter(
    (r) => r.error || r.width > r.requested || r.missing?.length || r.h1 !== 1,
  ),
  [],
);
