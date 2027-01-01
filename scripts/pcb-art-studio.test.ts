import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { createParser } from "@tracespace/parser";
import { plot } from "@tracespace/plotter";
import { unzipSync, strFromU8, strToU8, zipSync } from "fflate";
import sharp from "sharp";
import {
  board,
  initial,
  geometry,
  templates,
  presets,
  slugs,
  GLASS,
  METAL,
  INK,
} from "../lib/pcb-art-studio/design";
import { filmCell } from "../lib/pcb-art-studio/render";
import { archive } from "../lib/pcb-art-studio/gerber";
import { validateArchive } from "../lib/pcb-art-studio/validate";
import { compose, fitImage } from "../lib/pcb-art-studio/artwork";
import {
  edit,
  historyFor,
  saveDraft,
  readDraft,
} from "../lib/pcb-art-studio/history";
import { boardToSpec, surface } from "../lib/pcb-art-studio/surface";
import {
  encodeDesign,
  parseDesign,
  parseArt,
  serializeArt,
  restoreDesign,
  designShareUrl,
  xShareIntentUrl,
  linkedinShareIntentUrl,
} from "../lib/pcb-art-studio/share";
import {
  snapshotBudget,
  storageEnabled,
  publish,
  resolveDraft,
} from "../lib/pcb-art-studio/storage";
import { sharedMetadata } from "../lib/pcb-art-studio/metadata";
import { silkFont } from "../lib/pcb-art-studio/lettering.server";
import { GET as outlines } from "../app/pcb-art/lettering-v2.json/route";
import { GET as imageResponse } from "../app/api/pcb-art-og/route";
import {
  POST as upload,
  GET as snapshot,
} from "../app/api/pcb-art-design/route";
import { pcbArtErrors } from "./verify-integrity.mjs";
import registry from "../data/3d-models-registry.json";
import shareImages from "../data/share-images.json";

