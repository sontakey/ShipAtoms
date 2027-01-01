import { meaningfulFacts } from "../lib/searchFacts";
import registry from "../data/page-dates.json";
import { test } from "node:test";
import assert from "node:assert/strict";
import config from "../next.config";
import { pages, index, pageInfo, directory, scoped } from "../lib";
import { items } from "../lib/unified";
import { hubs, match } from "../lib/filters";
import { listing } from "../lib/listings";
import { searchDescription } from "../lib/seo";
import { pageDates } from "../lib/pageDates";
import { group, sitesList } from "../lib/catalog";
import { chips } from "../lib/programmatic";

test("search excerpts use complete facts and skip premature sentence breaks", () => {
  const base = "Trace the board signal from the sensor to the display.";
  const fact =
    "Compare SPI clock settings before trying a different ribbon cable.";
  assert.equal(
    searchDescription("/test", base, ["Too long ".repeat(24), fact]),
    base + " " + fact,
  );
  const long =
    base +
    " " +
    fact +
    " Extra details about the signal path and power supply.";
  assert.equal(searchDescription("/test", long), base + " " + fact);
  const excerpt = searchDescription(
    "/test",
    base + " " + "oscilloscope ".repeat(20),
  );
  assert.ok(
    excerpt.length >= 110 && excerpt.length <= 158 && excerpt.endsWith("…"),
  );
});

test("every indexable description, social card and editorial date is valid", () => {
  for (const { href } of pages) {
    const { description, openGraph, twitter } = pageInfo(href);
    assert.ok(description.length >= 110 && description.length <= 158, href);
    assert.equal(openGraph.siteName, "ShipAtoms");
    assert.equal(openGraph.locale, "en_US");
    assert.ok(openGraph.images[0].alt);
    assert.equal(twitter.card, "summary_large_image");
    if (openGraph.type === "article") {
      const dates = pageDates(href)!;
      assert.ok(dates.modifiedTime >= dates.publishedTime, href);
      assert.equal(openGraph.publishedTime, dates.publishedTime);
      assert.equal(openGraph.modifiedTime, dates.modifiedTime);
    }
  }
});

test("AI hardware lists each device once in display order with a verified card", () => {
  const hub = hubs.find(h => h.slug === "ai-hardware")!;
  const rows = listing("/collections/ai-hardware");
  const devices = items.filter(row => match(row, hub.filter));
  assert.equal(rows.length, new Set(rows.map(row => row.href)).size);
  assert.deepEqual(new Set(rows.map(row => row.href)), new Set(devices.map(row => row.href)));
  assert.ok(devices.every(row => row.image));
  assert.equal(rows[0].href, "/products/m5stack-stackchan");
  assert.ok(rows.some(row => row.name === "OpenGlass"));
  assert.ok(rows.some(row => row.name === "Watchy"));
});

test("collection membership resolves to canonical pages", async () => {
  const redirects = new Set((await config.redirects!()).map((r) => r.source));
  for (const hub of hubs) {
    const path = "/collections/" + hub.slug;
    assert.ok(index.has(path) && !redirects.has(path), path);
    for (const item of [
      ...items.filter((x) => match(x, hub.filter)),
      ...listing(path),
    ]) {
      const url = new URL(item.href, "https://shipatoms.com");
      if (url.origin !== "https://shipatoms.com") continue;
      assert.ok(
        index.has(url.pathname) && !redirects.has(url.pathname),
        path + " " + url.pathname,
      );
    }
  }
});

test("the paginated HTML sitemap lists every flash page once in source order", () => {
  const batches = pages.filter((p) => p.href.startsWith("/sitemap-html/flash-"));
  assert.deepEqual(
    batches.flatMap((p) => listing(p.href).map((entry) => entry.href)),
    pages.filter((p) => p.section === "flash").map((p) => p.href),
  );
});

