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
