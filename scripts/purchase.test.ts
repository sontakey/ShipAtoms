import { featuredFor } from "../lib/featured";
import assert from "node:assert/strict";
import test from "node:test";
import { products } from "../lib/bench";
import { purchase } from "../lib/purchase";
import { lilygoLink } from "../lib/lilygo";
import stores from "../data/stores.json";

test("approved stores keep Amazon secondary, Waveshare remains exclusive", () => {
  for (const p of products) {
    const row = purchase(p);
    assert.equal(
      row.sponsored,
      ["Seeed Studio", "SparkFun"].includes(p.brand) ||
        !!lilygoLink(
          (stores as Record<string, string>)[p.slug] ?? p.officialUrl,
        ),
      p.slug,
    );
    assert.equal(!!row.amazon, p.brand !== "Waveshare", p.slug);
    if (row.sponsored) {
      const url = new URL(row.store);
      if (p.brand === "SparkFun") {
        assert.equal(url.searchParams.get("affiliate_code"), "elQKL74XBb");
      } else if (p.brand === "LILYGO") {
        assert.deepEqual(url.searchParams.getAll("bg_ref"), ["aNk7pOaN9b"]);
      } else {
        assert.equal(url.searchParams.get("sensecap_affiliate"), "laBHQ5v");
        assert.equal(url.searchParams.get("referring_service"), "link");
      }
    }
  }
});

test("only store products qualify and existing URL state survives", () => {
  for (const [brand, url] of [
    ["Seeed Studio", "https://www.seeedstudio.com/XIAO-ESP32S3-p-5627.html"],
    [
      "Seeed Studio",
      "https://www.seeedstudio.com/respeaker-clip-wearable-ai-recorder.html",
    ],
    ["SparkFun", "https://www.sparkfun.com/products/17745"],
  ]) {
    const row = (officialUrl: string) =>
      purchase({ ...products[0], brand, slug: "fixture", officialUrl });
    const store = new URL(row(url + "?color=blue#specs").store);
    assert.equal(store.searchParams.get("color"), "blue");
    assert.equal(store.hash, "#specs");
    assert(!row(url.replace("www.", "wiki.")).sponsored);
    assert(!row(new URL("/docs", url).href).sponsored);
    assert(!row(new URL("/products/99999", url).href).sponsored);
  }
});

test("direct stores and Amazon fallback keep the approved destinations", () => {
  for (const p of products) {
    const { store, amazon, asin } = purchase(p);
    const url = new URL(store);
    if (p.brand === "Waveshare")
      assert.equal(url.hostname, "www.waveshare.com");
    if (p.brand === "SparkFun")
      assert.equal(url.pathname, "/" + p.slug + ".html");
    if (amazon) {
      const fallback = new URL(amazon);
      assert.equal(fallback.origin, "https://www.amazon.com");
      assert.equal(fallback.searchParams.get("tag"), "shvetasonta0d-20");
      assert.equal(fallback.pathname, asin ? "/dp/" + asin : "/s");
    }
  }
});

test("build packs share exact project and manufacturer matches", async () => {
  const { packBoards, packData } = await import("../lib/buildPacks");
  for (const [project, slug] of [
    [
      "limengdu--seeedstudio-xiao-esp32s3-sense-camera",
      "seeed-studio-xiao-esp32s3-sense",
    ],
    ["pollen-robotics--microduck", "pollen-robotics-microduck"],
    ["m5stack--stackchan", "m5stack-stackchan"],
  ]) {
    const matches = packBoards(project).filter((p) => p.slug === slug);
    assert.equal(matches.length, 1);
    assert(packData(project)?.devices.some((d) => d.url.endsWith("/" + slug)));
    assert(!packData(project)?.links.includes(matches[0].officialUrl));
  }
});

