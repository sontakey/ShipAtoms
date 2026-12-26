import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--disable-background-networking"],
});
const base = "http://127.0.0.1:3328";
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
  page.on("pageerror", (e) =>
    reports.push({ error: e.message, url: page.url() }),
  );
  await page.route("**/*", (route) =>
    route.request().url().startsWith(base) ? route.continue() : route.abort(),
  );
  if (light) {
    await page.goto(base);
    await page.locator(".theme").click();
    await page.waitForFunction(
      () => localStorage.getItem("shipatoms-theme") === "light",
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
        () => document.documentElement.dataset.theme || "dark",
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
      for (const [i, button] of (
        await page.locator(".modes button").all()
      ).entries()) {
        if (mobile) await button.tap();
        else await button.click();
        await page.waitForTimeout(920);
        assert.equal(await button.getAttribute("aria-pressed"), "true");
        const stats = await page
          .locator(".main-view canvas")
          .evaluate((c) => [
            Number(c.dataset.instances),
            Number(c.dataset.draws),
          ]);
        assert.ok(stats[0] >= 10000 && stats[1] === 1);
        if (i) await shot(save("mode-" + i), ".main-view");
      }
      await page.locator(".controls input").press("ArrowRight");
      assert.equal(await page.locator(".controls output").innerText(), "57%");
      await page.locator(".main-view .stage").press("ArrowLeft");
      await page
        .locator("#pipeline")
        .evaluate((el) => el.scrollIntoView({ block: "start" }));
      await page.waitForTimeout(440);
      await shot(save("assembly"));
      await page.waitForTimeout(1450);
      await page.locator(".step button").nth(1).click();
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
        await matrix.evaluate(
          (el) =>
            getComputedStyle(el.querySelector("thead th")).position ===
              "sticky" &&
            (!matchMedia("(max-width:600px)").matches ||
              el.scrollWidth > el.clientWidth),
        ),
      );
    }
    if (name === "guide" && !mobile) {
      await page.locator(".rail-search").click();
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
      await page.getByLabel("Licenses").selectOption("MIT");
      await page
        .locator('a[href="/projects/onehumanbeing--esp32-iphone-agent"]')
        .waitFor({ state: "visible", timeout: 4000 });
    }
    if (name === "heat") {
      await page.getByRole("button", { name: "M6", exact: true }).click();
      assert.ok((await page.locator("dl").innerText()).includes("8.10"));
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
