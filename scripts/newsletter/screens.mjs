import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
const base = "http://127.0.0.1:3348",
  dir = "verification/newsletter/shots/";
fs.mkdirSync(dir, { recursive: true });
try {
  for (const width of [390, 1440])
    for (const theme of ["dark", "light"]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 960 },
        reducedMotion: "reduce",
        colorScheme: theme,
      });
      page.setDefaultTimeout(6000);
      await page.route("**/*", (r) =>
        r.request().url().startsWith(base) ? r.continue() : r.abort(),
      );
      await page.addInitScript((theme) => {
        localStorage.setItem("shipatoms-theme", theme);
      }, theme);
      async function go(path) {
        await page.goto(base + path);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(300);
      }
      async function shot(name, selector) {
        if (name === "prompt" || name === "exit") {
          const close = page
            .locator(".nl-dialog")
            .getByRole("button", { name: "Close", exact: true });
          await close.focus();
          assert(
            await close.evaluate((button) => {
              const b = button.getBoundingClientRect(),
                card = button.closest("dialog").querySelector(".subscribe");
              const rect = card.getBoundingClientRect(),
                range = document.createRange();
              range.selectNodeContents(card.querySelector("small"));
              const style = getComputedStyle(button);
              return (
                b.width >= 44 &&
                b.height >= 44 &&
                b.top >= rect.top &&
                b.top - rect.top <= 16 &&
                b.right <= rect.right &&
                rect.right - b.right <= 16 &&
                b.bottom <= rect.bottom &&
                range.getBoundingClientRect().right < b.left &&
                style.outlineStyle !== "none" &&
                parseFloat(style.outlineWidth) >= 2
              );
            }),
            "Close control geometry and focus",
          );
        }
        const path = dir + width + "-" + theme + "-" + name + ".png";
        const target = selector ? page.locator(selector).first() : page;
        if (selector) await target.scrollIntoViewIfNeeded();
        await page.waitForTimeout(120);
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          name,
        );
        await target.screenshot({
          path,
          animations: "disabled",
          ...(!selector && name.includes("mail") ? { fullPage: true } : {}),
        });
        console.log(path);
      }
      const article = "/blog/what-is-vibe-manufacturing";
      const depth = () =>
        page.evaluate(() =>
          window.scrollTo(0, document.documentElement.scrollHeight * 0.7),
        );
      await go(article);
      await depth();
      await page.waitForTimeout(350);
      assert.equal(await page.locator(".nl-dialog").count(), 0);
      await go("/");
      await shot("footer", "footer .subscribe");
      assert.equal(await page.locator("dialog[open]").count(), 0);
      await go("/blog/what-is-vibe-manufacturing");
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight * 0.7),
      );
      await page.locator(".nl-dialog").waitFor();
      await shot("prompt");
      await page.locator(".nl-close").click();
      await shot("article", '[data-source="article"]');
      await page.evaluate(() => sessionStorage.removeItem("sa-shown"));
      await go(article);
      await depth();
      await page.waitForTimeout(350);
      assert.equal(await page.locator(".nl-dialog").count(), 0);
      await page.evaluate(() => localStorage.removeItem("sa-dismiss"));
      await page
        .context()
        .addCookies([{ name: "sa_sub", value: "1", url: base }]);
      await go(article);
      await depth();
      await page.waitForTimeout(350);
      assert.equal(await page.locator(".nl-dialog").count(), 0);
      await page.context().clearCookies();
      if (width === 1440) {
        await go(article);
        await page.evaluate(() => window.scrollTo(0, 400));
        await page.waitForTimeout(250);
        await page.evaluate(() =>
          document.dispatchEvent(new MouseEvent("mouseout", { clientY: 0 })),
        );
        await page.locator('[data-source="exit"]').waitFor();
        await shot("exit");
        await page.keyboard.press("Escape");
      }
      await go("/tools/heat-set-insert-calculator");
      await shot("content", '[data-source="content"]');
      assert.equal(await page.locator("dialog[open]").count(), 0);
      await go("/");
      const email = randomUUID() + "@example.com";
      await page.route(
        base + "/api/newsletter",
        (r) =>
          r.fulfill({
            status: 503,
            json: {
              message: "Signups are unavailable. Please try again later.",
            },
          }),
        { times: 1 },
      );
      await page.locator("footer input[type=email]").fill(email);
      await page.locator("footer .subscribe button").click();
      await page.locator("footer [role=alert]").waitFor();
      await shot("error", "footer .subscribe");
      await page.locator("footer .subscribe button").click();
      await page.getByText("Check your inbox", { exact: true }).waitFor();
      await shot("inbox", "footer .subscribe");
      const events = await page.evaluate(() =>
        window.dataLayer
          .filter((e) => e[1]?.startsWith?.("newsletter_"))
          .map((e) => e[1]),
      );
      assert.deepEqual(events, [
        "newsletter_form_start",
        "newsletter_submit",
        "newsletter_error",
        "newsletter_submit",
        "newsletter_signup",
      ]);
      for (const status of [
        "ok",
        "expired",
        "invalid",
        "preferences",
        "error",
      ]) {
        await go("/newsletter/confirmed?status=" + status);
        await shot("confirmed-" + status);
      }
      await go("/newsletter/unsubscribed?status=ok");
      await shot("unsubscribed");
      const mail = fs
        .readdirSync(".newsletter-outbox")
        .map((f) => JSON.parse(fs.readFileSync(".newsletter-outbox/" + f)))
        .find((m) => m.to === email);
      for (const [name, html] of [
        ["mail-confirm", mail.html],
        [
          "mail-digest",
          fs.readFileSync(".newsletter-issues/preview.html", "utf8"),
        ],
      ]) {
        await page.goto("about:blank");
        await page.setContent(html);
        if (name === "mail-confirm") {
          const action = page.getByRole("link", { name: "Confirm my email" });
          assert(
            await action.evaluate(
              (a) =>
                a.closest("td").bgColor === "#7cff6b" &&
                a.getBoundingClientRect().height >= 44,
            ),
          );
          assert(mail.text.includes(await action.getAttribute("href")));
        }
        await shot(name);
      }
      await page.close();
    }
} finally {
  await browser.close();
}