test("directory index covers every scoped finder", () => {
  const keys = new Set(directory.map((x) => x.href));
  assert.equal(keys.size, directory.length);
  for (const row of [
    ...sitesList,
    ...["ESP32", "Additive", "MCP", "Design tools"].flatMap(group),
    ...["board", "body", "fab"].flatMap(scoped),
  ])
    assert.ok(keys.has(row.href), row.href);
  for (const chip of chips)
    for (const p of chip.rows)
      assert.ok(keys.has("/projects/" + p.slug), p.slug);
});

test("metadata excludes placeholders and redundant board and firmware names", () => {
  const unknown = [
    "Unverified",
    "See repository",
    "Unknown",
    "NOASSERTION",
    "Other",
    "None",
  ];
  assert.deepEqual(
    meaningfulFacts([
      ...unknown,
      ...unknown.map((x) => "License: " + x),
      "Chip: Unverified",
      "Chips: ESP32, Unknown",
      "License: MIT",
    ]),
    ["License: MIT"],
  );
  assert.doesNotMatch(
    pageInfo("/products/lilygo-t-deck").description,
    /Board: T-Deck/,
  );
  assert.doesNotMatch(
    pageInfo("/flash/apps/desk-buddy").description,
    /Firmware: Desk Buddy/,
  );
  for (const { href } of pages)
    assert.doesNotMatch(
      pageInfo(href).description,
      /Chip tags:|(?:Chips?|License|Category|Hardware type|Primary language): (?:Unverified|See repository|Unknown|NOASSERTION|Other|None)(?:[.,]|$)/i,
      href,
    );
});

test("new editorial pages inherit the latest section date without overriding older records", () => {
  for (const section of ["projects", "products", "research"]) {
    const prefix = "/" + section + "/";
    const records = Object.entries(registry).filter(
      ([path]) => path.startsWith(prefix) && path !== prefix + "*",
    );
    const latest = records
      .map(([, pair]) => pair[1])
      .sort()
      .at(-1);
    assert.deepEqual(pageDates(prefix + "new-example"), {
      publishedTime: latest,
      modifiedTime: latest,
    });
    for (const [path, [publishedTime, modifiedTime]] of records)
      assert.deepEqual(pageDates(path), { publishedTime, modifiedTime });
  }
});

test("linked project guides take precedence over GitHub in collection lists", () => {
  assert.equal(
    listing("/collections/edge-ai-vision").find((x) => x.name === "Picamera2")
      ?.href,
    "/projects/raspberrypi--picamera2",
  );
  assert.equal(
    listing("/collections/open-wearables").find((x) => x.name === "SensWear")
      ?.href,
    "/discoveries/sens-wear--hardware",
  );
});

test("new additions and RSS share ordered, unique catalog destinations", async () => {
  const { additions } = await import("../lib/new");
  const { GET } = await import("../app/new/feed.xml/route");
  const feed = await GET().text();
  assert.deepEqual(new Set(additions.map(x => x.kind)), new Set(["Projects","Hardware","Software","Firmware"]));
  assert.equal(new Set(additions.map(x => x.href)).size, additions.length);
  assert.equal(feed.match(/<item>/g)?.length, additions.length);
  let cursor = -1;
  for (const [i, row] of additions.entries()) {
    assert.ok(index.has(row.href));
    if (i) assert.ok(additions[i-1].date >= row.date);
    const position = feed.indexOf("<guid>https://shipatoms.com" + row.href + "</guid>");
    assert.ok(position > cursor);
    cursor = position;
  }
});

test("Iterx MCP is searchable across the fab and board directories", () => {
  const href = "/software/iterxlab--iterx-cli";
  for (const rows of [directory, group("MCP"), scoped("fab"), scoped("board")]) {
    const matches = rows.filter(row => row.href === href);
    assert.equal(matches.length, 1);
    assert.ok("license" in matches[0]);
    assert.equal(matches[0].license, "Apache-2.0");
    assert.ok(matches[0].facets?.includes("ESP32"));
  }
});
