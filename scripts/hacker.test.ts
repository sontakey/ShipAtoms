import test from "node:test";
import assert from "node:assert/strict";
import { POST, GET, OPTIONS } from "../app/api/mcp/route";
import { GET as markdown } from "../app/api/context/[slug]/route";
import products from "../data/products.json";
import { boards } from "../lib/wiring";
const slug = "espressif-esp32-s3-devkitc-1-n8r8";
const request = (
  method: string,
  params: object = {},
  id: number | undefined = 1,
) =>
  POST(
    new Request("https://shipatoms.com/api/mcp", {
      method: "POST",
      body: JSON.stringify({
        jsonrpc: "2.0",
        method,
        params,
        id: id || undefined,
      }),
    }),
  );
test("MCP lifecycle, discovery and validation", async () => {
  assert.equal(GET().headers.get("access-control-allow-origin"), "*");
  assert.equal(OPTIONS().status, 204);
  assert.equal(
    (
      await (
        await request("initialize", { protocolVersion: "2025-06-18" })
      ).json()
    ).result.protocolVersion,
    "2025-06-18",
  );
  assert.equal((await request("notifications/initialized", {}, 0)).status, 202);
  assert.deepEqual((await (await request("ping")).json()).result, {});
  assert.equal(
    (await (await request("tools/list")).json()).result.tools.length,
    8,
  );
  assert.equal(
    (
      await (
        await request("tools/call", {
          name: "search_hardware",
          arguments: { limit: -1 },
        })
      ).json()
    ).error.code,
    -32602,
  );
});
for (const [name, args, expected] of [
  ["search_hardware", { query: slug }, slug],
  ["get_hardware_spec", { slug }, "knownGotchas"],
  ["get_board_pinout", { slug }, "GPIO35"],
  ["search_software", { board: slug }, "esp-idf"],
  ["get_ai_hardware_trends", { track: 1 }, "35180"],
  ["get_board_context", { slug }, "# AGENTS.md"],
] as const) {
  test(name, async () => {
    const data = await (
      await request("tools/call", { name, arguments: args })
    ).json();
    assert.equal(data.result.isError, false);
    assert.ok(data.result.content[0].text.includes(expected));
  });
}
test("All product packs and header coverage", async () => {
  const get = (slug: string) =>
    markdown(new Request("https://shipatoms.com"), {
      params: Promise.resolve({ slug }),
    });
  for (const p of products) {
    const r = await get(p.slug);
    assert.equal(r.headers.get("content-type"), "text/markdown; charset=utf-8");
    assert.equal(
      r.headers.get("content-disposition"),
      `inline; filename="${p.slug}-AGENTS.md"`,
    );
    const text = await r.text();
    assert.ok(text.includes(p.name) && text.includes("## Agent rules"));
  }
  assert.equal((await get("unknown")).status, 404);
  for (const b of boards) {
    assert.ok(products.some((p) => p.slug === b.slug));
    assert.ok((await (await get(b.slug)).text()).includes("Position | Label"));
    assert.equal(b.recipes.length, 5);
  }
});

import { dailyWindow, scoreSignals } from "../lib/signals.mjs";
import { all, projects } from "../lib/catalog";
import { ranked, sorts } from "../lib/ranking";
import signals from "../data/trend-signals.json";

test("All projects retain sourced GitHub metrics and deterministic sort orders", () => {
  const scored = scoreSignals(projects, signals.community, signals.snapshot);
  assert.deepEqual(
    scored,
    signals.github.map(({ repo, url, stars, pushed, score, recent }) => ({
      repo,
      url,
      stars,
      pushed,
      score,
      recent,
    })),
  );
  assert.equal(all.length, projects.length);
  for (const sort of sorts) {
    const rows = ranked(all, sort);
    assert.equal(new Set(rows.map((r) => r.href)).size, projects.length);
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1],
        b = rows[i];
      assert.ok(
        sort === sorts[0]
          ? a.stars! >= b.stars!
          : sort === sorts[1]
            ? a.score! >= b.score!
            : sort === sorts[2]
              ? a.pushed! >= b.pushed!
              : a.name.localeCompare(b.name, "en") <= 0,
      );
    }
  }
});
test("Rotation wraps without duplicates and recency excludes imprecise or stale posts", () => {
  const pool = [1, 2, 3, 4, 5];
  assert.deepEqual(dailyWindow(pool, 4), [5, 1, 2, 3]);
  assert.deepEqual(dailyWindow([1, 2], 1), [2, 1]);
  const sample = [
    { repo: "a", pushed: "2026-12-14", stars: 99 },
    { repo: "b", pushed: "2026-12-13", stars: 99 },
  ];
  const posts = ["2026-12", "2026-12-13", "2026-12-26", "2026-12-27"].map(
    (date) => ({ repos: ["a"], date, source: "X" }),
  );
  assert.deepEqual(
    scoreSignals(sample, posts, "2026-12-27").map(
      (s: { score: number }) => s.score,
    ),
    [42, 20],
  );
});

import { GET as pack } from "../app/api/context/projects/[slug]/route";
const readPack = (slug: string) =>
  pack(new Request("https://shipatoms.com/api/context/projects/" + slug), {
    params: Promise.resolve({ slug }),
  });
