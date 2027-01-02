// Run with node --import tsx scripts/pcb-art-marketplace.mjs against next start.
// Quote windows are handled locally. No files or orders go to a manufacturer.
import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { unzipSync, strFromU8 } from "fflate";
import sharp from "sharp";
import {
  badgePath,
  findOriginal,
  originalPath,
  originalZip,
  originals,
  marketPath,
  remixPath,
  categories,
} from "../lib/pcb-art-studio/originals.ts";
import { starterPresets } from "../lib/pcb-art-studio/design.ts";
import { compose } from "../lib/pcb-art-studio/artwork.ts";
import { silkFont } from "../lib/pcb-art-studio/lettering.server.ts";
import { inspectArchive } from "../lib/pcb-art-studio/validate.ts";
import { templateFor } from "../lib/pcb-art-studio/templates.ts";
import { parseDesign, studioPath } from "../lib/pcb-art-studio/share.ts";
import { printFor } from "../lib/pcb-art-studio/prints.ts";
import { merchant } from "../lib/merchant.ts";
import { orderDestination } from "../lib/pcb-art-studio/fabricators.ts";

const site = process.env.BASE || "http://127.0.0.1:3598";
const folder = process.env.PCB_EVIDENCE || "verification/pcb-marketplace";
mkdirSync(folder, { recursive: true });
const webkitHandoffs = process.argv.includes("--webkit-handoffs");
const editionChecks = process.argv.includes("--editions");
const browser =
  webkitHandoffs || process.argv.includes("--webkit")
    ? await webkit.launch()
    : await chromium.launch({
        channel: "chrome",
        args: ["--disable-background-networking"],
      });