const dir = "artifacts/pcb-art-studio";
mkdirSync(dir, { recursive: true });
templates.forEach((name, template) =>
  test("CAM round trip " + name, async () => {
    const b = board({
      ...initial,
      template,
      sample: template === 4 ? 3 : template % 4,
      windows: template === 4,
      hole: true,
    });
    const [w, h] = [
      [85, 55],
      [75, 95],
      [95, 95],
      [150, 150],
      [120, 160],
    ][template];
    const files = unzipSync(archive(b));
    assert.equal(Object.keys(files).length, 9);
    const layers: Record<string, string> = {};
    for (const [file, bytes] of Object.entries(files)) {
      if (file === "README.txt") continue;
      const parser = createParser();
      parser.feed(strFromU8(bytes));
      const tree = parser.result();
      assert.equal(tree.children.at(-1)?.type, "done", file);
      assert.ok(
        tree.children.every(
          (n) => !["error", "unimplemented"].includes(n.type),
        ),
        file,
      );
      const image = plot(tree);
      assert.equal(image.units, "mm");
      if (file === "Edge_Cuts.gm1") {
        assert.equal(image.size.length, 4);
        const [x, y, X, Y] = image.size;
        assert.ok(Math.abs(X - x - w) <= 0.5 && Math.abs(Y - y - h) <= 0.5);
        assert.equal(image.children.length, 1);
        const path = image.children[0];
        assert.ok(path.type === "imagePath");
        assert.deepEqual(path.segments[0].start, path.segments.at(-1)!.end);
        layers.edge =
          '<polygon fill="#172322" points="' +
          path.segments.map((s) => s.start.join(",")).join(" ") +
          '"/>';
        continue;
      }
      if (template === 1 && ["F_Cu.gtl", "B_Cu.gbl"].includes(file)) {
        const pads = image.children.flatMap((n) =>
          n.type === "imageShape" && n.shape.type === "circle" ? [n.shape] : [],
        );
        assert.equal(pads.length, 6);
        for (const [i, pad] of pads.entries()) {
          assert.equal(pad.r, 0.9);
          assert.ok(Math.abs(pad.cx - (9 + (i % 2) * 2.54)) < 0.001);
          assert.ok(Math.abs(pad.cy - (82 - Math.floor(i / 2) * 2.54)) < 0.001);
        }
      }
      if (template === 4 && file === "B_Mask.gbs") {
        const windows = image.children.reduce(
          (area, n) =>
            area +
            (n.type === "imageShape" && n.shape.type === "rectangle"
              ? n.shape.xSize * n.shape.ySize
              : 0),
          0,
        );
        assert.ok(
          windows > 0 && Math.abs(windows - b.counts[4] * 0.04) < 0.001,
        );
      }
      if (file === "drill.drl") {
        const hits = tree.children.filter((n) => n.type === "graphic");
        assert.equal(hits.length, [1, 7, 0, 4, 0][template]);
        if (template === 1) {
          const slot = hits.find((n) => n.graphic === "slot");
          assert.ok(slot && slot.graphic === "slot");
          assert.deepEqual(slot.coordinates, {
            x0: "32.100",
            y0: "89.000",
            x: "42.900",
            y: "89.000",
          });
          const path = image.children[0];
          assert.ok(path.type === "imagePath");
          assert.equal(path.width, 3.2);
          const { start, end } = path.segments[0];
          assert.deepEqual(
            [start, end],
            [
              [32.1, 89],
              [42.9, 89],
            ],
          );
          layers.slot = `<line x1="${start[0]}" y1="${start[1]}" x2="${end[0]}" y2="${end[1]}" stroke="#edf4ef" stroke-width="${path.width}" stroke-linecap="round"/>`;
        }
      }
      if (
        file === "F_Cu.gtl" ||
        file === "F_Mask.gts" ||
        file === "F_Silkscreen.gto" ||
        file === "drill.drl"
      ) {
        const color =
          file === "drill.drl"
            ? "#edf4ef"
            : file.includes("Cu")
              ? "#354741"
              : file.includes("Mask")
                ? "#efbe65"
                : "white";
        layers[file] =
          '<g fill="' +
          color +
          '">' +
          image.children
            .map((n) => {
              if (n.type !== "imageShape") return "";
              const s = n.shape;
              if (s.type === "circle")
                return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}"/>`;
              assert.ok(s.type === "rectangle");
              return `<rect x="${s.x}" y="${s.y}" width="${s.xSize}" height="${s.ySize}"/>`;
            })
            .join("") +
          "</g>";
      }
    }
    if (template < 3)
      await sharp(
        Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 10}" height="${h * 10}" viewBox="0 0 ${w} ${h}"><g transform="translate(0 ${h}) scale(1 -1)">${layers.edge + layers["F_Cu.gtl"] + layers["F_Mask.gts"] + layers["F_Silkscreen.gto"] + layers["drill.drl"] + (layers.slot || "")}</g></svg>`,
        ),
      )
        .png()
        .toFile(dir + "/" + ["card", "badge", "coaster"][template] + ".png");
  }),
);
test("the individual film previews agree with copper, mask, silk and drill deposits", () => {
  for (const cell of [0, 1, METAL, INK, GLASS]) {
    assert.equal(
      filmCell("Copper", cell, false, false),
      cell === 1 || cell === METAL,
    );
    assert.equal(
      filmCell("Mask", cell, false, false),
      cell === METAL || cell === GLASS,
    );
    assert.equal(filmCell("Ink", cell, false, false), cell === INK);
    assert.equal(filmCell("Drills", cell, false, false), false);
  }
  for (const film of ["Copper", "Mask", "Drills"] as const)
    assert.ok(filmCell(film, 0, true, true));
  assert.equal(filmCell("Ink", 0, true, true), false);
});

test("routed tab contours remain closed and aligned at every coaster diameter", () => {
  for (let diameter = 90; diameter <= 100; diameter++) {
    const g = geometry({ ...presets[2], diameter, bites: true });
    for (const [i, [x, y]] of g.outline.entries()) {
      assert.ok(Math.abs(g.edge(x, y)) < 0.005);
      if (i)
        assert.ok(
          Math.hypot(x - g.outline[i - 1][0], y - g.outline[i - 1][1]) > 0.0001,
        );
    }
    assert.deepEqual(g.outline.at(-1), g.outline[0]);
  }
});

