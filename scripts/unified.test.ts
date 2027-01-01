import { buildIndex, highlights, search } from "../lib/searchPalette";
import { distinctCardLabels } from "../lib/ai-categories";
import { cardMedia } from "../lib/cardMedia";
import trends from "../data/trends.json";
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
  for (const entry of physical) {
    const existing = discoveries.find(d => d.href.startsWith("/discoveries/") &&
      "https://github.com/" + d.repo.toLowerCase() === entry.source.toLowerCase());
    if (existing) assert.equal(entry.href, existing.href);
  }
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
import { pcbTools, pcbHub } from "../lib/pcb";
import { digest } from "../lib/exports";
test("PCB tools share canonical catalog records and discoverable profiles", async () => {
  const paths = new Set(pages.map(p => p.href));
  assert.equal(new Set(pcbTools.map(t => t.href)).size, pcbTools.length);
  for (const t of pcbTools) {
    assert.ok(paths.has(t.href), t.href);
    assert.ok(t.verificationSources.includes(t.officialUrl), t.name);
    const records = items.filter(x => x.href === t.href);
    assert.equal(records.length, 1, t.name);
    assert.ok(match(records[0], { topic: "pcb", q: t.name }), t.name);
  }
  for (const full of [false, true]) {
    const body = await digest(full).text();
    for (const p of [pcbHub, ...pcbTools])
      assert.ok(body.includes("https://shipatoms.com" + p.href + ")"), p.href);
  }
});

test("PCB guides distinguish documented workflows and dated activity", () => {
  for (const t of pcbTools) {
    for (const field of [t.start, t.input, t.output, t.limitations, t.privacyNote])
      assert.ok(field.trim(), t.name);
    if (t.activityFlag) assert.match(t.maintenance, /\d{4}-\d{2}-\d{2}/);
    if (t.repoUrl) assert.ok(t.verificationSources.includes(t.repoUrl));
    if (t.existing) assert.ok(items.find(x => x.href === t.href)?.topic.includes("pcb"));
  }
});
import { existsSync } from "node:fs";
import wearableMedia from "../data/wearable-media.json";
import { featured, wearables, wearablePath } from "../lib/wearables";
import { packData } from "../lib/buildPacks";

test("Every wearable has credited hardware media", () => {
  assert.deepEqual(Object.keys(wearableMedia).sort(), wearables.map(w => w.repo).sort());
  for (const w of wearables) {
    const m = wearableMedia[w.repo as keyof typeof wearableMedia];
    assert.equal(m.name, w.name);
    assert.ok(m.credit);
    assert.ok(m.image, w.name);
    assert.doesNotMatch(m.image, /avatar|\/logo-/i, w.name);
    if (!m.logo) assert.equal(m.logoType, "Shared fallback");
    for (const [asset, source] of [[m.image, m.source], [m.logo, m.logoSource]]) {
      if (!asset) continue;
      assert.ok(existsSync("public" + asset), asset);
      assert.ok(source?.startsWith("https://"), w.name);
    }
  }
});

test("Wearable sources, catalog links and first-build limits agree", () => {
  assert.ok(pages.some(p => p.href === wearablePath));
  assert.equal(new Set(wearables.map(w => w.repo)).size, wearables.length);
  for (const w of wearables) {
    if (w.slug) assert.ok(items.some(i => i.href === "/projects/" + w.slug &&
      match(i, {topic: "open-source-wearables"})), w.name);
    if (w.openness === "Fully open") {
      for (const layer of [w.hardware,w.firmware,w.enclosure])
        assert.match(layer, /^Open · (CERN-OHL|MIT|Apache|GPL|CC BY)/);
    }
  }
  for (const d of featured) {
    const w = wearables.find(w => w.slug === d.slug)!;
    assert.notEqual(w.maturity, "Built");
    assert.deepEqual(packData(d.slug)?.g?.sources, d.files);
  }
  const original = wearables.find(w => w.repo.endsWith("/Sens-Wear/hardware"))!;
  assert.equal(original.type, "Modular development platform");
  assert.deepEqual(original.form, ["Ring", "Wristband"]);
  assert.equal(original.openness, "Partial");
  assert.equal(wearables.find(w=>w.slug==="heypcb--senswear-kicad")?.extra,original.repo);
});