test("Every project has a sourced pack and partial packs omit commands", async () => {
  for (const p of projects) {
    const response = await readPack(p.slug);
    assert.equal(response.status, 200);
    const body = await response.text();
    assert.ok(body.includes(p.url));
    assert.ok(body.includes("https://shipatoms.com/projects/" + p.slug));
    assert.ok(body.includes("Catalog license: " + p.license));
    assert.ok(body.includes(p.summary));
    if (body.includes("Automatically generated")) {
      assert.doesNotMatch(body, /```|GPIO\s*\d/);
      assert.match(body, /unknown/);
    } else assert.match(body, /Manually checked.*\d{4}-\d\d-\d\d/);
  }
  assert.equal((await readPack("__proto__")).status, 404);
});
test("Read-only project discovery and Markdown agree with HTTP", async () => {
  const call = async (name: string, args: object) =>
    (await (await request("tools/call", { name, arguments: args })).json())
      .result;
  const rows = JSON.parse(
    (await call("search_projects", { checkedOnly: true, limit: 50 })).content[0]
      .text,
  );
  assert.ok(rows.length >= 24);
  for (const [slug, signal] of [
    ["m5stack--stackchan", "TX 6, RX 7"],
    ["pollen-robotics--microduck", "8 = TX, 10 = RX"],
  ]) {
    assert.ok(rows.some((r: { slug: string }) => r.slug === slug));
    const body = await (await readPack(slug)).text();
    assert.ok(body.includes(signal));
    assert.equal(
      (await call("get_project_context", { slug })).content[0].text,
      body,
    );
  }
  assert.equal(
    (await call("get_project_context", { slug: "missing" })).isError,
    true,
  );
});
test("Project variants and approval boundaries stay separate", async () => {
  const body = async (slug: string) => (await readPack(slug)).text();
  const duck = await body("pollen-robotics--microduck");
  for (const token of [
    "scripts/duck-sim status",
    "uvx duckctl --name NAME info",
    "robotctl health",
    "Blank prototype only",
  ])
    assert.ok(duck.includes(token));
  assert.match(
    await body("m5stack--stackchan"),
    /explicit user approval.*idf.py flash/,
  );
  const community = await body("stack-chan--stack-chan");
  assert.match(community, /replaces M5Stack factory firmware/);
  assert.doesNotMatch(community, /idf.py flash/);
  assert.match(
    await body("pollen-robotics--microduck_rl"),
    /software\/pollen-robotics--microduck_rl/,
  );
  const partial = await body("ruvnet--ruview");
  for (const label of [
    "Hardware requirements",
    "Prerequisites",
    "Setup notes",
    "Limitations",
  ])
    assert.ok(partial.includes(label));
});

import { packData } from "../lib/buildPacks";
import { accountsBySlug } from "../lib/source";

test("Project packs distinguish printer targets, CAD, simulation and electronics", async () => {
  const printing = "mfranzon--print3d";
  assert.equal(accountsBySlug.get("mfranzon")?.field, "3D Printing & Motion");
  assert.equal(packData(printing)?.targetLabel, "Printers");
  assert.match(await (await readPack(printing)).text(), /Printers\n- Bambu Studio/);
  for (const slug of [printing, "mrwheel--yapp_box", "pollen-robotics--microduck_rl"]) {
    assert.equal(packData(slug)?.electronics, false);
    assert.doesNotMatch(await (await readPack(slug)).text(),
      /project wiring|schematic|pinout|selected signals|board reference/i);
  }
  const knob = "scottbez1--smartknob";
  assert.equal(packData(knob)?.targetLabel, "Board");
  assert.match(await (await readPack(knob)).text(), /Selected signals\nView firmware GPIO/);
  assert.equal(packData("marlinfirmware--marlin")?.electronics, true);
});

import { projectContext } from "../lib/buildPacks";

test("Embedded software packs share board and scoped pinout across page, Markdown and prompt", async () => {
  for (const [slug, signal] of [
    ["waveshareteam--pico_epaper_code", "DIN goes to GP11 and clock to GP10. CS uses GP9, DC GP8, reset GP12 and BUSY GP13"],
    ["waveshareteam--pico_captouch_epaper", "GP6 for SDA"],
    ["adafruit--adafruit_circuitpython_pixel_framebuf", "board.D6 on an Adafruit NeoPixel Feather"],
    ...["adafruit--circuitpython", "arduino--arduinocore-avr", "arduino--arduinocore-renesas",
      "arduino--arduinocore-mbed", "raspberrypi--pico-sdk", "adafruit--adafruit-gfx-library"]
      .map(slug => [slug, "Project wiring unverified. Check the schematic"]),
  ]) {
    const data = packData(slug)!;
    assert.equal(data.targetLabel, "Board", slug);
    assert.ok(data.hardware[0] && data.pinout?.includes(signal), slug);
    const markdown = projectContext(slug)!;
    assert.ok(markdown.includes("Board\n- " + data.hardware[0]), slug);
    assert.ok(markdown.includes("### Pinout\n" + data.pinout), slug);
    assert.equal(await (await readPack(slug)).text(), markdown);
  }
});

test("Printer and host packs omit pinout while SmartKnob retains selected signals", async () => {
  for (const [slug, label] of [
    ["mfranzon--print3d", "Printers"],
    ["prusa3d--prusaslicer", "Printers"],
    ["orcaslicer--orcaslicer", "Requirements"],
    ["waveshareteam--waveshare_roarm_sdk", "Requirements"],
    ["scottbez1--smartknob", "Board"],
  ]) {
    const data = packData(slug)!;
    const markdown = projectContext(slug)!;
    assert.equal(data.targetLabel, label);
    assert.ok(markdown.includes(label + "\n"));
    assert.equal(await (await readPack(slug)).text(), markdown);
    if (label === "Board") {
      assert.match(data.pinout!, /^View firmware GPIO/);
      assert.ok(markdown.includes("### Selected signals\n" + data.pinout));
    } else {
      assert.equal(data.pinout, undefined);
      assert.doesNotMatch(markdown, /pinout|selected signals|project wiring/i);
    }
  }
});
