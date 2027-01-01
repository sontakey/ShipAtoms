// Serve a local production build under the production origin. Never forward hits.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:3328";
assert.equal(new URL(base).hostname, "127.0.0.1");
const browser = await chromium.launch({ channel: "chrome" });
const origin = "https://shipatoms.com";
try {
  for (const country of ["DE", "US", "DNT", "GPC"]) {
    const ctx = await browser.newContext({
      viewport: { width: 375, height: 812 },
      serviceWorkers: "block",
    });
    const hits = [],
      tags = [];
    await ctx.route("**/*", async (r) => {
      const request = r.request(),
        u = new URL(request.url());
      if (u.origin === origin) {
        const response = await r.fetch({
          url: base + u.pathname + u.search,
          headers: { "x-vercel-ip-country": country },
        });
        return r.fulfill({ response });
      }
      if (
        u.hostname === "www.googletagmanager.com" &&
        u.pathname === "/gtag/js"
      ) {
        tags.push(u.pathname);
        // Fetch only the public library without a browser referrer or visitor cookies.
        const response = await fetch(u, {
          headers: { "user-agent": "Mozilla/5.0" },
        });
        return r.fulfill({
          contentType: "application/javascript",
          body: await response.text(),
        });
      }
      if (
        u.hostname.endsWith("google-analytics.com") &&
        u.pathname.endsWith("/collect")
      )
        hits.push(
          decodeURIComponent(u.search + " " + (request.postData() || "")),
        );
      return r.fulfill({ status: 204 });
    });
    await ctx.addInitScript((country) => {
      if (country === "DNT")
        Object.defineProperty(navigator, "doNotTrack", { value: "1" });
      if (country === "GPC")
        Object.defineProperty(navigator, "globalPrivacyControl", {
          value: true,
        });
      document.addEventListener(
        "click",
        (e) => {
          if (e.target.closest("a[data-purchase]")) e.preventDefault();
        },
        true,
      );
    }, country);
    const page = await ctx.newPage();
    page.on("pageerror", (e) => console.error(e.message));
    const cookies = async () =>
      Object.fromEntries((await ctx.cookies()).map((x) => [x.name, x.value]));
    const commands = () =>
      page.evaluate(() =>
        Array.from(window.dataLayer || [], (a) => Array.from(a)),
      );
    await page.goto(
      origin +
        "/products/raspberry-pi-pico-2?internal=1&utm_source=demo&q=private-search",
    );
    await page.waitForLoadState("networkidle");
    if (country === "DNT" || country === "GPC") {
      assert.equal(tags.length, 0);
      assert(!(await cookies()).sa_vid);
      console.log(country, "suppressed");
      await ctx.close();
      continue;
    }
    const list = await commands();
    const defaults = list.findIndex(
      (a) => a[0] === "consent" && a[1] === "default",
    );
    assert(
      defaults >= 0 && defaults < list.findIndex((a) => a[0] === "config"),
    );
    assert.equal(
      list[defaults][2].analytics_storage,
      country === "US" ? "granted" : "denied",
    );
    if (country === "DE") {
      assert(!(await cookies()).sa_vid);
      assert(!(await cookies())._ga);
      await page.getByRole("button", { name: "Accept", exact: true }).click();
      assert(
        (await commands()).some((a) => a[0] === "consent" && a[1] === "update"),
      );
    }
    const jar = await cookies();
    assert(jar.sa_vid && jar.sa_ft && jar.sa_lt);
    await page.locator(".buy-panel summary").first().click();
    await page.locator('a[data-purchase^="amazon"]').first().click();
    await page.waitForTimeout(6000);
    const events = (await commands()).filter((a) => a[0] === "event");
    for (const name of ["affiliate_click", "purchase_click", "page_view"])
      assert.equal(events.filter((a) => a[1] === name).length, 1);
    assert(
      events.every(
        (a) =>
          a[2].traffic_type === "internal" && a[2].page_type === "products",
      ),
    );
    assert.equal(
      events.find((a) => a[1] === "affiliate_click")[2].ft_source,
      "demo",
    );
    assert(
      !hits.join("").includes("private-search") &&
        !hits.join("").includes("internal=1"),
    );
    console.log(hits.map((x) => x.match(/tid=[^&]+|gcs=\w+|en=\w+/g)));
    console.log(
      country,
      "defaults, cookies, aliases OK",
      tags.length,
      "tag requests",
      hits.length,
      "collect requests",
      hits.some((h) => h.includes("affiliate_click")),
      "affiliate hit",
      !!jar._ga,
      "GA cookie",
    );
    assert(
      hits.some(
        (h) => h.includes("en=affiliate_click") && h.includes("gcs=G111"),
      ),
    );
    assert.equal(hits.join(" ").match(/en=page_view\b/g)?.length, 1);
    await page.goto(origin + "/catalog?internal=0&utm_source=return");
    await page.waitForLoadState("networkidle");
    const second = await cookies();
    assert(!second.sa_internal);
    assert.equal(second.sa_vid, jar.sa_vid);
    assert.equal(second.sa_ft, jar.sa_ft);
    assert.equal(JSON.parse(decodeURIComponent(second.sa_lt)).source, "return");
    const button = page.locator(".card-save").first();
    await button.click();
    await button.click();
    for (const name of ["save_project", "unsave_project"])
      assert(
        (await commands()).some(
          (a) => a[1] === name && a[2].placement === "card",
        ),
      );
    if (country === "US") {
      await page.goto(origin + "/collections/esp32-s3");
      await page.waitForLoadState("networkidle");
      const card = page.locator(".card-save").first();
      await card.click();
      assert(
        (await commands()).some(
          (a) => a[1] === "save_project" && a[2].placement === "card",
        ),
      );
      await page.goto(origin + "/projects/ruvnet--ruview");
      await page.waitForLoadState("networkidle");
      await page.locator(".project-save button").first().click();
      assert(
        (await commands()).some(
          (a) => a[1] === "save_project" && a[2].placement === "detail",
        ),
      );
      await ctx.grantPermissions(["clipboard-write"], { origin });
      await page
        .getByRole("button", { name: "Copy shortlist link" })
        .first()
        .click();
      await page.waitForFunction(() =>
        window.dataLayer.some((a) => a[1] === "share_shortlist"),
      );
      await page.locator(".bench-list button").first().click();
      assert(
        (await commands()).some(
          (a) => a[1] === "unsave_project" && a[2].placement === "workbench",
        ),
      );
      console.log("Collection, detail, copy and workbench removal OK");
    }
    await page.getByRole("button", { name: "Cookie settings" }).click();
    await page.getByRole("button", { name: "Decline" }).click();
    await page.waitForLoadState("networkidle");
    assert(!(await cookies()).sa_vid);
    await page.goto(origin + "/absent-analytics-page");
    await page.waitForLoadState("networkidle");
    assert(
      (await commands()).some(
        (a) =>
          a[1] === "page_view" &&
          a[2].page_type === "404" &&
          a[2].page_path === "/404",
      ),
    );
    assert(!(await cookies())._ga);
    console.log(country, "attribution, saves, revoke and 404 OK");
    await ctx.close();
  }
} finally {
  await browser.close();
}