import { discoveries, discoveryPath } from "../lib/discoveries";
test("X discoveries resolve once and reuse canonical catalog targets", () => {
  const paths = new Set(pages.map(p => p.href));
  assert.ok(paths.has(discoveryPath));
  // The wiki joins live metadata to the export by pathname, ignoring fragments.
  const pathnames = items.map(x => new URL(x.href, "https://shipatoms.com").pathname.replace(/\/+$/, ""));
  assert.equal(new Set(pathnames).size, items.length);
  const rows = items.filter(x => match(x, {topic: "x-hardware-discoveries"}));
  assert.equal(rows.length, discoveries.length);
  assert.equal(new Set(discoveries.map(d => d.repo.toLowerCase())).size, rows.length);
  for (const d of discoveries) {
    assert.match(d.post, /^https:\/\/x\.com\/[^/]+\/status\/\d+/);
    assert.ok(paths.has(d.href), d.href);
    assert.equal(rows.filter(x => x.href === d.href).length, 1, d.repo);
    if (d.href.startsWith("/discoveries/")) {
      assert.ok(d.summary && d.task && d.files?.length && d.license, d.repo);
      const slug = d.repo.toLowerCase().replace("/", "--");
      assert.equal(d.href, "/discoveries/" + slug);
      assert.ok(!items.some(x => x.href !== d.href && x.href.endsWith("/" + slug)), d.repo);
    }
  }
});

import { voiceBySlug, voicePath } from "../lib/voice";
test("Voice filters, project routes and reviewed source revisions agree", () => {
  const rows = items.filter(x => match(x, {topic: "ai-voice-assistants"}));
  assert.equal(rows.length, voiceBySlug.size);
  assert(pages.some(p => p.href === voicePath));
  for (const [slug, v] of voiceBySlug) {
    const href = v.href;
    assert(rows.some(x => x.href === href), slug);
    assert(pages.some(p => p.href === href), slug);
    assert.match(v.revision, /^[a-f0-9]{40}$/);
    assert(v.readme && v.license && v.devices.length);
  }
  const watcher = voiceBySlug.get("raullenchai--esp32-thinks")!;
  assert.equal(watcher.processing, "Configurable");
  assert.match(watcher.explanation, /transcription, chat and speech synthesis/);
});

import { deviceFilters, licenseFamily } from "../lib/voiceFilters";
test("voice filters combine aliases without inferring chips for mixed families", () => {
  for (const [alias, device] of [
    ["AtomS3", "M5Stack AtomS3"],
    ["AtomS3R", "M5Stack AtomS3R"],
    ["M5StickS3", "M5Stack StickS3"],
  ]) {
    assert.deepEqual(deviceFilters([alias, device]), [device, "ESP32-S3"]);
  }
  assert.ok(deviceFilters(["XIAO ESP32S3 Sense"]).includes("ESP32-S3"));
  assert.deepEqual(deviceFilters(["ESP32", "StackChan"]), [
    "ESP32",
    "StackChan",
  ]);
  for (const label of ["MIT", "MIT (README badge)", "MIT code"])
    assert.equal(licenseFamily(label), "MIT");
  assert.equal(
    licenseFamily("MIT examples, restricted library and models"),
    "Restricted or custom",
  );
});

import { deviceProjects } from "../lib/physical-projects";
test("Physical AI expands named devices with distinct catalog projects", () => {
  const matches = deviceProjects();
  assert.ok(matches.Microduck.some((x) => x.href.includes("microduck-replica")));
  const stack = items.filter(
    (x) => x.type.includes("project") && x.device.includes(device),
  );
  for (const item of stack)
    assert.ok(matches.StackChan.some((x) => x.href === item.href), item.href);
  for (const rows of Object.values(matches))
    assert.equal(new Set(rows.map((x) => x.href)).size, rows.length);
  for (const [name, fragment] of [
    ["K-Bot", "deskbot"],
    ["UMI", "dumirror"],
    ["ODrive", "orcaslicer-mcp"],
    ["Koch", "yokochen222"],
  ])
    assert.ok(!matches[name]?.some((x) => x.href.includes(fragment)));
});