test("block overlapping QR and permit clear modules", () => {
  assert.throws(() =>
    archive(board({ ...initial, template: 1, corner: "Top left", qr: "test" })),
  );
  assert.doesNotThrow(() =>
    archive(board({ ...initial, qr: "https://shipatoms.com" })),
  );
});

test("overlay keepouts and measured features follow the active board", () => {
  const text = new Uint8Array(425 * 275);
  text[0] = 1;
  assert.throws(() => archive(board(initial, undefined, text)), /Move text/);
  assert.throws(
    () => archive(board({ ...initial, title: "Tiny", size: 1 })),
    /height/,
  );
  assert.throws(() => archive(board({ ...initial, mid: 1 })), /thresholds/);
  const badge = board({ ...initial, template: 1, sao: false });
  assert.equal(badge.holes.length, 1);
  assert.ok(
    badge.copper >= 0.15 && badge.silk >= 0.15 && badge.clearance >= 0.5,
  );
  const wall = board({ ...initial, template: 3, width: 200, height: 191 });
  assert.deepEqual(
    wall.holes.map((p) => [p.x, p.y, p.r]),
    [
      [6.5, 6.5, 1.6],
      [6.5, 184.5, 1.6],
      [193.5, 6.5, 1.6],
      [193.5, 184.5, 1.6],
    ],
  );
  const lamp = board({ ...initial, template: 4, sample: 3, windows: true });
  assert.ok(lamp.cells.includes(4));
  assert.ok(!lamp.cells.slice(-50 * lamp.W).some(Boolean));
});

test("versioned share links preserve every setting and open legacy designs", () => {
  for (const [i, d] of presets.entries()) {
    assert.equal(encodeDesign(d), "v2" + i);
    assert.deepEqual(parseDesign("v2" + i), d);
    const edited = {
      ...d,
      sample: 0,
      mask: "White",
      finish: "Lead-free HASL Silver",
      thin: 1,
      diameter: 98,
      width: 125,
      height: 180,
      hole: true,
      sao: false,
      chamfer: false,
      ring: false,
      stand: false,
      low: 47,
      mid: 124,
      high: 195,
      bands: 3,
      invert: true,
      scale: 86,
      fit: "Cover",
      title: "Art #7 & <light>",
      subtitle: "Café",
      lines: "Line one\nLine two",
      x: 44,
      y: 32,
      size: 3,
      shape: "Corners",
      qr: "https://shipatoms.com/?a=1&b=2",
      corner: "Top left",
      qrSize: 22,
      windows: true,
      light: true,
      mark: true,
      bites: true,
    };
    const code = encodeDesign(edited);
    assert.match(code, /^v2[0-4]_[A-Za-z0-9_-]+$/);
    assert.deepEqual(parseDesign(code), edited);
    const link = new URL(designShareUrl(edited, { source: "copy" }));
    assert.equal(link.pathname, "/tools/pcb-art-studio/s/" + code);
    assert.equal(link.searchParams.get("utm_campaign"), "pcb_art_share");
    const x = new URL(xShareIntentUrl(edited)),
      linkedin = new URL(linkedinShareIntentUrl(edited));
    assert.match(x.searchParams.get("text")!, /@ShipAtoms/);
    for (const [url, channel] of [
      [x, "x"],
      [linkedin, "linkedin"],
    ] as const) {
      const share = new URL(url.searchParams.get("url")!);
      assert.equal(share.pathname, link.pathname);
      assert.equal(share.searchParams.get("utm_source"), channel);
    }
  }
  const legacy = Buffer.from(
    JSON.stringify({ template: 2, mask: "Red", sample: 3 }),
  ).toString("base64url");
  assert.deepEqual(parseDesign(legacy), {
    ...initial,
    template: 2,
    thin: 1.6,
    mask: "Red",
    sample: 3,
  });
});

