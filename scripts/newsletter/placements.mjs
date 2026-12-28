import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const base = process.env.BASE || "http://127.0.0.1:3348";
const shots = process.env.SIGNUP_SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });

async function verify(width, theme) {
  const page = await browser.newPage({
    viewport: { width, height: width === 390 ? 844 : 960 },
  });
  const key = width + "-" + theme;
  await page.addInitScript(
    (theme) => localStorage.setItem("shipatoms-theme-v2", theme),
    theme,
  );
  await page.route("**/api/newsletter**", (route) => route.abort());
  const visit = async (path) => {
    const response = await page.goto(base + path, {
      waitUntil: "domcontentloaded",
    });
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);
  };
  await visit("/blog/3d-printed-enclosure");
  assert(await page.locator("article .dispatch").first().isVisible());
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
  // Exercise the real engagement guard and trigger a deep scroll when possible.
  await page.waitForTimeout(11500);
  await page.evaluate(() => {
    const top = Math.ceil(
      (document.documentElement.scrollHeight - innerHeight) * 0.56,
    );
    const articleEnd =
      document.querySelector("article .dispatch").getBoundingClientRect().top +
      scrollY;
    if (top + innerHeight < articleEnd)
      window.scrollTo({ top, behavior: "instant" });
  });
  const dialog = page.locator(".nl-dialog[open]");
  await dialog.waitFor({ state: "visible", timeout: 35000 });
  await page.waitForTimeout(550);
  const box = await dialog.boundingBox();
  assert(
    box &&
      box.height > 0 &&
      box.width > 0 &&
      box.y >= -1 &&
      box.y + box.height <= page.viewportSize().height + 1,
    key + " dialog outside viewport",
  );
  assert.equal(await dialog.evaluate((d) => d.matches(":modal")), width > 760);
  assert(await dialog.getByLabel("Email address").isVisible());
  console.log(key, "article popup", box);
  if (shots)
    await page.screenshot({ path: shots + "/" + key + "-article.png" });
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });
  assert(
    await page.evaluate(
      () => Number(localStorage.getItem("sa-dismiss")) > Date.now(),
    ),
  );
  for (const [path, selector, name] of [
    ["/guides", ".nl-tail", "inline"],
    ["/", "footer #newsletter", "footer"],
  ]) {
    await visit(path);
    const card = page.locator(selector + " .dispatch");
    await card.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const scene = card.locator(".dispatch-scene[data-playing]");
    await scene.waitFor({ state: "visible", timeout: 5000 });
    await page.waitForTimeout(1200);
    const rect = await scene.boundingBox();
    assert(rect.width > 100 && rect.height > 100);
    const running = await scene.evaluate((el) =>
      el
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === "running")
        .map((a) => a.animationName),
    );
    for (const animation of [
      "dispatch-probe",
      "dispatch-tilt",
      "dispatch-orbit",
    ])
      assert(running.includes(animation), key + " " + animation);
    const diffs = [];
    let last;
    for (let i = 1; i <= 4; i++) {
      if (i > 1) await page.waitForTimeout(900);
      const frame = await page.screenshot();
      if (shots)
        await writeFile(
          shots + "/" + key + "-" + name + "-" + i + ".png",
          frame,
        );
      const raw = await sharp(frame)
        .extract({
          left: Math.ceil(rect.x),
          top: Math.ceil(rect.y),
          width: Math.floor(rect.width) - 1,
          height: Math.floor(rect.height) - 1,
        })
        .greyscale()
        .raw()
        .toBuffer();
      if (last) {
        const changed = raw.reduce(
          (n, v, j) => n + Number(Math.abs(v - last[j]) > 5),
          0,
        );
        assert(changed > 50, key + " " + name + " frozen scene");
        diffs.push(changed);
      }
      last = raw;
    }
    console.log(key, name, "changed pixels", diffs);
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await scene.evaluate(
        (el) =>
          el
            .getAnimations({ subtree: true })
            .filter((a) => a.animationName?.startsWith("dispatch-")).length,
      ),
      0,
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
  await page.close();
}
try {
  await Promise.all(
    [390, 1440].flatMap((width) =>
      ["light", "dark"].map((theme) => verify(width, theme)),
    ),
  );
} finally {
  await browser.close();
}