test("LILYGO tags store pages and preserves existing URL state", () => {
  const row = (officialUrl: string) =>
    purchase({ ...products[0], brand: "LILYGO", slug: "fixture", officialUrl });
  const cases = [
    [
      "https://www.lilygo.cc/products/t-glass-v3",
      "https://www.lilygo.cc/products/t-glass-v3?bg_ref=aNk7pOaN9b",
    ],
    [
      "https://lilygo.cc/products/t-dongle-s3",
      "https://lilygo.cc/products/t-dongle-s3?bg_ref=aNk7pOaN9b",
    ],
    ["https://lilygo.cc/", "https://lilygo.cc/?bg_ref=aNk7pOaN9b"],
    [
      "https://www.lilygo.cc/collections/all?color=blue&variant=1&variant=2#specs",
      "https://www.lilygo.cc/collections/all?color=blue&variant=1&variant=2&bg_ref=aNk7pOaN9b#specs",
    ],
    [
      "https://lilygo.cc/products/t-deck?bg_ref=aNk7pOaN9b&color=blue#specs",
      "https://lilygo.cc/products/t-deck?bg_ref=aNk7pOaN9b&color=blue#specs",
    ],
    [
      "https://lilygo.cc/products/t-deck?bg_ref=old&bg_ref=older&color=blue",
      "https://lilygo.cc/products/t-deck?bg_ref=aNk7pOaN9b&color=blue",
    ],
  ];
  for (const [input, expected] of cases) {
    const result = row(input);
    assert.equal(result.sponsored, true, input);
    assert.equal(result.store, expected, input);
    assert.equal(lilygoLink(input), expected, input);
    assert.equal(lilygoLink(expected), expected, input);
  }
  for (const input of [
    "https://github.com/Xinyuan-LilyGO/T-Display-S3",
    "https://lilygo.cc.example.com/products/t-deck",
    "https://notlilygo.cc/",
    "https://example.com/?url=https://lilygo.cc/",
    "https://shop.lilygo.cc/",
  ]) {
    const result = row(input);
    assert.equal(result.sponsored, false, input);
    assert.equal(result.store, input);
    assert.equal(lilygoLink(input), null, input);
  }
  assert.equal(lilygoLink("/platforms/lilygo"), null);
  assert.equal(lilygoLink("mailto:test@lilygo.cc"), null);
});

test("featured placements match exact paths and a half-open date range", () => {
  const path = "/platforms/m5stack";
  const item = {
    id: "demo",
    kind: "tool" as const,
    name: "Demo",
    description: "Example",
    href: "https://example.com",
    placements: [path],
    starts: "2026-01-01",
    ends: "2026-02-01",
  };
  const start = Date.parse(item.starts);
  assert.equal(featuredFor(path), undefined);
  assert.equal(featuredFor(path, start, [item]), item);
  assert.equal(featuredFor("/platforms", start, [item]), undefined);
  assert.equal(featuredFor(path, start - 1, [item]), undefined);
  assert.equal(featuredFor(path, Date.parse(item.ends), [item]), undefined);
});

import { merchant, sponsoredRel } from "../lib/merchant";
test("merchant attribution and disclosure rel survive rendering inputs", () => {
  for (const [href, key, value] of [
    [
      "https://www.elecrow.com/kit?a=1&b=2",
      "ued",
      "https://www.elecrow.com/kit?a=1&b=2",
    ],
    ["https://omi.me", "ref", "sameersontakey"],
    ["https://www.dfrobot.com/product-2513.html", "tracking", "OqlcFz"],
    ["https://www.amazon.com/dp/B0DCKH85WR", "tag", "shvetasonta0d-20"],
    [
      "https://www.seeedstudio.com/XIAO-ESP32S3-p-5627.html",
      "sensecap_affiliate",
      "laBHQ5v",
    ],
    ["https://www.sparkfun.com/products/17745", "affiliate_code", "elQKL74XBb"],
    ["https://lilygo.cc/products/t-glass", "bg_ref", "aNk7pOaN9b"],
  ]) {
    const link = merchant(href)!;
    assert.equal(link.rel, "sponsored nofollow noopener");
    assert.equal(new URL(link.href).searchParams.get(key), value);
    if (key === "ued")
      assert.match(
        link.href,
        /^https:\/\/www.awin1.com\/cread.php\?awinmid=82721&awinaffid=3208103&ued=/,
      );
  }
  assert.deepEqual(merchant("https://www.pcbway.com/"), {
    network: "pcbway",
    href: "https://pcbway.com/g/UEB5kp",
    rel: sponsoredRel,
  });
  assert.equal(
    merchant("https://www.pcbway.com/project/shareproject/board"),
    null,
  );
  assert.equal(merchant("https://dfrobot.com.example.org/"), null);
});