test("malformed and out-of-range inputs fail before geometry or memory allocation", () => {
  for (const input of [
    null,
    [],
    {},
    { mask: "toString" },
    { finish: "Copper" },
    { x: 110 },
    { template: -1 },
    { thin: 1.2 },
    { sample: 9 },
    { width: 200.1 },
    { height: 2e7 },
    { lines: "A".repeat(241) },
    { invert: 1 },
    { title: 5 },
    { bands: 5 },
    { fit: "Stretch" },
    { size: NaN },
  ]) {
    if (
      input &&
      Object.getPrototypeOf(input) === Object.prototype &&
      !Object.keys(input).length
    )
      assert.deepEqual(restoreDesign(input), initial);
    else assert.throws(() => restoreDesign(input));
  }
  for (const code of [
    "",
    "v29",
    "v20_",
    "!!!",
    "a".repeat(4097),
    ...[
      [2],
      [57, 9],
      [1, "Yellow"],
      [2, false],
      [-1, "test"],
      [1.1, "Blue"],
    ].map((v) => "v20_" + Buffer.from(JSON.stringify(v)).toString("base64url")),
  ])
    assert.throws(() => parseDesign(code));
  for (const art of [
    "0x1.AA",
    "1001x1.AA",
    "1000x1000.AA",
    "1x1.AAAA",
    "1x2.a.",
    "a".repeat(1_333_351),
  ])
    assert.throws(() => parseArt(art));
  assert.throws(() => readDraft('{"art":"1x1.AA"}'));
});

test("artwork stays byte-exact across autosave, resize, remix and undo", () => {
  const art = {
    width: 4,
    height: 2,
    pixels: new Uint8Array([0, 92, 168, 255, 255, 120, 220, 16]),
  };
  assert.deepEqual(parseArt(serializeArt(art)), art);
  const a = { design: presets[0], art };
  assert.deepEqual(readDraft(saveDraft(a)), a);
  const contained = fitImage(a.design, art, 4, 4);
  assert.deepEqual(contained.slice(0, 4), new Uint8Array(4));
  assert.deepEqual(contained.slice(4, 12), art.pixels);
  assert.notDeepEqual(
    fitImage({ ...a.design, fit: "Cover" }, art, 4, 4),
    contained,
  );
  const original = historyFor(a, true);
  const fork = edit(original, { type: "fork" });
  assert.ok(original.shared && !fork.shared);
  assert.equal(fork.present.art, art);
  assert.equal(edit(original, { type: "replace", draft: a }), original);
  const move = (scale: number) => ({
    type: "replace" as const,
    group: "scale",
    draft: { ...a, design: { ...a.design, scale } },
  });
  const first = edit(edit(original, move(80)), move(93));
  assert.ok(!first.shared);
  assert.equal(first.past.length, 1);
  const second = edit(edit(first, { type: "commit" }), move(101));
  assert.equal(second.past.length, 2);
  const undo = edit(second, { type: "undo" });
  assert.equal(undo.present.design.scale, 93);
  assert.equal(edit(undo, { type: "redo" }).present.design.scale, 101);
  assert.equal(edit(undo, move(65)).future.length, 0);
  assert.deepEqual(original.present.design, presets[0]);
  let current = original;
  for (let i = 0; i < 55; i++)
    current = edit(current, { ...move(30 + i), group: undefined });
  assert.equal(current.past.length, 40);
  assert.equal(current.present.art, art);
  assert.equal(
    edit(current, { type: "restore", draft: a, shared: true }).future.length,
    0,
  );
});

