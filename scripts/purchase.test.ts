import assert from "node:assert/strict";
import test from "node:test";
import { products } from "../lib/bench";
import { purchase } from "../lib/purchase";

test("approved stores keep Amazon secondary, Waveshare remains exclusive", () => {
  for (const p of products) {
    const row = purchase(p);
    assert.equal(
      row.sponsored,
      ["Seeed Studio", "SparkFun"].includes(p.brand),
      p.slug,
    );
    assert.equal(!!row.amazon, p.brand !== "Waveshare", p.slug);
    if (row.sponsored) {
      const url = new URL(row.store);
      if (p.brand === "SparkFun") {
        assert.equal(url.searchParams.get("affiliate_code"), "elQKL74XBb");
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
