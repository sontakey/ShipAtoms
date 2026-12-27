import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:3492";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 390]) {
    const mobile = width === 390;
    const p = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 1000 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.goto(base + "/catalog", { waitUntil: "networkidle" });
    const input = p.getByRole("searchbox", { name: "Search catalog" }),
      cards = p.locator(".uCard");
    let expected;
    for (const q of ["StackChan", "stack-chan", "stack chan"]) {
      await input.fill(q);
      await p.waitForFunction(
        (q) => new URLSearchParams(location.search).get("q") === q,
        q,
        { timeout: 5000 },
      );
      const paths = await cards.evaluateAll((a) => a.map((x) => x.pathname));
      expected ??= paths;
      assert.deepEqual(paths, expected);
      assert.ok(paths.includes("/products/m5stack-stackchan"));
      assert.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
      );
    }
    await p.reload({ waitUntil: "networkidle" });
    assert.equal(await input.inputValue(), "stack chan");
    await p.getByText("Clear all", { exact: true }).click();
    if (mobile) await p.locator(".uToggle").click();
    await p
      .getByRole("combobox", { name: "Device", exact: true })
      .selectOption("m5stack-stackchan");
    assert.deepEqual(
      await cards.evaluateAll((a) => a.map((x) => x.pathname)),
      expected,
    );
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
    );
    await p.goBack();
    await p.waitForFunction(() => !location.search);
    assert.equal(await input.inputValue(), "");
    await p.goto(base + "/catalog?q=StackChan", { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({
      path: "stackchan-catalog-" + (mobile ? "mobile" : "desktop") + ".png",
    });
    for (const path of [
      "/products/m5stack-stackchan",
      "/collections/stackchan",
    ]) {
      await p.goto(base + path);
      for (const href of expected)
        if (path !== href)
          assert.ok(await p.locator('a[href="' + href + '"]').count(), href);
    }
    console.log(width, expected.length, errors);
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