test("five original plates reopen with aligned masks, drills, windows and rear ink", () => {
  for (const [i, d] of presets.entries()) {
    const b = compose({
      design: {
        ...d,
        bites: true,
        mark: true,
        hole: true,
        thin: [0.8, 1, 1.6][i % 3],
      },
    });
    assert.deepEqual(b.errors, []);
    assert.equal(b.holes.filter((p) => p.r === 0.25).length, 14);
    for (const side of [-1, 1])
      for (const y of [0.5, b.h - 0.5]) {
        assert.ok(b.edge(b.w / 2 + side * 4.8, y) < 0);
        assert.ok(b.edge(b.w / 2, y) > 0);
      }
    assert.ok(b.outline.length > board(d).outline.length);
    assert.deepEqual(b.outline[0], b.outline.at(-1));
    assert.equal(b.holes.filter((p) => p.pad).length, i === 1 ? 6 : 0);
    assert.ok(b.backInk?.some(Boolean));
    assert.ok(b.cells.includes(METAL));
    assert.ok(
      b.clearance >= 0.3 &&
        b.copper >= 0.15 &&
        b.silk >= 0.15 &&
        b.minDrill === 0.5,
    );
    if (i === 4) {
      assert.ok(b.cells.includes(GLASS));
      assert.ok(!b.cells.some((cell, k) => cell === GLASS && !!b.backInk?.[k]));
      const spec = boardToSpec(b),
        front = surface(spec),
        back = surface(spec, true);
      assert.deepEqual(front.glow, back.glow);
      assert.ok(front.glow![4 * b.cells.indexOf(GLASS)] > 0);
      const metal = b.cells.indexOf(METAL) * 4;
      assert.equal(front.properties[metal], 0);
      assert.ok(
        front.properties[metal + 1] / 255 >= 0.11 &&
          front.properties[metal + 1] / 255 < 0.16,
      );
      assert.ok(front.properties[metal + 2] / 255 > 0.97);
      assert.ok(back.rgb[4 * b.backInk!.indexOf(1)] > 230);
    }
    const bytes = archive(b);
    assert.doesNotThrow(() => validateArchive(bytes, b));
    const files = unzipSync(bytes);
    assert.ok(strFromU8(files["README.txt"]).includes(b.thickness + " mm"));
    if (i === 1) assert.match(strFromU8(files["drill.drl"]), /Plated,PTH/);
  }
});

test("printable glyphs share one deterministic plate in the browser and social card", async () => {
  const payload = await outlines().json();
  assert.equal(payload.license, "/fonts/IBM-Plex-Mono-LICENSE.txt");
  assert.ok(Object.keys(payload.glyphs).length > 350);
  const design = { ...presets[0], title: "Café", subtitle: "029" };
  const server = compose({ design }, silkFont());
  const client = compose(
    { design: { ...design, title: "Cafe\u0301" } },
    payload,
  );
  assert.deepEqual(server.errors, []);
  assert.deepEqual(server.cells, client.cells);
  assert.ok(server.cells.includes(INK));
  const invalid = compose({ design: { ...design, title: "\u4e00" } }, payload);
  assert.throws(() => archive(invalid), /cannot print/);
});

test("custom lettering uses the bundled outlines with hard manufacturing limits", () => {
  const d = {
    ...presets[0],
    title: "ATOMS",
    subtitle: "Board 04",
    x: 42,
    y: 35,
    size: 5,
    qr: "https://shipatoms.com",
    qrSize: 22,
  };
  const b = compose({ design: d }, silkFont());
  assert.deepEqual(b.errors, []);
  assert.ok(b.min >= 0.8 && b.cells.includes(INK));
  validateArchive(archive(b), b);
  assert.throws(() => compose({ design: d }), /font/);
  for (const invalid of [
    { x: 0 },
    { y: 100 },
    { size: 1 },
    { x: 80, y: 80 },
    { qr: "abc".repeat(90), qrSize: 10 },
  ]) {
    const bad = compose({ design: { ...d, ...invalid } }, silkFont());
    assert.ok(bad.errors.length, JSON.stringify(invalid));
    assert.throws(() => archive(bad));
  }
});

