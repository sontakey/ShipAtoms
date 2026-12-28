import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.BASE || "http://127.0.0.1:3479",
  paths = [
    "/products",
    "/products/espressif-esp32-devkitc-v4-wroom-32e",
    "/products/waveshare-esp32-s3-touch-amoled-1-75",
    "/products/nvidia-jetson-orin-nano-super-developer-kit",
    "/software",
    "/software/espressif--esp-idf",
  ];
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
fs.mkdirSync(".verify-shots", { recursive: true });
const links = new Set(),
  bad = [];
try {
  for (const width of [1440, 390])
    for (const theme of ["dark", "light"]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
      });
      await page.addInitScript(
        (t) => localStorage.setItem("shipatoms-theme-v2", t),
        theme,
      );
      page.on("pageerror", (e) => bad.push(String(e)));
      for (const path of paths) {
        const response = await page.goto(base + path, {
          waitUntil: "networkidle",
        });
        assert.equal(response.status(), 200, path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        if (overflow > 1) bad.push([path, width, overflow]);
        await page.screenshot({
          path:
            ".verify-shots/" +
            path.slice(1).replaceAll("/", "-") +
            "-" +
            width +
            "-" +
            theme +
            ".png",
        });
      }
      if (width === 1440 && theme === "dark") {
        for (const path of [
          ...paths,
          "/",
          "/platforms",
          "/data",
          "/sitemap.xml",
          "/llms.txt",
          "/llms-full.txt",
          "/sitemap/products.xml",
          "/sitemap/software.xml",
        ]) {
          const res = await fetch(base + path);
          assert.equal(res.status, 200, path);
          const html = await res.text();
          for (const m of html.matchAll(
            /(?:href|src)="(\/[^"#]*)"|<loc>https:\/\/shipatoms.com(\/[^<]*)<\/loc>/g,
          ))
            links.add((m[1] || m[2]).replaceAll("&amp;", "&"));
        }
        await page.goto(base + "/products", { waitUntil: "networkidle" });
        await page.locator(".browse-trigger").click();
        await page.getByLabel("Find Brand").fill("Waveshare");
        await page.getByRole("button",{name:/^Waveshare\b/}).click();
        await page.locator(".browse-foot button:last-child").click();
        assert.equal(
          await page.locator(".bc-grid article").count(),
          JSON.parse(fs.readFileSync("data/products.json", "utf8")).filter(
            (b) => b.brand === "Waveshare",
          ).length,
        );
        for (let i = 0; i < 4; i++)
          await page.getByText("+ Compare", { exact: true }).first().click();
        await page.reload({ waitUntil: "networkidle" });
        assert.equal(await page.locator("#comparison thead a").count(), 4);
        await page.goto(base + "/software", { waitUntil: "networkidle" });
        await page.getByLabel("Sort by").selectOption("Name");
        await page.getByRole("searchbox").fill("esphome/esphome");
        await page
          .locator('article a[href="/projects/esphome--esphome"]')
          .waitFor();
      }
      await page.close();
    }
  const queue = [...links];
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      while (queue.length) {
        const path = queue.pop();
        try {
          const res = await fetch(base + path);
          if (!res.ok) bad.push([path, res.status]);
          await res.arrayBuffer();
        } catch (e) {
          bad.push([path, String(e)]);
        }
      }
    }),
  );
  console.log(links.size, "internal links and assets", bad);
  assert.deepEqual(bad, []);
} finally {
  await browser.close();
}