test("Every curated trend uses local media and named catalog cards reuse it", () => {
  for (const { url } of trends.items) {
    const image = cardMedia(url);
    assert.ok(image && existsSync("public" + image), url);
  }
  for (const slug of [
    "ruvnet--ruview", "huggingface--lerobot", "wled--wled",
    "xinnan-tech--xiaozhi-esp32-server", "freecad--freecad",
    "wrong-nebula--sculta", "genesis-embodied-ai--genesis-world",
    "micropython--micropython", "espressif--esp-idf",
  ]) {
    const row = items.find(x => x.href.endsWith("/" + slug));
    assert.ok(row?.image, slug);
    assert.equal(row.image, cardMedia(row.href));
    assert.equal(row.image, cardMedia("https://github.com/" + slug.replace("--", "/")));
  }
});

test("AI card labels retain device names without repeating equivalent tracks", () => {
  assert.deepEqual(distinctCardLabels("Logic analysis", "Logic analyzer"), ["Logic analyzer"]);
  assert.deepEqual(distinctCardLabels("E-ink", "E ink"), ["E ink"]);
  assert.deepEqual(distinctCardLabels("Debug", "CMSIS-DAP"), ["Debug", "CMSIS-DAP"]);
});

import { recovery } from "../lib/recovery";

test("search recovery ranks indexed destinations and keeps fallback collections", () => {
  const rows = [
    ["StackChan collection", "/collections/stackchan"],
    [
      "AI Tools for Hardware Design collection",
      "/collections/ai-hardware-design",
    ],
    ["KiCad", "/pcb-tools/kicad"],
    ["KiCad duplicate", "/pcb-tools/kicad"],
    ["KiCad", "//external.invalid"],
  ];
  assert.equal(recovery("StakChan", rows).collections[0].label, "StackChan");
  for (const q of ["kiacd", "kicaad", "kicd", "kicab"]) {
    const result = recovery(q, rows);
    assert.deepEqual(
      result.pages.map((p) => p.label),
      ["KiCad"],
    );
    assert.equal(result.collections[0].href, "/collections/ai-hardware-design");
  }
  assert.equal(recovery("zzzzzzz", rows).pages.length, 0);
  assert.equal(recovery("zzzzzzz", rows).collections.length, 2);
});

test("palette ranks titles ahead of summaries and tolerates one typo", () => {
  const rows = buildIndex([
    ["Notes", "/notes", "static", "StackChan ESP32"],
    ["StackChan collection", "/collections/stackchan", "collections", ""],
    ["M5Stack / StackChan", "/products/m5stack-stackchan", "products", ""],
    ["ESP32-S3", "/collections/esp32-s3", "collections", ""],
  ]);
  for (const q of ["stackchan", "stakchan", "StackCh"]) {
    const groups = search(rows, q);
    assert.equal(groups[0].name, "Collections");
    assert.equal(groups[1].name, "Boards and devices");
  }
  assert.equal(search(rows, "esp23")[0].hits[0].entry.title, "ESP32-S3");
  assert.deepEqual(search(rows, "zzqxjv"), []);
  assert.deepEqual(highlights("StackChan", "stakchan").at(1), ["", "StackChan", ""]);
});

test("canonical hardware prefixes lead exact project titles", () => {
  const rows = buildIndex([
    ["StackChan", "/projects/m5stack--stackchan", "projects", ""],
    ["StackChan collection", "/collections/stackchan", "collections", ""],
    ["StackChan kit", "/products/stackchan", "products", ""],
  ]);
  assert.deepEqual(search(rows, "stackchan").map(group => group.name), [
    "Collections", "Boards and devices", "Projects",
  ]);
});

test("IterxAI has one catalog record per tool and preserves the discovery collection", () => {
  const rows = items.filter(x => match(x, { q: "iterx" }));
  assert.deepEqual(rows.map(x => x.href).sort(), [
    "/products/iterx-a1",
    "/software/iterxai",
    "/software/iterxlab--iterx-cli",
  ]);
  assert.ok(rows.every(x => x.image && match(x, { topic: "pcb" })));
  assert.ok(rows.some(x => x.href === "/products/iterx-a1" && match(x, { type: "hardware" })));
  const cli = rows.find(x => x.href.endsWith("--iterx-cli"))!;
  assert.ok(match(cli, { topic: "x-hardware-discoveries" }));
  assert.ok(match(cli, { type: "software", topic: "mcp" }));
});