test("silk has a plain mask margin on busy artwork and the lighting follows real windows", () => {
  const d = { ...presets[0], mask: "White", mark: true };
  const width = 425,
    height = 275;
  const metal = new Uint8Array(width * height).fill(175);
  const text = new Uint8Array(metal.length);
  const k = width * 102 + 170;
  text[k] = 1;
  const lettering = board(d, metal, text);
  assert.equal(lettering.cells[k], INK);
  for (const offset of [1, -3, 3 * width, -2 * width + 2])
    assert.equal(lettering.cells[k + offset], 0);
  assert.equal(lettering.cells[k + 4], METAL);
  validateArchive(archive(lettering), lettering);
  const shut = boardToSpec(board({ ...d, light: true, windows: false }));
  assert.ok(!shut.light && !shut.windows);
  const noHighlights = boardToSpec(
    board({ ...d, light: true, windows: true, bands: 2 }),
  );
  assert.ok(!noHighlights.light && !noHighlights.windows);
  const opening = new Uint8Array(width * height);
  for (let j = -10; j <= 10; j++)
    opening.fill(255, k + j * width - 10, k + j * width + 11);
  const lit = boardToSpec(
    board({ ...d, mask: "Black", light: true, windows: true }, opening),
  );
  const on = surface(lit),
    off = surface({ ...lit, light: false });
  assert.ok(on.rgb[4 * (k + 11)] > off.rgb[4 * (k + 11)]);
  assert.equal(on.rgb[4 * (k + 55)], off.rgb[4 * (k + 55)]);
  assert.equal(on.glow![4 * (k + 11)], 0);
});

test("ZIP verification rejects equal-area shifts, wrong plating, bad slots, missing and truncated layers", () => {
  const b = board({ ...presets[1], mark: true });
  const original = archive(b);
  const change = (file: string, fn: (s: string) => string) => {
    const files = unzipSync(original);
    const input = strFromU8(files[file]),
      body = fn(input);
    assert.notEqual(input, body);
    files[file] = strToU8(body);
    assert.throws(() => validateArchive(zipSync(files), b), file);
  };
  change("F_Cu.gtl", (v) =>
    v.replace("X9000000Y82000000", "X9100000Y82000000"),
  );
  change("B_Mask.gbs", (v) => v.replace("C,2*", "C,1.6*"));
  change("drill.drl", (v) => v.replace("X32.100", "X32.500"));
  change("drill.drl", (v) => v.replace("C1.000", "C1.200"));
  change("drill.drl", (v) =>
    v.replace("Plated,PTH,ComponentDrill", "NonPlated,NPTH,MechanicalDrill"),
  );
  change("F_Mask.gts", (v) => v.replace("LPD", "LPC"));
  change("Edge_Cuts.gm1", (v) => v.replace("C,0.05", "C,0.25"));
  change("F_Silkscreen.gto", (v) => v.replace(/X\d+Y/, "X300000Y"));
  change("B_Silkscreen.gbo", (v) => v.replace("M02*", ""));
  change("Edge_Cuts.gm1", (v) =>
    v.replace("X8000000Y95000000", "X7000000Y95000000"),
  );
  const files = unzipSync(original);
  delete files["B_Cu.gbl"];
  assert.throws(() => validateArchive(zipSync(files), b), /B_Cu/);
});

test("social routes expose canonical, noindex and exact-design PNG metadata", async () => {
  assert.equal(shareImages["/tools/pcb-art-studio"], "/pcb-art/og/studio.png");
  const cards = [
    presets[1],
    {
      ...presets[1],
      mask: "Green",
      sao: false,
      chamfer: false,
      title: "Moth",
      qr: "shipatoms.com",
    },
  ];
  const files: Buffer[] = [];
  for (const design of cards) {
    const code = encodeDesign(design);
    const meta = sharedMetadata(design, code);
    const url = "https://shipatoms.com/api/pcb-art-og?code=" + code;
    assert.equal(meta.alternates.canonical, "/tools/pcb-art-studio");
    assert.equal(meta.robots.index, false);
    assert.equal(meta.openGraph.url, designShareUrl(design));
    assert.equal(meta.openGraph.images[0].url, url);
    assert.equal(meta.twitter.card, "summary_large_image");
    assert.deepEqual(meta.twitter.images, [url]);
    const result = await imageResponse(new Request(url));
    assert.equal(result.status, 200);
    assert.equal(result.headers.get("Content-Type"), "image/png");
    assert.match(result.headers.get("Cache-Control")!, /s-maxage/);
    const png = Buffer.from(await result.arrayBuffer());
    const { format, width, height } = await sharp(png).metadata();
    assert.deepEqual([format, width, height], ["png", 1200, 630]);
    files.push(png);
  }
  const crop = (data: Buffer) =>
    sharp(data)
      .extract({ left: 530, top: 80, width: 520, height: 460 })
      .raw()
      .toBuffer();
  assert.notDeepEqual(await crop(files[0]), await crop(files[1]));
  const invalid = await imageResponse(
    new Request("https://shipatoms.com/api/pcb-art-og?code=v29"),
  );
  assert.equal(invalid.status, 404);
  assert.equal(invalid.headers.get("cache-control"), "no-store");
});

