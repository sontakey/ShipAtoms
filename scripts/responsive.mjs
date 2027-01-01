import { chromium } from "playwright";
import { templates } from "./templates.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:3328",
  dir = "verification/performance/";
fs.mkdirSync(dir + "screens", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
const problems = [],
  rows = [],
  errors = [],
  small = new Set(),
  screens = [];
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1440, 960],
  [568, 320],
  [667, 375],
  [844, 390],
  [932, 430],
];
const routes = {
  ...templates,
  beginner: "/blog/esp32-projects-for-beginners",
  server: "/blog/kicad-mcp",
  display: "/blog/esp32-home-assistant-projects",
  cad: "/blog/text-to-cad",
  ai: "/blog/ai-pcb-design-tools",
  order: "/blog/how-to-order-pcb-from-jlcpcb",
  print: "/blog/3d-printing-for-beginners",
  map: "/sitemap-html",
  catalog: "/vibe-manufacturing",
  tools: "/tools",
  category: "/esp32-projects/eink-displays-smarthome",
  body: "/directory/body",
};
const shot = process.env.SCAN !== "1";
async function run(theme) {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(5500);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(
    (t) => localStorage.setItem("shipatoms-theme-v2", t),
    theme,
  );
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(base + "/")
      ? r.continue()
      : r.abort(),
  );
  for (const [name, route] of Object.entries(routes)) {
    await page.goto(base + route);
    await page.evaluate(() => document.fonts.ready);
    if (name === "home")
      await page.waitForSelector(".main-view .buildFallback");
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      if (name === "tool")
        await page
          .locator("details.allowance")
          .evaluate((e) => (e.open = true));
      const metrics = await page.evaluate(async () => {
        // Start each viewport at the same position. A tap or fill in the
        // previous viewport may have scrolled controls behind the sticky bar.
        scrollTo({ top: 0, behavior: "instant" });
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
        const rect = (e) => e.getBoundingClientRect();
        // Controls in a closed disclosure are not painted. Intersect each rect with its scroll container.
        const active = (s) =>
          [...document.querySelectorAll(s)].filter(
            (e) =>
              e.checkVisibility() &&
              rect(e).width > 1 &&
              rect(e).height > 1 &&
              (!e.closest("details:not([open])") || e.matches("summary")),
          );
        function painted(e) {
          const bounds = rect(e);
          let { top, bottom, left, right } = bounds;
          for (
            let node = e.parentElement;
            node && node !== document.body;
            node = node.parentElement
          ) {
            const style = getComputedStyle(node);
            if (style.overflowY !== "visible") {
              const box = rect(node);
              top = Math.max(top, box.top);
              bottom = Math.min(bottom, box.bottom);
            }
            if (style.overflowX !== "visible") {
              const box = rect(node);
              left = Math.max(left, box.left);
              right = Math.min(right, box.right);
            }
          }
          return { top, bottom, left, right };
        }
        const label = (e) =>
          [e.parentElement.className, e.className, e.tagName]
            .join(".")
            .slice(0, 75);
        const out = active(
          "h1,h2,h3,p,pre,.stage,button,select,input,figure,.card,.journal-card,.filters,.chart,.workbench",
        )
          .filter(
            (e) =>
              !e.closest(".tablewrap,.pins") &&
              (rect(e).left < -1 || rect(e).right > innerWidth + 1),
          )
          .map(label);
        const controls = active(
          "button,select,input,header a,summary,.btn,.hero-caption a,.journal-mobile a",
        );
        const tiny = controls
          .filter(
            (e) =>
              Math.min(rect(e).width, rect(e).height) < 24 &&
              e.type !== "range",
          )
          .map(label);
        const overlaps = [];
        const bounds = new Map(controls.map((e) => [e, painted(e)]));
        for (const [i, a] of controls.entries())
          for (const b of controls.slice(i + 1)) {
            if (a.contains(b) || b.contains(a)) continue;
            const r = bounds.get(a),
              s = bounds.get(b);
            if (
              Math.min(r.right, s.right) - Math.max(r.left, s.left) > 3 &&
              Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 3
            )
              overlaps.push([label(a), label(b)]);
          }
        const escape = active("pre, .tablewrap")
          .filter(
            (e) =>
              e.scrollWidth > e.clientWidth + 2 &&
              !["auto", "scroll"].includes(getComputedStyle(e).overflowX),
          )
          .map(label);
        return {
          scroll: document.documentElement.scrollWidth,
          overlaps,
          tiny,
          out,
          escape,
          theme: document.documentElement.dataset.theme || "light",
        };
      });
      rows.push({ theme, width, height, name });
      if (
        metrics.scroll > width ||
        metrics.overlaps.length ||
        metrics.out.length ||
        metrics.escape.length ||
        metrics.theme !== theme
      )
        problems.push({ theme, width, name, ...metrics });
      for (const target of metrics.tiny) small.add(name + " " + target);
      if (name === "home") {
        const hero = await page.locator(".hero").boundingBox();
        const caption = await page.locator(".hero-caption").boundingBox();
        const offset = await page.evaluate(() => scrollY);
        assert.equal(hero.width, width);
        assert.ok(Math.abs(hero.y + offset) < 1);
        assert.ok(
          Math.abs(hero.height - height) < 2,
          "Opening screen does not fit " + width + "x" + height,
        );
        assert.ok(caption.x >= 0 && caption.x + caption.width <= width);
        assert.ok(caption.y + offset + caption.height <= height);
        const menu = page.locator(".burger");
        if (await menu.isVisible()) {
          await menu.tap();
          await page
            .locator("header nav")
            .getByRole("button", { name: "Resources" })
            .tap();
          await page.locator('nav.expanded a[href="/blog"]').waitFor();
          if (
            (await page.evaluate(() => document.documentElement.scrollWidth)) >
            width
          )
            errors.push("menu " + width);
          await page.keyboard.press("Escape");
          if (await page.locator("nav.expanded").isVisible())
            await page.keyboard.press("Escape");
        }
        await page.locator(".main-view .hero-focus").tap();
      }
      if (name === "pinout") {
        await page.locator(".pins button").last().tap();
        assert.equal(
          await page
            .locator(".pins button")
            .last()
            .getAttribute("aria-pressed"),
          "true",
        );
        await page.locator(".pins button").nth(3).tap();
      }
      if (name === "compare") {
        const table = page.locator(".tablewrap").first();
        const test = await table.evaluate((el) => {
          const delta = el.scrollWidth - el.clientWidth;
          el.scrollLeft = delta;
          const result = el.scrollLeft;
          el.scrollLeft = 0;
          return delta < 2 || result > 0;
        });
        assert.ok(test);
      }
      if (name === "chart") {
        await page.locator(".trace-width input").fill("1");
        const answer = await page.locator(".trace-width output").innerText();
        assert.ok(
          answer.includes(
            (
              Math.pow(1 / (0.048 * Math.pow(10, 0.44)), 1 / 0.725) / 1.378
            ).toPrecision(4),
          ),
        );
        await page.locator(".trace-width input").fill("36");
        assert.match(
          await page.locator(".trace-width output").innerText(),
          /35 A/,
        );
        await page.locator(".trace-width input").fill("1");
      }
      if (
        shot &&
        name in templates &&
        ([390, 1440].includes(width) ||
          (["home", "tool", "blog"].includes(name) &&
            [320, 768, 1024].includes(width)))
      ) {
        await page.evaluate(async () => {
          scrollTo({ top: 0, behavior: "instant" });
          await Promise.all(
            [...document.images]
              .filter(
                (i) =>
                  i.checkVisibility() &&
                  i.getBoundingClientRect().top < innerHeight,
              )
              .map((i) => {
                i.loading = "eager";
                return i.decode();
              }),
          );
        });
        const file = name + "-" + width + "-" + theme + ".png";
        await page.screenshot({
          path: dir + "screens/" + file,
          animations: "disabled",
        });
        screens.push(file);
      }
    }
  }
  await page.close();
}
try {
  await Promise.all(["dark", "light"].map(run));
} finally {
  await browser.close();
  fs.writeFileSync(
    dir + "responsive.json",
    JSON.stringify(
      { rows, problems, errors, small: [...small], screens },
      null,
      2,
    ),
  );
  console.log(
    rows.length,
    "views",
    problems.length,
    "issues",
    errors.length,
    "errors",
    small.size,
    "small targets",
  );
}
assert.equal(problems.length + errors.length + small.size, 0);