const report = {
  site,
  pages: {},
  handoffs: [],
  filters: {},
  shots: [],
  audits: [],
  errors: [],
  blocked: [],
  remixes: [],
};
const quotes = ["PCBWay", "Elecrow", "JLCPCB"];
const quoteUrls = quotes.map(
  (fab) => merchant(orderDestination(fab))?.href || orderDestination(fab),
);
async function setup(width, height, theme = "light", motion = "reduce") {
  const mobile = width <= 850;
  const context = await browser.newContext({
    baseURL: site,
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: mobile ? 2 : 1,
    reducedMotion: motion,
  });
  await context.route("**/*", (route) => {
    const r = route.request();
    if (quoteUrls.includes(r.url())) {
      assert.equal(r.method(), "GET");
      report.blocked.push(r.url());
      return route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<title>Quote intercepted</title>",
      });
    }
    if (
      (r.url().startsWith(site + "/") && r.method() === "GET") ||
      r.url().startsWith("blob:")
    )
      return route.continue();
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => report.errors.push(e.message));
  await page.addInitScript((color) => {
    localStorage.setItem("sa-dismiss", String(Date.now() + 3600000));
    localStorage.setItem("shipatoms-theme-v2", color);
  }, theme);
  return page;
}
async function visit(page, path) {
  const response = await page.goto(path, { waitUntil: "load" });
  assert.equal(response.status(), 200, path);
  const size = (await response.body()).length;
  assert.ok(
    size < 400000,
    path + " exceeds the HTML budget at " + size + " bytes",
  );
  report.pages[path] = size;
  await page.evaluate(() => document.fonts.ready);
  if (path.startsWith(marketPath)) {
    if (path !== marketPath) {
      const actions = page.locator(".lead-actions");
      for (const name of ["Order this board", "Personalize"]) {
        const link = actions.getByRole("link", { name, exact: true });
        const rect = await link.boundingBox();
        assert.ok(
          rect &&
            rect.y >= 0 &&
            rect.y + rect.height <= page.viewportSize().height,
          path + " " + name + " below fold",
        );
      }
    }
    const schema = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((scripts) =>
        scripts.flatMap((n) => {
          const json = JSON.parse(n.textContent);
          return json["@graph"] || [json];
        }),
      );
    const works = schema.filter((n) => n["@type"] === "CreativeWork");
    assert.equal(works.length, path === marketPath ? originals.length : 1);
    for (const w of works) {
      assert.equal(w.image["@type"], "ImageObject");
      assert.equal(w.creator.name, "ShipAtoms Originals");
    }
    assert.doesNotMatch(JSON.stringify(schema), /"@type":"(Product|Offer)"/);
    assert.equal(
      await page.locator("link[rel=canonical]").getAttribute("href"),
      "https://shipatoms.com" + path,
    );
    assert.equal(
      await page.locator('meta[name="twitter:card"]').getAttribute("content"),
      "summary_large_image",
    );
  }
}
async function audit(page, name) {
  if (![390, 1440].includes(page.viewportSize().width)) return;
  if (!(await page.evaluate(() => !!window.axe)))
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const selector = name.endsWith("-home")
    ? 'section[aria-labelledby="pcb-art"]'
    : name.includes("badge-quote")
      ? "main article"
      : name.includes("-edit-")
        ? ".pcbApp"
        : ".artMarket";
  const violations = await page.evaluate(async (sel) => {
    const result = await window.axe.run(sel, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
      },
    });
    return result.violations.map((v) => ({
      id: v.id,
      issues: v.nodes.map((n) => [n.target, n.failureSummary]),
    }));
  }, selector);
  if (violations.length)
    console.log("Accessibility", name, JSON.stringify(violations));
  report.audits.push({ name, violations });
}
async function shot(page, name) {
  await page.waitForTimeout(200);
  const layout = await page.evaluate(() => {
    const visible = [
      ...document.querySelectorAll(
        ".artMarket button,.artMarket .btn,.artMarket a,.pcbSteps button,.pcbElements button,.pcbSlot .seg button,.pcbSlot input,main article form button,main article form input:not([hidden])",
      ),
    ].filter((el) => el.getClientRects().length && !el.closest("[inert]"));
    const short = visible
      .filter((el) => Math.min(el.offsetWidth, el.offsetHeight) < 44)
      .map((el) => [
        el.className,
        el.textContent,
        el.offsetHeight,
        el.offsetWidth,
      ]);
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      short,
    };
  });
  await page.screenshot({
    path: folder + "/" + name + ".png",
    scale: "css",
    animations: "disabled",
  });
  report.shots.push({ name, ...layout });
  assert.equal(layout.overflow, 0, name + " overflow");
  if (layout.short.length) console.log("Short targets", name, layout.short);
  if (/^\d+-/.test(name)) await audit(page, name);
}
const btn = (page, name) => page.getByRole("button", { name, exact: true });
const ready = (page) => page.locator('.pcbProof[data-ready="yes"]').waitFor();
async function windows(page, fab, original, batch) {
  const link = page.locator(".pcbFab a");
  const expected = quoteUrls[quotes.indexOf(fab)];
  assert.equal(await link.getAttribute("href"), expected);
  assert.equal(await link.getAttribute("target"), "_blank");
  assert.equal(
    await link.getAttribute("rel"),
    fab === "JLCPCB" ? "noopener noreferrer" : "sponsored nofollow noopener",
  );
  assert.equal(
    (await link.textContent()).includes("commission"),
    fab !== "JLCPCB",
  );
  const [popup, file] = await Promise.all([
    page.waitForEvent("popup"),
    page.waitForEvent("download"),
    page.viewportSize().width <= 850 ? link.tap() : link.click(),
  ]);
  await popup.waitForLoadState("domcontentloaded");
  assert.equal(popup.url(), expected);
  assert.equal(await popup.title(), "Quote intercepted");
  await popup.close();
  const bytes = readFileSync(await file.path());
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (original?.archive) {
    assert.equal(digest, original.archive.sha256);
    assert.equal(file.suggestedFilename(), original.slug + "-gerbers.zip");
    const files = unzipSync(bytes);
    assert.ok(files[original.slug + "-F_Cu.gtl"]);
    assert.equal(Object.keys(files).length, 10);
  } else {
    const readme = strFromU8(unzipSync(bytes)["README.txt"]);
    assert.ok(readme.includes(batch + " copies / " + fab), readme);
  }
  await page
    .locator(".pcbRevision")
    .first()
    .filter({ hasText: digest })
    .waitFor({ state: "attached" });
  report.handoffs.push({
    width: page.viewportSize().width,
    fab,
    batch,
    source: original?.slug || "studio",
    sha256: digest,
    bytes: bytes.length,
  });
}
async function chooseFab(page, name) {
  await page.locator(".pcbRates button").filter({ hasText: name }).click();
  await page
    .locator('.pcbRates button[aria-pressed="true"]')
    .filter({ hasText: name })
    .waitFor();
}
async function gallery(page) {
  await visit(page, marketPath);
  await page.locator(".artCard").first().waitFor();
  assert.equal(await page.locator(".artSlot").count(), 12);
  assert.equal(await page.locator(".artUpcoming").count(), 0);
  assert.equal(
    await page.locator(".artDropLinks a").first().getAttribute("href"),
    marketPath + "/sa-z08-goat",
  );
  assert.equal(
    await page.locator(".artSlot .artCard").count(),
    originals.filter((i) => i.zodiac).length,
  );
  assert.equal(
    await page.locator(".artUpcoming a,.artUpcoming img").count(),
    0,
  );
  assert.equal(await page.locator(".artCard").count(), originals.length);
  assert.deepEqual(
    await page
      .locator(".artCard > a")
      .evaluateAll((els) => els.map((el) => el.pathname).sort()),
    originals.map(originalPath).sort(),
  );
  assert.equal(await page.locator(".artCard video").count(), 0);
  const program = await page.locator(".artCreators").innerText();
  for (const percent of ["30%", "25%", "20%"])
    assert.ok(program.includes(percent));
  assert.equal(
    await page.locator(".artCreators a").getAttribute("href"),
    "mailto:hello@shipatoms.com?subject=PCB%20Art%20Marketplace%20Creator%20Application",
  );
  for (const c of categories) {
    await btn(page, c).click();
    const rows = originals.filter(
      (item) => c === "All" || item.categories.includes(c),
    );
    assert.deepEqual(
      await page
        .locator(".artCard")
        .evaluateAll((els) => els.map((el) => el.dataset.slug).sort()),
      rows.map((item) => item.slug).sort(),
    );
    report.filters[c] = rows.length;
  }
  await page.reload();
  await page.locator(".artCard[data-slug=nocturne]").waitFor();
  await page.waitForFunction(
    () => document.querySelectorAll(".artCard").length === 1,
  );
  await page.goBack();
  await page.waitForFunction(
    () =>
      document.querySelector(".artCard")?.dataset.slug ===
        "mount-fuji-torii-reflection" &&
      document.querySelectorAll(".artCard").length === 3,
  );
  await page.goForward();
  await page.waitForFunction(
    () => document.querySelectorAll(".artCard").length === 1,
  );
  await btn(page, "All").click();
  await page.mouse.move(1, 1);
  await page.locator(".artCard[data-slug=texas-capitol-first-frost]").hover();
  await page.waitForTimeout(300);
  assert.equal(
    await page.locator(".artCard video").count(),
    0,
    "reduced motion starts on click only",
  );
  await page
    .locator(".artCard[data-slug=mount-fuji-torii-reflection] .artPlay")
    .click();
  await page.waitForFunction(
    () => document.querySelector(".artCard video")?.currentTime > 0.1,
  );
  await page
    .locator(".artCard[data-slug=mount-fuji-torii-reflection] .artPlay")
    .click();
  assert.equal(await page.locator(".artCard video").count(), 0);
  const starter = page.locator(".artCard").nth(3);
  await starter.locator(".artPlay").click();
  await starter.locator('[data-ready="1"][data-motion="card"]').waitFor();
  await shot(page, "starter-sweep");
  await page.keyboard.press("Escape");
  await starter.locator(".artLive").waitFor({ state: "detached" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator(".artCard[data-slug=texas-capitol-first-frost]").hover();
  await page.waitForFunction(
    () => document.querySelector(".artCard video")?.currentTime > 0.45,
  );
  await shot(page, "gallery-motion");
  await page.locator(".artCard").nth(3).hover();
  await page.locator('.artCard [data-ready="1"]').waitFor();
  await page.mouse.move(0, 0);
  assert.equal(await page.locator(".artCard video").count(), 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
}
async function detail(page, item, index) {
  console.log("Detail", item.slug);
  await visit(page, originalPath(item));
  const work = printFor(item);
  assert.ok(
    (await page.locator(".artSpec").first().innerText()).includes(work.label),
  );
  assert.equal(await page.locator(".spec-list > div").count(), 9);
  await page
    .locator(".artPrint")
    .first()
    .evaluate((el) => el.decode());
  if (index < 3 || index === 6) await shot(page, "desktop-" + item.slug);
  await btn(page, "Back").click();
  await page.locator(".artViewer .artPrint").evaluate((el) => el.decode());
  assert.equal(
    await page.locator(".artViewer figcaption > span").textContent(),
    "Fig. 02 Back",
  );
  await btn(page, "Angle").click();
  await page.locator(".artMacro").evaluate((el) => el.decode());
  if (item.sweep) {
    await btn(page, "Light sweep").click();
    await page.waitForFunction(
      () => document.querySelector(".artViewer video")?.currentTime > 0.25,
    );
    assert.ok(
      await page
        .locator(".artViewer video")
        .evaluate((el) => el.muted && el.preload === "none"),
    );
  }
  await page
    .locator(".artViewer .seg")
    .getByText("3D", { exact: true })
    .click();
  await page.locator('.artViewer [data-ready="1"]').waitFor();
  await btn(page, "Show back").click();
  await btn(page, "Reset 3D view").click();
  if (index === 1) {
    await shot(page, "desktop-live");
    await audit(page, "desktop-live");
  }
  await page
    .getByRole("link", { name: "Order this board", exact: true })
    .click();
  await ready(page);
  await btn(page, "10 boards").click();
  await ready(page);
  if (index === 1) await shot(page, "desktop-order");
  const fab = quotes[index % 3];
  await chooseFab(page, fab);
  if (!item.archive) {
    await page.waitForSelector('.pcbProof:not([data-ready="pending"])');
    if (await btn(page, "Apply wide margins").count())
      await btn(page, "Apply wide margins").click();
  }
  await ready(page);
  await windows(page, fab, item, 10);
  assert.equal(
    await page.locator(".lead-actions a").last().getAttribute("href"),
    remixPath(item),
  );
  await page.locator(".lead-actions a").last().click();
  await page.waitForSelector('.pcbStage[aria-busy="false"]');
  await page.waitForFunction(
    () =>
      document
        .querySelector(".pcbSteps button[aria-current]")
        ?.getAttribute("title") === "Art",
  );
  await page.waitForTimeout(350);
  const code = await page.evaluate(
    () => JSON.parse(localStorage.getItem("pcb-studio-v2")).code,
  );
  assert.deepEqual(parseDesign(code), starterPresets[item.starter]);
  if (index === 1) {
    await page.locator('.pcbLive [data-ready="1"]').waitFor();
    await shot(page, "desktop-remix");
  }
}
async function originalSafety(page) {
  const texas = originals[0];
  const zip = site + originalZip(texas);
  let requests = 0;
  await page.route(zip, (route) => {
    requests++;
    if (requests === 1)
      return route.fulfill({
        status: 200,
        body: Buffer.from("incorrect archive"),
      });
    return route.continue();
  });
  await visit(page, originalPath(texas));
  await page
    .getByRole("link", { name: "Order this board", exact: true })
    .click();
  await btn(page, "Retry checks").waitFor();
  assert.equal(await page.locator(".pcbFab a").count(), 0);
  assert.ok(await btn(page, "Download Gerber ZIP").isDisabled());
  await btn(page, "Retry checks").click();
  await ready(page);
  await chooseFab(page, "OSH Park");
  await page.locator(".pcbProof[data-ready=no]").waitFor();
  assert.equal(await page.locator(".pcbFab a").count(), 0);
  assert.ok(await btn(page, "Download Gerber ZIP").isDisabled());
  await chooseFab(page, "PCBWay");
  await ready(page);
  await btn(page, "10 boards").click();
  await ready(page);
  assert.equal(
    requests,
    2,
    "reuse only the verified file when changing batches and profiles",
  );
  assert.match(
    await page.locator(".pcbHandoff").innerText(),
    /blue.*matte black/i,
  );
  await page.unroute(zip);
  report.originalSafety = {
    tamperBlocked: true,
    retry: true,
    incompatibleShopBlocked: true,
    reuse: true,
  };
}
// A failed archive write must never leave subsequent orders stuck in
// "Saving export". WebKit private browsing uses different IndexedDB storage.
async function mobileHandoffs(page, item) {
  for (const [index, fab] of quotes.entries()) {
    await chooseFab(page, fab);
    await ready(page);
    await windows(page, fab, item, 5);
    const receipts = page.locator(".pcbRevision");
    await receipts.nth(index).waitFor({ state: "attached" });
    assert.ok((await receipts.first().textContent()).includes(fab));
  }
  await page.locator(".pcbExports summary").tap();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    btn(page, "Saved ZIP").first().tap(),
  ]);
  const bytes = readFileSync(await file.path());
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    item.archive.sha256,
  );
  report.reopened = file.suggestedFilename();
}
async function quoteTest(page, width) {
  await visit(page, badgePath);
  const form = page.getByRole("form", { name: "Badge quote request" });
  // Never send a real quote, including on localhost. Route validation and
  // Resend error handling have separate tests with a stubbed transport.
  let posted;
  await page.route("**/api/pcb-art-event-badges", async (route) => {
    assert.equal(route.request().method(), "POST");
    posted = route.request().postDataJSON();
    await route.fulfill({
      json: { mock: true, message: "Preview only. No email was sent." },
    });
  });
  await shot(page, width + "-badge-quote");
  const fields = {
    name: "Morgan",
    email: "morgan@example.test",
    event: "Hardware meetup",
    date: "2099-02-06",
    quantity: "100",
    notes: "Purple mask and a lanyard slot.",
  };
  for (const [name, value] of Object.entries(fields))
    await form.locator('[name="' + name + '"]').fill(value);
  await form.getByRole("button", { name: "Request a quote" }).click();
  await form.getByText("Preview only. No email was sent.").waitFor();
  assert.deepEqual(posted, { ...fields, website_confirm: "" });
  await shot(page, width + "-badge-quote-mock");
}
async function personalize(width, height, slug) {
  const page = await setup(width, height);
  const item = findOriginal(slug),
    spec = templateFor(starterPresets[item.starter]);
  const label = width + "-" + slug;
  console.log("Personalize", label);
  await visit(page, originalPath(item));
  await page.locator(".artViewer .artPrint").evaluate((el) => el.decode());
  await shot(page, label + "-listing");
  await btn(page, "Back").click();
  await page.locator(".artViewer .artPrint").evaluate((el) => el.decode());
  await shot(page, label + "-reverse");
  await page.getByRole("link", { name: "Personalize", exact: true }).click();
  const step = (index) => page.locator(".pcbSteps button").nth(index).click();
  const settled = async () => {
    await page.locator('.pcbStage[aria-busy="false"]').waitFor();
    await page.locator(".pcbLiveCheck[data-error=false]").waitFor();
    await page.locator('.pcbLive [data-ready="1"]').waitFor();
  };
  await settled();
  const title = page.getByLabel(spec.text_slots[0].label, { exact: true });
  await title.fill("ALEX 2027");
  await page
    .locator(".pcbSlot")
    .first()
    .getByText("White ink", { exact: true })
    .click();
  await settled();
  await shot(page, label + "-edit-front");
  const element = spec.elements.find((e) => e.bare) ?? spec.elements[0];
  const toggle = page
    .locator(".pcbElements button")
    .filter({ hasText: element.label });
  await toggle.click();
  await settled();
  assert.equal(await toggle.getAttribute("aria-pressed"), "false");
  await btn(page, "Back side").click();
  for (const [name, value] of [
    ["Maker mark", "SA"],
    ["Edition", "07 / 100"],
    ["Message", "Made for Alex"],
  ])
    await page.getByLabel(name, { exact: true }).fill(value);
  await settled();
  const visible = await page
    .getByLabel("Message", { exact: true })
    .evaluate((input) => {
      const r = input.getBoundingClientRect(),
        v = input.closest(".pcbScroll").getBoundingClientRect();
      return r.top >= v.top && r.bottom <= v.bottom && r.bottom <= innerHeight;
    });
  assert.ok(visible, label + " focused message is clipped");
  await shot(page, label + "-edit-back");
  if (width > 850) await btn(page, "Share").click();
  else {
    await step(4);
    await btn(page, "Share a remix link or PNG").click();
  }
  const url = new URL(await page.getByLabel("Remix link").inputValue());
  const code = url.pathname.split("/").at(-1);
  const design = parseDesign(code);
  assert.equal(design.templateId, slug);
  assert.equal(design.inscriptions[spec.text_slots[0].id], "ALEX 2027");
  assert.equal(design.inks[spec.text_slots[0].id], "ink");
  assert.equal(design.inscriptions.back_message, "Made for Alex");
  assert.equal(design.inscriptions.back_edition_no, "07 / 100");
  assert.equal(design.inscriptions.maker, "SA");
  assert.equal(design.toggles[element.id], false);
  await visit(page, url.pathname);
  await btn(page, "Remix this board").waitFor();
  await settled();
  assert.equal(await title.inputValue(), "ALEX 2027");
  await shot(page, label + "-edit-shared");
  const og = new URL(
    await page
      .locator('meta[property="og:image"]')
      .first()
      .getAttribute("content"),
  );
  assert.equal(og.searchParams.get("code"), code);
  assert.equal(
    await page.locator('meta[name="twitter:card"]').getAttribute("content"),
    "summary_large_image",
  );
  const image = await page.request.get(og.pathname + og.search);
  assert.equal(image.status(), 200);
  const pixels = await image.body(),
    meta = await sharp(pixels).metadata();
  assert.deepEqual([meta.width, meta.height, meta.format], [1200, 630, "png"]);
  writeFileSync(folder + "/" + label + "-og.png", pixels);
  await title.fill("ALEX 2028");
  await page.locator(".pcbRemix").waitFor({ state: "detached" });
  await settled();
  assert.equal(new URL(page.url()).pathname, studioPath);
  if (!(await btn(page, "Undo").count())) await btn(page, "More").click();
  await btn(page, "Undo").click();
  await settled();
  assert.equal(await title.inputValue(), "ALEX 2027");
  await step(5);
  await ready(page);
  await shot(page, label + "-edit-order");
  if (item.zodiac) {
    const list = page.locator(".pcbRates");
    assert.match(await list.innerText(), /\$17\.55/);
    assert.match(await list.innerText(), /Advanced only/);
    await chooseFab(page, "OSH Park");
    await page.locator(".pcbProof[data-ready=no]").waitFor();
    assert.match(
      await page.locator(".pcbProof").innerText(),
      /0\.1524 mm.*0\.127 mm/,
    );
    assert.equal(await page.locator(".pcbFab a").count(), 0);
    assert.equal(await btn(page, "Use purple, 1.6 mm and gold").count(), 0);
    assert.ok(await btn(page, "Download Gerber ZIP").isDisabled());
    await chooseFab(page, "Elecrow");
    await ready(page);
    assert.match(
      await page.locator(".pcbHandoff .pcbJob").innerText(),
      /Elecrow Advanced PCB/,
    );
    if (width <= 390) {
      const order = await page.locator(".pcbFab a").boundingBox();
      const steps = await page.locator(".pcbSteps").boundingBox();
      assert.ok(
        order.height >= 44 && order.y + order.height <= steps.y,
        label + " quote link is clipped",
      );
    }
    await shot(page, label + "-edit-advanced");
    await chooseFab(page, "PCBWay");
    await ready(page);
  }
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    btn(page, "Download Gerber ZIP").click(),
  ]);
  const bytes = readFileSync(await file.path());
  const hash = createHash("sha256").update(bytes).digest("hex");
  assert.notEqual(hash, item.archive.sha256);
  const b = compose({ design }, silkFont());
  const proof = inspectArchive(bytes, b, "PCBWay", 5);
  assert.equal(
    proof.readyToHash,
    true,
    JSON.stringify(proof.list().filter((c) => c.status === "failed")),
  );
  report.remixes.push({
    width,
    slug,
    hash,
    bytes: bytes.length,
    checks: proof.list(),
  });
  if (width === 390 || width === 1440) await quoteTest(page, width);
  await page.context().close();
}
async function layout(width, height, theme = "light") {
  const page = await setup(width, height, theme);
  const prefix = width + "-" + theme;
  console.log("Layout", prefix);
  await visit(page, marketPath);
  await page
    .locator(".artPrint")
    .first()
    .evaluate((el) => el.decode());
  await shot(page, prefix + "-gallery");
  if (width <= 390 && theme === "light") {
    // The heavier active label must not push the last filter onto a third row.
    const filters = page.locator(".artGallery .filter-chips > button");
    for (const category of [...categories.slice(1), "All"]) {
      await btn(page, category).tap();
      const rows = await filters.evaluateAll(
        (buttons) => new Set(buttons.map((b) => b.offsetTop)).size,
      );
      assert.ok(rows <= 2, prefix + " filter rows for " + category);
    }
  }
  const fuji = originals[1];
  if (width === 390 && theme === "light") {
    await page
      .locator(".artCard[data-slug=mount-fuji-torii-reflection] .artPlay")
      .tap();
    await page.waitForFunction(
      () => document.querySelector(".artCard video")?.currentTime > 0,
    );
    await page
      .locator(".artCard[data-slug=mount-fuji-torii-reflection] .artPlay")
      .tap();
  }
  await visit(page, originalPath(fuji));
  await page
    .locator(".artPrint")
    .first()
    .evaluate((el) => el.decode());
  await shot(page, prefix + "-detail");
  await page
    .getByRole("link", { name: "Order this board", exact: true })
    .click();
  await ready(page);
  await shot(page, prefix + "-order");
  if (width === 390 && theme === "light") await mobileHandoffs(page, fuji);
  await visit(page, "/");
  const shelf = page.locator('section[aria-labelledby="pcb-art"]');
  await shelf.scrollIntoViewIfNeeded();
  const links = await shelf
    .locator("a")
    .evaluateAll((els) => els.map((a) => a.pathname));
  assert.ok(links.includes(studioPath) && links.includes(marketPath));
  assert.equal(links.filter((x) => x.startsWith(marketPath + "/")).length, 5);
  await shelf
    .locator("img")
    .evaluateAll((els) => Promise.all(els.map((el) => el.decode())));
  assert.equal(await shelf.locator("img:not([loading=lazy])").count(), 0);
  await shelf.evaluate((el) =>
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY - 72,
      behavior: "instant",
    }),
  );
  await shot(page, prefix + "-home");
  await page.context().close();
}
async function wizard() {
  const page = await setup(390, 844);
  await visit(page, studioPath);
  await page.waitForSelector(".pcbUpload:enabled");
  await page.waitForSelector(".pcbDockViewport");
  await page.locator(".pcbLive .pcb3dRoot").tap();
  await page.locator('.pcbLive [data-ready="1"]').waitFor();
  for (const name of ["Start", "Art", "Style", "Board", "Preview", "Order"]) {
    await page
      .locator(".pcbSteps")
      .getByRole("button", { name, exact: true })
      .tap();
    const rule = await page
      .locator(".pcbSteps button[aria-current]")
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return [
          style.borderTopLeftRadius,
          parseFloat(style.borderLeftWidth),
          Number(style.fontWeight),
        ];
      });
    assert.ok(rule[0] === "0px" && rule[1] >= 2 && rule[2] >= 600);
    if (name === "Start") {
      const presets = page.locator(".pcbGallery .pcbPreset");
      const cards = originals.filter((o) => o.zodiac);
      assert.equal(await presets.count(), 6);
      assert.match(await presets.first().innerText(), /Fire Goat 2027/i);
      await btn(page, "Zodiac").tap();
      assert.equal(await presets.count(), cards.length);
      for (const card of cards) {
        const spec = templateFor(starterPresets[card.starter]);
        assert.equal(await presets.filter({ hasText: spec.name }).count(), 1);
      }
      await shot(page, "390-edit-starters");
      await btn(page, "Classic").tap();
      assert.equal(await presets.count(), 5);
      await btn(page, "Personalize").tap();
    }
    if (name === "Art") {
      await btn(page, "Hatch").tap();
      await page.getByLabel("Contrast", { exact: true }).press("ArrowRight");
    }
    if (name === "Style") await btn(page, "Forest").tap();
    if (name === "Preview") {
      await btn(page, "Light sweep").tap();
      await page.waitForSelector('.pcbLive [data-motion="intro"]');
      await page.locator(".pcbLive canvas:not(.pcbTrace)").tap();
      await page.waitForSelector('.pcbLive [data-motion="still"]');
    }
  }
  await ready(page);
  await windows(page, "PCBWay", undefined, 5);
  await btn(page, "10 boards").tap();
  await chooseFab(page, "Elecrow");
  await page.waitForSelector('.pcbProof:not([data-ready="pending"])');
  if (await btn(page, "Apply wide margins").count())
    await btn(page, "Apply wide margins").tap();
  await ready(page);
  await windows(page, "Elecrow", undefined, 10);
  await page.context().close();
}
try {
  if (editionChecks) {
    for (const [width, height, slug] of [
      [390, 844, "sa-z08-goat"],
      [1440, 900, "sa-z05-dragon"],
      [320, 640, "sa-z03-tiger"],
      [844, 390, "mount-fuji-torii-reflection"],
    ])
      await personalize(width, height, slug);
  } else if (webkitHandoffs) {
    const page = await setup(390, 844);
    const fuji = originals[1];
    await visit(page, originalPath(fuji));
    await page
      .getByRole("link", { name: "Order this board", exact: true })
      .tap();
    await ready(page);
    await mobileHandoffs(page, fuji);
    await page.context().close();
  } else if (!process.argv.includes("--layouts")) {
    const page = await setup(1440, 900);
    await gallery(page);
    await originalSafety(page);
    for (const [index, item] of originals.entries())
      await detail(page, item, index);
    await page.context().close();
    await wizard();
  }
  if (!editionChecks && !webkitHandoffs && !process.argv.includes("--flow")) {
    for (const [w, h] of [
      [1440, 900],
      [390, 844],
      [360, 780],
      [320, 640],
      [768, 1024],
      [1024, 768],
      [844, 390],
    ]) {
      for (const theme of ["light", "dark"]) await layout(w, h, theme);
    }
  }
  assert.equal(report.blocked.length, report.handoffs.length);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(
    report.shots.flatMap((s) => s.short),
    [],
  );
  assert.deepEqual(
    report.audits.flatMap((s) => s.violations),
    [],
  );
} finally {
  writeFileSync(folder + "/results.json", JSON.stringify(report, null, 2));
  await browser.close();
}