test("only bounded same-origin snapshots can reach the artwork store", async () => {
  const site = "https://shipatoms.com";
  const request = (
    origin: string,
    body: string,
    more: Record<string, string> = {},
  ) =>
    new Request(site + "/api/pcb-art-design", {
      method: "POST",
      headers: {
        host: "shipatoms.com",
        origin,
        "content-type": "application/json",
        ...more,
      },
      body,
    });
  assert.equal(
    (await upload(request("https://other.invalid", "{}"))).status,
    403,
  );
  assert.equal(
    (await snapshot(new Request(site + "/api/pcb-art-design?code=bad-name")))
      .status,
    400,
  );
  if (!process.env.VERCEL && process.env.PCB_ART_SHARES !== "supabase") {
    assert.equal((await upload(request(site, "{}"))).status, 400);
    assert.equal(
      (await upload(request(site, "{}", { "content-type": "text/plain" })))
        .status,
      415,
    );
    assert.equal(
      (await upload(request(site, "{}", { "content-length": "1400000" })))
        .status,
      413,
    );
    assert.equal(
      (
        await upload(
          request(site, JSON.stringify({ code: "v20", art: "900x900.AA" })),
        )
      ).status,
      400,
    );
  }
});

test("snapshot writes have a bounded short-lived burst allowance", () => {
  const allowed = snapshotBudget();
  for (let n = 0; n < 12; n++) assert.equal(allowed("one", n), true);
  assert.equal(allowed("one", 59999), false);
  assert.equal(allowed("two", 59999), true);
  assert.equal(allowed("one", 60000), true);
});

test("settings and uploads get different immutable, deduplicated short links", async () => {
  // Keep this test strictly local, including on CI with hosted credentials.
  if (process.env.VERCEL || process.env.PCB_ART_SHARES === "supabase") return;
  const site = "http://127.0.0.1:3598",
    endpoint = site + "/api/pcb-art-design";
  const design = {
    ...presets[1],
    title: "Short link",
    mask: "Blue",
    bites: true,
    qr: "shipatoms.com",
  };
  const art = {
    width: 6,
    height: 1,
    pixels: new Uint8Array([0, 74, 81, 191, 202, 255]),
  };
  for (const draft of [{ design }, { design, art }]) {
    const body = saveDraft(draft);
    const save = async () => {
      const response = await upload(
        new Request(endpoint, {
          method: "POST",
          headers: {
            host: "127.0.0.1:3598",
            origin: site,
            "content-type": "application/json",
          },
          body,
        }),
      );
      assert.equal(response.status, 201);
      return (await response.json()).code as string;
    };
    const [code, duplicate] = await Promise.all([save(), save()]);
    assert.equal(code, duplicate);
    assert.match(
      code,
      "art" in draft ? /^u-[A-Za-z0-9_-]{22}$/ : /^d-[A-Za-z0-9_-]{22}$/,
    );
    const stored = await snapshot(new Request(endpoint + "?code=" + code));
    assert.equal(stored.status, 200);
    assert.match(stored.headers.get("cache-control")!, /immutable/);
    assert.equal(await stored.text(), body);
    assert.equal(
      sharedMetadata(design, code).twitter.images[0],
      "https://shipatoms.com/api/pcb-art-og?code=" + code,
    );
  }
});

