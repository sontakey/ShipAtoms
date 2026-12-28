import test from "node:test";
import assert from "node:assert/strict";
import { items, related } from "../lib/unified";
import { readState, query, match } from "../lib/filters";
const device = "m5stack-stackchan";
test("StackChan search matches the complete device collection without duplicates", () => {
  const expected = items.filter((x) => match(x, { device }));
  assert.equal(new Set(items.map((x) => x.href)).size, items.length);
  for (const q of ["StackChan", "stack-chan", "stack chan"])
    assert.deepEqual(
      items.filter((x) => match(x, { q })),
      expected,
    );
  for (const id of [
    "m5stack--stackchan",
    "stack-chan--m5stack-avatar",
    "yeq6x--stackchan-strider",
    "m5stack--stackchan-bsp",
    "robo8080--ai_stackchan2",
  ])
    assert.ok(expected.some((x) => x.href.endsWith("/" + id)));
  const product = "/products/" + device;
  for (const x of expected.filter((x) => x.href !== product)) {
    assert.ok(related(product).includes(x));
    assert.ok(related(x.href).some((r) => r.href === product));
  }
});
test("URL filters compose and survive round trip", () => {
  const state = {
    q: "stack chan",
    device,
    type: "software",
    license: "mit",
    sort: "az",
  };
  assert.deepEqual(readState("?" + query(state)), state);
  const rows = items.filter((x) => match(x, state));
  assert.ok(rows.length > 5);
  assert.ok(
    rows.every(
      (x) => x.href.startsWith("/software/") && x.license.includes("mit"),
    ),
  );
});
import { pages } from "../lib/index";
import { rows as pinned } from "../lib/public-catalog";
test("Microduck search, collection and hardware relationships agree", () => {
  const rows = items.filter((x) => match(x, { q: "microduck" }));
  assert.deepEqual(
    rows,
    items.filter((x) => match(x, { topic: "microduck" })),
  );
  assert.deepEqual(
    ["hardware", "project", "software"].map(
      (k) => rows.filter((x) => x.type[0] === k).length,
    ),
    [4, 16, 15],
  );
  const paths = new Set(pages.map((p) => p.href));
  for (const href of [
    "/microduck",
    "/collections/microduck",
    ...rows.map((x) => x.href),
  ])
    assert.ok(paths.has(href), href);
  for (const x of rows) {
    for (const r of related(x.href)) {
      assert.ok(paths.has(r.href));
      assert.ok(related(r.href).includes(x));
    }
    if (x.type[0] !== "hardware")
      assert.ok(related(x.href).some((r) => r.type[0] === "hardware"));
    if (x.type[0] === "project")
      assert.ok(
        !pinned.some((r) => r.project.endsWith(x.href)),
        "Unpinned project in revision export",
      );
  }
});

test("Discovery facets resolve actual catalog pages and reciprocal links", () => {
  const paths = new Set(pages.map((p) => p.href));
  const live = "/projects/openai--openai-live-esp32";
  for (const q of ["StackChan", "Waveshare", "M5Stack", "ESP32-S3"])
    assert.ok(
      items.some((x) => x.href === live && match(x, { q })),
      q,
    );
  for (const [topic, slugs] of Object.entries({
    kicad: [
      "ssbullock--kicad-pilot",
      "fabplane--fabdesk",
      "tokitoai--tokito-mcp",
      "cfscewed--kicad-agent",
    ],
    robotics: [
      "nelsenew--rost2",
      "robotis-git--ai_sapiens",
      "rattusking--themind",
    ],
    cad: ["kaizensx--form-studio"],
    pcb: ["pcbx"],
    eda: ["pcbx"],
    esp32: ["esphub"],
  }))
    for (const slug of slugs) {
      const href = "/software/" + slug;
      assert.ok(paths.has(href), href);
      assert.ok(
        items.some((x) => x.href === href && match(x, { topic })),
        topic,
      );
      for (const peer of related(href))
        assert.ok(related(peer.href).some((x) => x.href === href));
    }
});

import physical from "../data/physical-ai.json";
import { guides, physicalPages } from "../lib/physical-ai";
test("Physical AI reuses canonical records and indexes every new guide", () => {
  const routes = new Set(pages.map(x => x.href));
  assert.equal(new Set(physical.map(x => x.href)).size, physical.length);
  assert.equal(guides.length + 2, physicalPages.length);
  for (const entry of physical) {
    assert.ok(routes.has(entry.href), entry.href);
    assert.equal(new URL(entry.source).protocol, "https:");
    const href = entry.href === "/microduck" ? "/products/pollen-robotics-microduck" : entry.href;
    assert.ok(items.some(x => x.href === href && match(x, { topic: "physical-ai" })), href);
    assert.ok(entry.hardware.length && entry.openness.length && entry.license);
  }
  for (const device of ["SO-101","Jetson","Raspberry Pi","ESP32","Microduck","Reachy Mini","StackChan"]) {
    assert.ok(physical.filter(x => x.hardware.includes(device)).length >= 2, device);
  }
});
