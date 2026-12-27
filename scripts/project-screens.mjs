import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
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
      await page.route("**/*", (r) =>
        r.request().url().startsWith(base) ? r.continue() : r.abort(),
      );
      await page.addInitScript(
        (t) => localStorage.setItem("shipatoms-theme", t),
        theme,
      );
      for (const [name, path] of Object.entries({
        "project-1": "projects/peng-zhihui--holocubic",
        "project-2": "projects/mixelpixx--kicad-mcp-server",
        author: "authors/peng-zhihui",
        map: "authors",
      })) {
        await page.goto(base + "/" + path);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            [...document.images]
              .filter((i) => i.loading !== "lazy")
              .map((i) => i.decode()),
          );
        });
        await page.waitForTimeout(250);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        console.log(name, device, theme, overflow);
        await page.screenshot({
          path: dir + "/" + name + "-" + device + "-" + theme + ".png",
        });
        if (name === "map") {
          const select = page.locator(".atlas select"),
            hub = page.locator(".hub");
          const old = await hub.innerText(),
            box = await hub.boundingBox();
          await select.focus();
          await page.keyboard.press("d");
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            (old) => document.querySelector(".hub").innerText !== old,
            old,
            { timeout: 3000 },
          );
          assert.deepEqual(await hub.boundingBox(), box);
        }
      }
      await page.close();
    }
} finally {
  await browser.close();
}