test("hosted snapshots fail closed and use one immutable record through the Data API", async (t) => {
  const overrides = {
    VERCEL: "1",
    PCB_ART_SHARES: "supabase",
    SUPABASE_URL: "https://studio.invalid/",
    SUPABASE_SERVICE_ROLE_KEY: "local-test-value",
  };
  const before = new Map(
    Object.keys(overrides).map((key) => [key, process.env[key]]),
  );
  t.after(() => {
    for (const [name, value] of before) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });
  // Intercept requests before selecting the adapter. No cloud credentials or network.
  const calls: Request[] = [];
  let record: { code: string; snapshot: string } | undefined;
  let outage = false;
  t.mock.method(
    globalThis,
    "fetch",
    async (input: string, init: RequestInit) => {
      const req = new Request(input, init);
      calls.push(req);
      const url = new URL(req.url);
      assert.equal(url.origin, "https://studio.invalid");
      assert.equal(url.pathname, "/rest/v1/pcb_art_designs");
      assert.equal(req.redirect, "error");
      assert.equal(
        req.headers.get("apikey"),
        overrides.SUPABASE_SERVICE_ROLE_KEY,
      );
      assert.equal(
        req.headers.get("authorization"),
        "Bearer " + overrides.SUPABASE_SERVICE_ROLE_KEY,
      );
      if (outage) return new Response(null, { status: 500 });
      if (req.method === "POST") {
        assert.match(
          req.headers.get("prefer") ?? "",
          /resolution=ignore-duplicates/,
        );
        const incoming = await req.json();
        if (record) assert.deepEqual(incoming, record);
        else record = incoming;
        return new Response(null, { status: 201 });
      }
      assert.equal(req.method, "GET");
      assert.equal(url.searchParams.get("select"), "snapshot");
      assert.equal(url.searchParams.get("limit"), "1");
      return Response.json(
        record && url.searchParams.get("code") === "eq." + record.code
          ? [record]
          : [],
      );
    },
  );
  Object.assign(process.env, overrides);
  const draft = {
    design: { ...presets[4], title: "North" },
    art: { width: 2, height: 1, pixels: new Uint8Array([0, 255]) },
  };
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  assert.ok(!storageEnabled());
  await assert.rejects(() => publish(draft), /unavailable/);
  delete process.env.PCB_ART_SHARES;
  assert.ok(!storageEnabled());
  assert.equal(calls.length, 0);
  assert.deepEqual((await resolveDraft("v24"))?.design, presets[4]);
  Object.assign(process.env, overrides);
  const code = await publish(draft);
  assert.match(code, /^u-[a-zA-Z0-9_-]{22}$/);
  assert.equal(await publish(draft), code);
  assert.deepEqual(record, { code, snapshot: saveDraft(draft) });
  assert.deepEqual(await resolveDraft(code), draft);
  assert.equal(await resolveDraft("d-" + "A".repeat(22)), null);
  outage = true;
  const res = await snapshot(
    new Request("https://studio.invalid/api/pcb-art-design?code=" + code),
  );
  assert.equal(res.status, 503);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(calls.length, 5);
});

test("registered originals include all WebGL posters, variants and social images", async () => {
  assert.deepEqual(pcbArtErrors(registry), []);
  const removed = registry.filter((m) => m.slug !== "pcb-art-studio");
  assert.match(pcbArtErrors(removed).join(" "), /missing registered original/);
  for (const name of slugs) {
    for (const [suffix, w] of [
      ["", 1344],
      ["-medium", 640],
      ["-small", 384],
    ] as const) {
      const poster = await sharp(
        "public/pcb-art/cards/" + name + suffix + ".webp",
      ).metadata();
      assert.equal(poster.width, w);
      assert.ok(poster.hasAlpha);
    }
  }
  for (const name of [...slugs, "studio", "guide-pillar", "converter"]) {
    const { width, height, format } = await sharp(
      readFileSync("public/pcb-art/og/" + name + ".png"),
    ).metadata();
    assert.deepEqual([width, height, format], [1200, 630, "png"]);
  }
});
