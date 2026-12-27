import projects from "../data/projects.json" with { type: "json" };
import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const authorCount = new Set(
  projects.map((p) => p.repo.split("/")[0].toLowerCase()),
).size;
const base = process.env.BASE || "http://127.0.0.1:34871";
const dir = "verification/screenshots";
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [device, width, height] of [
    ["desktop", 1440, 900],
    ["mobile", 390, 844],
  ])
    for (const theme of ["dark", "light"]) {
      const page = await browser.newPage({
        viewport: { width, height },
        reducedMotion: "reduce",
        isMobile: device === "mobile",
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route("**/*", (r) =>
        r.request().url().startsWith(base) ||
        r.request().url().startsWith("https://avatars.githubusercontent.com/")
          ? r.continue()
          : r.abort(),
      );
      await page.addInitScript(
        (t) => localStorage.setItem("shipatoms-theme-v2", t),
        theme,
      );
      for (const [name, path] of Object.entries({
        "project-1": "projects/peng-zhihui--holocubic",
        "project-2": "projects/mixelpixx--kicad-mcp-server",
        enriched: "projects/78--xiaozhi-esp32",
        author: "authors/peng-zhihui",
        map: "authors",
      })) {
        await page.goto(base + "/" + path);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            [...document.images]
              .filter((i) => i.loading !== "lazy")
              .map((i) =>
                i.decode().catch((e) => {
                  if (!i.closest(".portrait")) throw e;
                }),
              ),
          );
        });
        await page.waitForTimeout(250);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.deepEqual(errors, []);
        assert.equal(
          await page.evaluate(
            () => document.documentElement.dataset.theme || "light",
          ),
          theme,
        );
        console.log(name, device, theme, overflow);
        assert.equal(overflow, 0);
        await page.screenshot({
          path: dir + "/" + name + "-" + device + "-" + theme + ".png",
        });
        if (name === "map") {
          const map = page.locator(".constellation"),
            inspector = page.locator(".inspector");
          const box = await map.boundingBox();
          const count = () => page.locator("[data-node]").count();
          assert.equal(await count(), authorCount);
          assert.equal(
            await page.locator(".registry a[href^='/projects/']").count(),
            projects.length,
          );
          await page.locator('[data-node="78"]').click();
          assert.ok((await inspector.innerText()).includes("@78"));
          await page.keyboard.press("ArrowRight");
          assert.ok(!(await inspector.innerText()).includes("@78 ·"));
          await page.getByText("Reset view", { exact: true }).click();
          await page.locator(".mapControls input").fill("HoloCubic");
          assert.ok((await count()) >= 2 && (await count()) < authorCount);
          await page.locator(".mapControls input").fill("");
          await page
            .locator(".mapControls select")
            .selectOption({ label: "Organizations" });
          assert.equal(await count(), 91);
          await page
            .locator(".mapControls select")
            .selectOption({ label: "All" });
          await page.locator(".fieldChips button").nth(1).click();
          assert.ok((await count()) > 0 && (await count()) < authorCount);
          await page.locator(".fieldChips button").first().click();
          const transform = () =>
            map.locator(":scope > g").getAttribute("transform");
          const start = await transform();
          await page.getByLabel("Zoom in", { exact: true }).click();
          assert.notEqual(await transform(), start);
          await page.getByText("Reset view", { exact: true }).click();
          await map.hover();
          await page.mouse.wheel(0, -180);
          await page.waitForTimeout(150);
          const zoomed = await transform();
          assert.notEqual(zoomed, start);
          await page.mouse.down();
          await page.mouse.move(box.x + 30, box.y + 50, { steps: 5 });
          await page.mouse.up();
          assert.notEqual(await transform(), zoomed);
          assert.equal((await map.boundingBox()).height, box.height);
        }
      }
      await page.close();
    }
} finally {
  await browser.close();
}
