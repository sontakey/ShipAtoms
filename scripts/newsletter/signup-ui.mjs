import { chromium } from "playwright";
import assert from "node:assert/strict";

const base = process.env.BASE || "http://127.0.0.1:3348";
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    let calls = 0;
    await page.route("**/api/newsletter", async (route) => {
      const body = route.request().postDataJSON();
      assert.equal(body.consent, true);
      assert.equal(body.source, "hero");
      await new Promise((resolve) => setTimeout(resolve, 400));
      await route.fulfill({
        status: ++calls === 1 ? 503 : 200,
        json: { message: "Try again later." },
      });
    });
    await page.goto(base + "/newsletter");
    const hero = page.locator('[data-source="hero"]');
    await page.evaluate(() => document.fonts.ready);
    const spacing = await hero.locator("h1").evaluate((heading) => {
      const first = document.createRange();
      first.setStart(heading.firstChild, 0);
      first.setEnd(heading.firstChild, "Field".length);
      const field = first.getBoundingClientRect();
      const notes = heading.querySelector("em").getBoundingClientRect();
      return {
        sameLine: Math.abs(field.top - notes.top) < 1,
        gap: (notes.left - field.right) / parseFloat(getComputedStyle(heading).fontSize),
      };
    });
    assert(spacing.sameLine && spacing.gap >= 0.22, "Field Notes word spacing at " + width);
    const email = hero.getByLabel("Email address");
    assert.equal(await email.getAttribute("autocomplete"), "email");
    await email.fill("reader@example.com");
    await email.press("Enter");
    await hero.getByText("Sending...").waitFor();
    await hero.getByRole("alert").waitFor();
    assert.equal(await email.inputValue(), "reader@example.com");
    await hero.getByRole("button").click();
    await hero.getByText("Check your inbox").waitFor();
    assert.equal(
      await page.evaluate(() => document.activeElement.tagName),
      "H1",
    );
    await hero.getByText("Use another email").click();
    await page.waitForFunction(() => document.activeElement.type === "email");
    assert.equal(calls, 2);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page
      .context()
      .addCookies([{ name: "sa_sub", value: "1", url: base }]);
    await page.reload();
    await hero.getByText("Already subscribed", { exact: true }).waitFor();
    await page.close();
    console.log(width, "signup states passed");
  }
} finally {
  await browser.close();
}
