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
  starterPresets,
  starterPosters,
  slugs,
  GLASS,
  METAL,
  INK,
} from "../lib/pcb-art-studio/design";
import {
  MotionClock,
  sampleFilm,
  sampleIntro,
  cuts,
  isDetail,
  filmSeconds,
  introSeconds,
} from "../lib/pcb-art-studio/motion";
import { filmCell } from "../lib/pcb-art-studio/render";
import { archive, settings } from "../lib/pcb-art-studio/gerber";
import {
  categories,
  zodiacSet,
  setEstimate,
  badgePath,
  marketplacePages,
  listed,
  findOriginal,
  marketPath,
  originals,
  originalImage,
  originalMovie,
  originalPath,
  originalTitle,
  originalZip,
  remixPath,
} from "../lib/pcb-art-studio/originals";
import { reviewOriginal } from "../lib/pcb-art-studio/originalReview";
import { printFor, printSchema } from "../lib/pcb-art-studio/prints";
import { createHash } from "node:crypto";
import { brokenBoards } from "./fixtures/pcb-art";
import { merchant, sponsoredRel } from "../lib/merchant";
import { Checks, summarize } from "../lib/pcb-art-studio/checks";
import {
  templateFor,
  artTemplates,
  slotsFor,
} from "../lib/pcb-art-studio/templates";
import { POST as badgeQuote } from "../app/api/pcb-art-event-badges/route";
import { dropLabel } from "../components/PcbDropCountdown";
import { measureRuns, inspectPreview } from "../lib/pcb-art-studio/dfm";
import {
  fabs,
  priceGuide,
  processFor,
  serviceFor,
  orderDestination,
  stripeCheckoutEnabled,
  type Fab,
} from "../lib/pcb-art-studio/fabricators";
import { verifyExport } from "../lib/pcb-art-studio/verifyExport";
import {
  receiptFor,
  recentExports,
  saveExport,
  verifiedBlob,
} from "../lib/pcb-art-studio/receipts";
import {
  inspectArchive,
  validateArchive,
} from "../lib/pcb-art-studio/validate";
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
      [63, 88],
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
        assert.equal(hits.length, [1, 7, 0, 4, 0, 0][template]);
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
      contrast: 155,
      cropX: -12,
      cropY: 32,
      engraving: "Crosshatch",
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
      wideMargin: true,
    };
    const code = encodeDesign(edited);
    assert.match(code, /^v2[0-5]_[A-Za-z0-9_-]+$/);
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
    { sample: 12 },
    { width: 200.1 },
    { height: 2e7 },
    { lines: "A".repeat(241) },
    { invert: 1 },
    { title: 5 },
    { bands: 5 },
    { fit: "Stretch" },
    { contrast: 181 },
    { cropX: -51 },
    { cropY: 51 },
    { engraving: "Laser" },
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

test("six board formats reopen with aligned masks, drills, windows and rear ink", () => {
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
  const extra = registry.map((m) =>
    m.slug === "pcb-art-studio"
      ? {
          ...m,
          files: {
            ...m.files,
            "marketplace/unlisted-front.webp": "0".repeat(64),
          },
        }
      : m,
  );
  assert.match(pcbArtErrors(extra).join(" "), /Unlisted PCB artwork/);
  for (const name of starterPosters) {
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

for (const fault of brokenBoards)
  test("DFM rejects " + fault.name, () => {
    const b = fault.master();
    const fab = fault.fab ?? "PCBWay";
    const good = archive(b, fab);
    const clean = inspectArchive(good, b, fab);
    assert.equal(
      clean.readyToHash,
      true,
      "the undamaged fixture must be releasable",
    );
    assert.equal(
      clean.list().find((c) => c.id === fault.expected)?.status,
      "passed",
    );
    let broken: Uint8Array;
    if ("file" in fault) {
      const files = unzipSync(good);
      const value = strFromU8(files[fault.file]);
      const altered = fault.damage(value);
      assert.notEqual(altered, value, "the fault must alter the file");
      files[fault.file] = strToU8(altered);
      broken = zipSync(files);
    } else {
      fault.breakBoard(b);
      broken = archive(b, fab);
    }
    const result = inspectArchive(broken, b, fab);
    const check = result.list().find((c) => c.id === fault.expected);
    assert.equal(check?.status, "failed", JSON.stringify(check));
    assert.equal(result.readyToHash, false);
  });

test("all four profiles inspect routed or drilled slots in exactly one file", async () => {
  for (const fab of fabs) {
    const b = board(presets[1]);
    const result = await verifyExport(b, fab);
    assert.ok(
      result.zip,
      fab + JSON.stringify(result.checks.filter((c) => c.status === "failed")),
    );
    const files = unzipSync(result.zip.bytes);
    const routed = fab === "Elecrow" || fab === "JLCPCB";
    const drill = strFromU8(files["drill.drl"]);
    const edge = strFromU8(files["Edge_Cuts.gm1"]);
    assert.equal(drill.includes("G85"), !routed);
    assert.equal(edge.match(/D02\*/g)?.length, routed ? 2 : 1);
    assert.equal((drill.match(/^X/gm) ?? []).length, routed ? 6 : 7);
    for (const name of [
      "drills",
      "slots",
      "outline",
      "F_Cu.gtl",
      "B_Cu.gbl",
      "F_Mask.gts",
      "B_Mask.gbs",
      "F_Silkscreen.gto",
      "B_Silkscreen.gbo",
      "hash",
    ])
      assert.equal(
        result.checks.find((c) => c.id === name)?.status,
        "passed",
        fab + " " + name,
      );
    assert.match(strFromU8(files["README.txt"]), new RegExp(fab));
    assert.equal(
      result.checks.find((c) => c.id === "lettering")?.status,
      "skipped",
    );
  }
  const noHeader = board({ ...presets[1], sao: false });
  const job = await verifyExport(noHeader, "JLCPCB");
  assert.ok(job.zip);
  assert.equal(job.checks.find((c) => c.id === "drillSize")?.status, "skipped");
  assert.equal(job.checks.find((c) => c.id === "slots")?.status, "passed");
});

test("all starters work with standard and wide margins and a compatible process", async () => {
  for (const d of presets) {
    for (const fab of ["PCBWay", "Elecrow"] as const) {
      const b = board({ ...d, wideMargin: fab === "Elecrow" });
      const result = await verifyExport(b, fab);
      assert.ok(
        result.zip,
        JSON.stringify(result.checks.filter((c) => c.status === "failed")),
      );
      assert.equal(summarize(result.checks).failed, 0);
      assert.equal(
        result.checks.find((c) => c.id === "edge")?.status,
        "passed",
      );
      assert.equal(
        result.checks.find((c) => c.id === "mask")?.status,
        "warning",
      );
    }
  }
});

test("per-fab stock, edge and letter limits block incompatible downloads", async () => {
  const d = presets[0];
  const incompatible = await verifyExport(board(d), "OSH Park");
  assert.equal(incompatible.zip, undefined);
  assert.deepEqual(
    incompatible.checks.filter((c) => c.status === "failed").map((c) => c.id),
    ["stock", "finish"],
  );
  assert.ok(incompatible.checks.slice(3).every((c) => c.status === "skipped"));
  const edge = await verifyExport(board(d), "Elecrow");
  assert.equal(edge.zip, undefined);
  assert.equal(edge.checks.find((c) => c.id === "edge")?.status, "failed");
  const small = compose(
    { design: { ...d, title: "A", subtitle: "one", size: 2 } },
    silkFont(),
  );
  assert.deepEqual(small.errors, []);
  const proof = await verifyExport(small, "JLCPCB");
  assert.equal(proof.zip, undefined);
  assert.equal(
    proof.checks.find((c) => c.id === "lettering")?.status,
    "failed",
  );
  assert.match(
    proof.checks.find((c) => c.id === "lettering")!.detail,
    /0.6 mm.*1 mm/,
  );
  assert.equal(processFor("JLCPCB", "White").maskWeb, 0.13);
  assert.equal(processFor("JLCPCB", "Green").maskWeb, 0.1);
  assert.throws(() => processFor("toString" as Fab, d.mask), /supported/);
  assert.equal(processFor("PCBWay", d.mask).letter, 0.8);
  assert.equal(processFor("OSH Park", d.mask).quantity, 3);
});

test("mask strips, internal gaps and diagonal contacts are measured on both axes", () => {
  const a = measureRuns(Uint8Array.from([0, 1, 0, 1, 0, 0, 1, 0, 1, 0]), 5);
  assert.equal(a.line, 0.2);
  assert.equal(a.gap, 0.2);
  const b = measureRuns(Uint8Array.from([1, 1, 0, 0, 1, 1]), 2);
  assert.equal(b.gap, 0.2);
  assert.equal(measureRuns(Uint8Array.from([0, 1, 1, 0]), 2).corners, 1);
  assert.equal(measureRuns(Uint8Array.from([0, 0, 1, 0]), 4).gap, Infinity);
  assert.equal(measureRuns(new Uint8Array(50), 10).line, Infinity);
});

test("skipped checks never count as passes or unlock a partial export", async () => {
  const blank = new Checks();
  assert.equal(blank.readyToHash, false);
  assert.ok(blank.list().every((c) => c.status === "skipped"));
  const partial = inspectArchive(archive(board(presets[0])), board(presets[0]));
  assert.equal(partial.readyToHash, true);
  partial.skip("drills", "Drill check not configured.");
  assert.equal(partial.readyToHash, false);
  const invalid = await verifyExport(
    board({ ...presets[0], high: 1 }),
    "PCBWay",
  );
  assert.equal(invalid.zip, undefined);
  assert.equal(invalid.checks.find((c) => c.id === "design")?.status, "failed");
  assert.equal(
    invalid.checks.find((c) => c.id === "package")?.status,
    "skipped",
  );
  const b = board(presets[1]);
  const files = unzipSync(archive(b));
  delete files["F_Silkscreen.gto"];
  const report = inspectArchive(zipSync(files), b);
  const rows = report.list();
  assert.equal(report.readyToHash, false);
  assert.equal(rows.find((c) => c.id === "F_Silkscreen.gto")?.status, "failed");
  assert.equal(rows.find((c) => c.id === "ink")?.status, "skipped");
  assert.equal(rows.find((c) => c.id === "outline")?.status, "passed");
  const { passed, warning, failed, skipped } = summarize(rows);
  assert.equal(passed + warning + failed + skipped, rows.length);
  assert.ok(skipped > 0 && failed > 0);
  const corrupt = inspectArchive(new Uint8Array([1, 2]), b);
  assert.equal(corrupt.readyToHash, false);
  assert.ok(
    corrupt
      .list()
      .slice(4)
      .every((c) => c.status === "skipped"),
  );
  const extra = inspectArchive(
    zipSync({ ...unzipSync(archive(b)), "old.gtl": strToU8("old") }),
    b,
  );
  assert.equal(extra.list().find((c) => c.id === "package")?.status, "failed");
});

test("a receipt verifies the downloaded ZIP, detects substitutions and remains local", async () => {
  const b = board({ ...presets[0], mark: true });
  const { zip, checks } = await verifyExport(b, "PCBWay");
  assert.ok(zip);
  const receipt = receiptFor(b, "PCBWay", zip, checks);
  assert.equal(
    receipt.sha256,
    createHash("sha256").update(zip.bytes).digest("hex"),
  );
  assert.deepEqual(zip.bytes, archive(b));
  assert.deepEqual(receipt.checks, checks);
  assert.equal(receipt.etchAllowance, 0.2);
  assert.equal(receipt.limits.letter, 0.8);
  assert.match(receipt.filename, new RegExp(receipt.sha256.slice(0, 12)));
  assert.notEqual(receipt.id, receiptFor(b, "PCBWay", zip, checks).id);
  const blob = new Blob([zip.bytes]);
  assert.equal(await verifiedBlob(receipt, blob), blob);
  const altered = zip.bytes.slice();
  altered[130] ^= 1;
  await assert.rejects(verifiedBlob(receipt, new Blob([altered])), /hash/);
  await assert.rejects(verifiedBlob(receipt), /missing/);
  await assert.rejects(saveExport(receipt, blob), /indexedDB/);
  await assert.rejects(recentExports(), /indexedDB/);
});

test("estimates use published batches, rounding OSH Park up to multiples of three", () => {
  // ENIG boards start at the ENIG floor; OSH Park's rate already includes it.
  const b = board(presets[0]);
  assert.deepEqual(
    fabs.map((fab) => priceGuide(b, fab, 5).amount),
    [17.55, 17.55, 17.55, 72.46],
  );
  assert.deepEqual(
    fabs.map((fab) => priceGuide(b, fab, 10).amount),
    [undefined, undefined, undefined, 144.93],
  );
  const hasl = board(presets[3]);
  assert.deepEqual(
    fabs.map((fab) => priceGuide(hasl, fab, 10).amount),
    [11.25, 4.5, 9, 697.5],
  );
  assert.deepEqual(
    fabs.map((fab) => priceGuide(b, fab, 10).copies),
    [10, 10, 10, 12],
  );
  assert.equal(priceGuide(board(presets[3]), "Elecrow").oversized, true);
  assert.equal(priceGuide(board(presets[3]), "Elecrow").amount, 2.25);
  assert.match(priceGuide(b, "OSH Park").lead, /9 to 12 calendar/);
});

test("fabricator handoffs retain two referrals and a clean JLCPCB quote link", () => {
  const way = merchant(orderDestination("PCBWay")!);
  assert.equal(way?.href, "https://pcbway.com/g/UEB5kp");
  assert.equal(way?.rel, sponsoredRel);
  assert.equal(merchant("https://www.pcbway.com/capabilities.html"), null);
  const crow = merchant(orderDestination("Elecrow")!);
  assert.equal(crow?.rel, sponsoredRel);
  const url = new URL(crow!.href);
  assert.equal(url.hostname, "www.awin1.com");
  assert.deepEqual(url.searchParams.getAll("awinmid"), ["82721"]);
  assert.deepEqual(url.searchParams.getAll("awinaffid"), ["3208103"]);
  assert.equal(
    url.searchParams.get("ued"),
    "https://www.elecrow.com/pcb-manufacturing.html",
  );
  assert.equal(orderDestination("JLCPCB"), "https://cart.jlcpcb.com/quote");
  assert.equal(merchant(orderDestination("JLCPCB")!), null);
  assert.equal(orderDestination("OSH Park"), undefined);
});

test("a dense layer is checked through the last flash and never overflows the parser stack", () => {
  const w = 110,
    side = w * 5;
  const source = Uint8Array.from({ length: side * side }, (_, i) =>
    i % 2 ? 85 : 0,
  );
  const b = board({ ...presets[3], width: w, height: w }, source);
  const bytes = archive(b);
  const files = unzipSync(bytes);
  const film = strFromU8(files["F_Cu.gtl"]);
  assert.ok(film.length > 3_000_000);
  validateArchive(bytes, b);
  files["F_Cu.gtl"] = strToU8(
    film.replace(/X\d+Y\d+D03\*\nM02\*\n$/, "M02*\n"),
  );
  assert.ok(files["F_Cu.gtl"].length < film.length);
  const damaged = inspectArchive(zipSync(files), b);
  assert.equal(
    damaged.list().find((c) => c.id === "F_Cu.gtl")?.status,
    "failed",
  );
  assert.equal(damaged.readyToHash, false);
});

test("rear ink checks each mirrored letter and rejects an opening behind it", () => {
  const b = board({ ...presets[4], mark: true });
  const ok = inspectArchive(archive(b), b);
  const height = ok.list().find((c) => c.id === "lettering")!;
  assert.equal(height.status, "passed");
  assert.match(height.detail, /^1 mm/);
  const cell = b.backInk!.indexOf(1);
  b.cells[cell] = GLASS;
  const bad = inspectArchive(archive(b), b);
  assert.equal(bad.list().find((c) => c.id === "overlap")?.status, "failed");
  const row = Math.floor(cell / b.W);
  const column = cell % b.W;
  for (let n = row; n < row + 7; n++)
    b.backInk!.fill(0, n * b.W + column - 4, n * b.W + column + 5);
  const gone = inspectArchive(archive(b), b);
  assert.equal(gone.list().find((c) => c.id === "lettering")?.status, "failed");
});

test("Cinematic cuts, direction and seam match the 24 fps reference timing", () => {
  assert.deepEqual(
    cuts.map((t) => t * 24),
    [0, 72, 138, 204, 288],
  );
  const shot = (frame: number) => sampleFilm(frame / 24, 1);
  assert.ok(shot(71).pitch < 24 && shot(71).pitch > 23.9);
  assert.equal(shot(72).pitch, 49);
  assert.equal(shot(72).roll, 21);
  assert.ok(shot(137).pitch < 34 && shot(137).roll > 0);
  assert.equal(shot(138).roll, -19);
  assert.equal(shot(138).scale, 3.23);
  assert.ok(shot(203).scale > 3);
  assert.equal(shot(204).pitch, 46);
  assert.equal(shot(204).roll, -25);
  assert.equal(shot(18).pitch / 24, 0.15625);
  const closeProgress = (49 - sampleFilm(3 + 2.75 / 4, 1).pitch) / 16;
  assert.ok(Math.abs(closeProgress - 0.22) < 0.005);
  assert.ok(shot(287).pitch < 0.02);
  assert.ok(shot(1).pitch < 0.02);
  const square = sampleFilm(5.75, 1);
  const portrait = sampleFilm(5.75, 0.63);
  assert.ok(sampleFilm(8.49, 1).u > square.u);
  assert.ok(sampleFilm(8.49, 0.63).u < portrait.u);
  assert.ok(portrait.pitch > square.pitch && portrait.scale < square.scale);
});

test("Every board starts and ends on the same camera and lighting", () => {
  for (const preset of presets) {
    const { w, h } = geometry(preset);
    const ratio = w / h;
    const pose = sampleFilm(0, ratio);
    const end = sampleFilm(filmSeconds, ratio);
    for (const key of Object.keys(pose) as (keyof typeof pose)[])
      assert.ok(Math.abs(pose[key] - end[key]) < 1e-10, key);
    for (let tick = 0; tick < 720; tick++) {
      const t = tick / 60;
      assert.equal(sampleFilm(t, ratio, pose), pose);
      assert.ok(Object.values(pose).every(Number.isFinite));
      assert.ok(pose.u > 0 && pose.u < 1 && pose.v > 0 && pose.v < 1);
      assert.equal(pose.scale > 1, isDetail(t));
      assert.ok(pose.fov >= 20 && pose.fov <= 23.1);
    }
  }
});

test("The clock keeps cuts on time and skips hidden, held and scrubbed intervals", () => {
  for (const rate of [24, 30, 60, 120]) {
    const clock = new MotionClock("playing");
    for (let i = 0; i <= rate * 36; i++) {
      clock.advance(500 + (1000 * i) / rate);
      assert.ok(Math.abs(clock.seconds - (i % (rate * 12)) / rate) < 1e-10);
    }
    clock.advance(38000);
    assert.equal(clock.seconds, 1.5);
    clock.suspend();
    clock.advance(120000);
    assert.equal(clock.seconds, 1.5);
    clock.advance(121500);
    assert.equal(clock.seconds, 3);
    clock.command("pause");
    assert.ok(!clock.running && clock.cinematic);
    clock.advance(190000);
    assert.equal(clock.seconds, 3);
    clock.command(5.75);
    clock.command(NaN);
    clock.command("play");
    clock.advance(250000);
    clock.advance(252750);
    assert.equal(clock.seconds, 8.5);
    clock.command(-1);
    assert.equal(clock.seconds, 0);
    clock.command(20);
    assert.equal(clock.seconds, 12);
    clock.command("play");
    assert.equal(clock.seconds, 0);
    clock.command("exit");
    assert.ok(!clock.running && !clock.cinematic);
  }
});

test("Intro returns once to the poster, and interruption never restarts it", () => {
  assert.equal(sampleIntro(0), 0);
  assert.equal(sampleIntro(introSeconds / 2), 1);
  assert.equal(sampleIntro(introSeconds), 0);
  for (const kind of ["intro", "card"] as const) {
    const clock = new MotionClock(kind);
    clock.advance(500);
    clock.advance(500 + introSeconds * 1000);
    assert.equal(clock.mode, "still");
    assert.equal(clock.seconds, 0);
    const interrupted = new MotionClock(kind);
    interrupted.advance(10);
    interrupted.advance(410);
    interrupted.command("exit");
    interrupted.suspend();
    interrupted.advance(32000);
    assert.equal(interrupted.mode, "still");
    assert.equal(interrupted.seconds, 0);
  }
});

test("the marketplace contains only original designs and each has a remix", async () => {
  assert.equal(stripeCheckoutEnabled, false);
  assert.deepEqual(
    originals.map((item) => item.slug),
    [
      "texas-capitol-first-frost",
      "mount-fuji-torii-reflection",
      "lake-travis-night-skyline",
      "afterglow",
      "luna",
      "helios",
      "undercurrent",
      "nocturne",
      ...artTemplates.filter((t) => t.sha256).map((t) => t.id),
    ],
  );
  assert.equal(
    new Set(originals.map((item) => item.starter)).size,
    starterPresets.length,
  );
  assert.equal(findOriginal("missing-design"), undefined);
  assert.ok(
    categories.every(
      (c) =>
        c === "All" || listed.some((item) => item.categories.includes(c)),
    ),
  );
  assert.equal(
    originals.filter((i) => i.categories.includes("Trading cards")).length,
    artTemplates.filter((t) => t.outline === "rounded").length,
  );
  const artwork: Record<string, string> = shareImages;
  const base = "https://shipatoms.com";
  assert.ok(artwork[marketPath]);
  for (const item of originals) {
    const d = starterPresets[item.starter];
    const work = printFor(item);
    const spec = geometry(d);
    assert.deepEqual(
      [work.w, work.h, work.thickness, work.mask, work.finish],
      [spec.w, spec.h, spec.thickness, d.mask, d.finish],
    );
    const url = new URL(remixPath(item), base);
    assert.equal(url.pathname, "/tools/pcb-art-studio");
    assert.equal(findOriginal(url.searchParams.get("starter")!), item);
    assert.deepEqual(parseDesign(encodeDesign(d)), d);
    const schema = printSchema(item, base);
    assert.equal(schema["@type"], "CreativeWork");
    assert.equal(schema.name, originalTitle(item));
    assert.equal(schema.image["@type"], "ImageObject");
    assert.equal(schema.image.contentUrl, base + work.front);
    assert.equal(schema.creator.name, "ShipAtoms Originals");
    assert.doesNotMatch(
      JSON.stringify(schema),
      /"(?:price|offers|Product|Offer)"/,
    );
    const og = await sharp("public" + artwork[originalPath(item)]).metadata();
    assert.deepEqual([og.width, og.height], [1200, 630]);
    for (const path of [
      work.small,
      work.front,
      work.back,
      originalImage(item),
      ...(item.archive ? [originalImage(item, "angled")] : []),
    ]) {
      const media = await sharp("public" + path).metadata();
      assert.equal(media.format, "webp");
      assert.ok(media.width >= 640);
    }
    if (item.sweep) {
      const movie = readFileSync("public" + originalMovie(item));
      assert.equal(movie.toString("ascii", 4, 8), "ftyp");
      assert.ok(
        movie.indexOf("moov") > 0 &&
          movie.indexOf("moov") < movie.indexOf("mdat"),
      );
    }
  }
});

test("each original KiCad archive matches its physical format and studio outline", async () => {
  for (const item of originals) {
    if (!item.archive) continue;
    const d = starterPresets[item.starter];
    const b = board(d);
    const bytes = new Uint8Array(readFileSync("public" + originalZip(item)));
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      item.archive.sha256,
    );
    const files = unzipSync(bytes);
    assert.equal(Object.keys(files).length, 10);
    const read = (suffix: string) => strFromU8(files[item.slug + suffix]);
    const job = JSON.parse(read("-job.gbrjob"));
    const spec = job.GeneralSpecs;
    assert.deepEqual(
      [spec.ProjectId.Name, spec.LayerNumber, spec.BoardThickness, spec.Finish],
      [item.slug, 2, 1.6, "ENIG"],
    );
    assert.deepEqual(
      [d.mask, d.finish, b.thickness],
      [item.sweep ? "Matte Black" : item.archive.mask, "ENIG Gold", 1.6],
    );
    assert.ok(Math.abs(spec.Size.X - b.w - 0.05) < 0.003);
    assert.ok(Math.abs(spec.Size.Y - b.h - 0.05) < 0.003);
    assert.deepEqual(
      job.MaterialStackup.filter(
        (x: { Type: string }) => x.Type === "SolderMask",
      ).map((x: { Color: string }) => x.Color),
      [item.archive.mask, item.archive.mask],
    );
    assert.equal(job.FilesAttributes.length, 7);
    for (const { Path } of job.FilesAttributes) assert.ok(files[Path], Path);
    const plotted = (suffix: string) => {
      const p = createParser();
      p.feed(read(suffix));
      const image = plot(p.result());
      assert.equal(image.units, "mm");
      return image.children;
    };
    assert.equal(plotted(".drl").length, 0);
    assert.equal(b.holes.length, templateFor(d)?.holes?.length ?? 0);
    const paths = plotted("-Edge_Cuts.gm1");
    assert.equal(paths.length, 1);
    const path = paths[0];
    assert.ok(path.type === "imagePath");
    const originX = Math.min(...path.segments.map((v) => v.start[0]));
    const originY = Math.max(...path.segments.map((v) => v.start[1]));
    if (item.sweep || templateFor(d)?.outline === "die-cut") {
      if (item.sweep) assert.equal(path.segments.length, 8);
      for (const [i, v] of path.segments.entries()) {
        const x = v.start[0] - originX,
          y = originY - v.start[1];
        if (i < b.outline.length - 1) {
          assert.ok(
            Math.hypot(x - b.outline[i][0], y - b.outline[i][1]) < 0.01,
          );
          assert.ok(
            Math.hypot(
              v.end[0] - originX - b.outline[i + 1][0],
              originY - v.end[1] - b.outline[i + 1][1],
            ) < 0.01,
          );
        } else {
          const hole = b.holes[0];
          assert.ok(
            Math.abs(Math.hypot(x - hole.x, y - hole.y) - hole.r) < 0.02,
          );
        }
      }
    } else {
      assert.equal(b.w, 63);
      assert.equal(b.h, 88);
      assert.equal(d.template, 5);
      for (const line of path.segments)
        assert.ok(
          Math.abs(b.edge(line.start[0] - originX, originY - line.start[1])) <
            0.005,
        );
    }
    for (const fab of fabs) {
      const review = await reviewOriginal(item, b, fab, bytes);
      const status = (id: string) =>
        review.checks.find((c) => c.id === id)?.status;
      assert.equal(status("hash"), "passed");
      assert.equal(status("F_Cu.gtl"), "skipped");
      assert.equal(
        status("edge"),
        item.archive.copperEdge == null ? "skipped" : "passed",
      );
      assert.equal(
        status("package"),
        item.archive.mask === "Blue" && d.mask !== "Blue"
          ? "warning"
          : "passed",
      );
      if (fab === "OSH Park") {
        assert.equal(status("finish"), "failed");
        assert.equal(review.zip, undefined);
      } else {
        assert.ok(review.zip);
        assert.equal(review.zip.bytes, bytes);
        const receipt = receiptFor(
          b,
          fab,
          review.zip,
          review.checks,
          10,
          item.slug,
        );
        assert.equal(receipt.filename, item.slug + "-gerbers.zip");
        assert.equal(receipt.source, "KiCad original");
        assert.equal(receipt.order, settings(b, fab, 10));
      }
    }
    const modified = bytes.slice();
    if (item.archive.copperEdge != null) {
      const tooClose = {
        ...item,
        archive: { ...item.archive, copperEdge: 0.1 },
      };
      const blocked = await reviewOriginal(tooClose, b, "Elecrow", bytes);
      assert.equal(blocked.zip, undefined);
      assert.equal(
        blocked.checks.find((c) => c.id === "edge")?.status,
        "failed",
      );
    }
    modified[modified.length - 1] ^= 1;
    const failed = await reviewOriginal(item, b, "PCBWay", modified);
    assert.equal(failed.zip, undefined);
    assert.equal(failed.checks.find((c) => c.id === "hash")?.status, "failed");
    assert.equal(
      (await reviewOriginal(item, board({ ...d, mark: true }), "PCBWay", bytes))
        .zip,
      undefined,
    );
  }
});

test("a generated order binds the quantity to readback, receipt and file hash", async () => {
  const b = board(presets[0]);
  const five = await verifyExport(b, "JLCPCB", 5);
  const ten = await verifyExport(b, "JLCPCB", 10);
  assert.ok(five.zip && ten.zip);
  assert.notEqual(five.zip.sha256, ten.zip.sha256);
  const wrong = inspectArchive(ten.zip.bytes, b, "JLCPCB", 5);
  assert.equal(wrong.readyToHash, false);
  assert.equal(wrong.list().find((c) => c.id === "package")?.status, "failed");
  const receipt = receiptFor(b, "JLCPCB", ten.zip, ten.checks, 10);
  assert.ok(
    strFromU8(unzipSync(ten.zip.bytes)["README.txt"]).startsWith(
      receipt.order + "\n",
    ),
  );
  assert.match(receipt.order, /10 copies \/ JLCPCB/);
  assert.match(settings(b, "OSH Park", 10), /12 copies/);
});

test("a studio remix of each original has a checked, editable CAM export", async () => {
  for (const item of originals) {
    if (!item.archive) continue;
    const design = starterPresets[item.starter];
    const front = templateFor(design)!.text_slots[0];
    for (const fab of ["PCBWay", "Elecrow", "JLCPCB"] as const) {
      const b = compose(
        {
          design: {
            ...design,
            wideMargin: fab === "Elecrow",
            inscriptions: {
              [front.id]: "June 2027",
              maker: "ABC",
              back_message: "Austin",
              back_edition_no: "07 / 100",
            },
            inks: { back_message: "gold" },
          },
        },
        silkFont(),
      );
      const review = await verifyExport(b, fab, 5);
      assert.ok(review.zip, item.slug + " / " + fab);
      assert.notEqual(review.zip.sha256, item.archive.sha256);
      assert.equal(
        review.checks.find((c) => c.id === "outline")?.status,
        "passed",
      );
    }
  }
});

test("old landmark links keep their square outline when new originals clip corners", () => {
  // The original Texas starter had a blue mask and no wall mounting holes.
  const code =
    "v23_" +
    Buffer.from(JSON.stringify([0, 9, 2, "ENIG Gold", 5, 99, 6, 140])).toString(
      "base64url",
    );
  const previous = parseDesign(code);
  assert.equal(encodeDesign(previous), code);
  assert.equal(previous.mask, "Blue");
  assert.equal(previous.chamfer, true);
  assert.equal(previous.clipCorners, false);
  const { outline, holes } = geometry(previous);
  assert.deepEqual(holes, []);
  assert.deepEqual(outline, [
    [0, 0],
    [99, 0],
    [99, 140],
    [0, 140],
    [0, 0],
  ]);
  const next = { ...previous, clipCorners: true };
  const edited = parseDesign(encodeDesign(next));
  assert.deepEqual(edited, next);
  assert.deepEqual(
    geometry(edited).outline,
    geometry(starterPresets[5]).outline,
  );
  assert.equal(geometry(edited).outline.length, 9);
});

test("crop, contrast and hatch change the actual layer data without changing legacy links", () => {
  const v2 =
    "v20_" +
    Buffer.from(JSON.stringify([1, "Red", 19, "Ink", 33, true])).toString(
      "base64url",
    );
  assert.deepEqual(parseDesign(v2), {
    ...presets[0],
    mask: "Red",
    title: "Ink",
    wideMargin: true,
  });
  const art = { width: 2, height: 2, pixels: Uint8Array.of(0, 100, 155, 255) };
  assert.deepEqual(
    [...fitImage({ ...initial, cropX: 50 }, art, 2, 2)],
    [0, 0, 0, 155],
  );
  assert.deepEqual(
    [...fitImage({ ...initial, cropY: -50 }, art, 2, 2)],
    [155, 255, 0, 0],
  );
  const source = compose({ design: presets[0], art });
  const shifted = compose({
    design: { ...presets[0], cropX: -20, cropY: 11, contrast: 180 },
    art,
  });
  assert.notDeepEqual(source.counts, shifted.counts);
  const hashes = ["Solid", "Hatch", "Crosshatch"].map((engraving) =>
    createHash("sha256")
      .update(board({ ...presets[0], engraving }).cells)
      .digest("hex"),
  );
  assert.equal(new Set(hashes).size, 3);
  assert.notDeepEqual(
    board({ ...presets[0], contrast: 40 }).counts,
    board(presets[0]).counts,
  );
});

test("replaying the light sweep resets a paused film and can be interrupted", () => {
  const clock = new MotionClock();
  clock.command(6.5);
  clock.command("intro");
  assert.equal(clock.mode, "intro");
  assert.equal(clock.seconds, 0);
  clock.advance(1000);
  clock.advance(1750);
  assert.equal(clock.seconds, 0.75);
  clock.command("exit");
  clock.advance(8500);
  assert.equal(clock.mode, "still");
});

test("personalization IDs select every approved template and every element changes a physical film or a drill", () => {
  assert.ok(artTemplates.length >= 14);
  assert.equal(
    new Set(artTemplates.map((t) => t.id)).size,
    artTemplates.length,
  );
  assert.equal(zodiacSet.length, 12);
  assert.equal(zodiacSet[0].animal, "Goat");
  const issued = zodiacSet.filter((t) => t.item);
  assert.equal(issued.length, 12);
  assert.equal(issued[0].item?.slug, "sa-z08-goat");
  assert.equal(issued[0].item?.code, "SA-Z08");
  assert.equal(setEstimate(5), "$210.60");
  assert.equal(setEstimate(50), "$648.48");
  assert.equal(
    new Set(issued.map((t) => t.item?.slug)).size,
    artTemplates.filter((t) => t.zodiac).length,
  );
  assert.ok(issued.every((t) => t.animal === t.item?.zodiac));
  assert.ok(marketplacePages.some((p) => p.href === badgePath));
  for (const t of artTemplates) {
    const item = findOriginal(t.id)!;
    const d = starterPresets[item.starter];
    assert.equal(templateFor(d), t);
    const plain = board(d);
    assert.deepEqual([plain.w, plain.h], t.size_mm);
    assert.equal(plain.thickness, 1.6);
    assert.equal(plain.W * plain.H, plain.cells.length);
    assert.equal(plain.backCells.length, plain.cells.length);
    assert.deepEqual(plain.errors, []);
    const slots = slotsFor(d, plain.w, plain.h);
    assert.equal(new Set(slots.map((s) => s.id)).size, slots.length);
    for (const name of ["maker", "back_message", "back_edition_no"])
      assert.ok(slots.some((s) => s.side === "back" && s.id === name));
    assert.ok(t.elements.length > 1 && t.elements.length <= 31);
    assert.equal(new Set(t.elements.map((e) => e.id)).size, t.elements.length);
    for (const e of t.elements) {
      const changed = { ...d, toggles: { [e.id]: !e.default } };
      assert.deepEqual(parseDesign(encodeDesign(changed)), changed);
      const b = board(changed);
      const context = d.templateId + " / " + e.id;
      const checked = inspectArchive(archive(b), b);
      assert.equal(checked.readyToHash, true, context);
      if (e.hole) {
        assert.equal(b.holes.length, 0);
        assert.notEqual(plain.holes.length, b.holes.length);
      } else if (e.back) {
        assert.notDeepEqual(b.backCells, plain.backCells, context);
        assert.deepEqual(b.cells, plain.cells, context);
        assert.ok(!b.backCells.includes(METAL));
      } else {
        assert.notDeepEqual(b.cells, plain.cells, context);
        if (e.bare) {
          assert.ok(plain.cells.includes(GLASS), context);
          assert.ok(
            !b.cells.includes(GLASS) && !b.backCells.includes(GLASS),
            context,
          );
        }
      }
      const review = inspectPreview(b, "PCBWay");
      assert.deepEqual(
        review.issues.filter((q) => q.status === "failed"),
        [],
        context,
      );
    }
  }
});
test("the twelve final card jobs require Elecrow Advanced and reject OSH Park, even after recoloring", async () => {
  for (const { item } of zodiacSet) {
    const d = starterPresets[item!.starter];
    const b = board(d);
    const t = templateFor(d)!;
    assert.equal(t.rules?.min_copper_width_mm, 0.127);
    assert.equal(t.rules?.min_copper_gap_mm, 0.127);
    assert.equal(t.price_estimates_usd?.[50], 54.04);
    assert.equal(serviceFor("PCBWay", d), "standard");
    assert.equal(serviceFor("JLCPCB", d), "standard");
    assert.equal(serviceFor("Elecrow", d), "advanced");
    assert.equal(serviceFor("OSH Park", d), "unavailable");
    assert.equal(priceGuide(b, "JLCPCB", 5).amount, 17.55);
    assert.equal(priceGuide(b, "JLCPCB", 10).display, "Quote");
    assert.equal(priceGuide(b, "Elecrow").amount, undefined);
    assert.equal(priceGuide(b, "OSH Park").amount, undefined);
    assert.equal(
      priceGuide(board({ ...d, thin: 0.8 }), "JLCPCB").amount,
      undefined,
    );
    assert.match(settings(b, "Elecrow", 5), /Elecrow Advanced PCB/);
    assert.ok(Math.abs(processFor("Elecrow", d.mask, d).trace - 0.0762) < 1e-6);
    const changed = board({
      ...d,
      mask: "Purple",
      toggles: { led_windows: false },
    });
    const blocked = await verifyExport(changed, "OSH Park", 5);
    assert.equal(blocked.zip, undefined);
    assert.match(
      blocked.checks.find((c) => c.id === "finish")!.detail,
      /0.1524 mm.*0.127 mm/,
    );
    const advanced = await verifyExport(changed, "Elecrow", 5);
    assert.ok(advanced.zip, t.id);
    const readme = strFromU8(unzipSync(advanced.zip.bytes)["README.txt"]);
    assert.match(readme, /Elecrow Advanced PCB/);
    assert.equal(
      receiptFor(changed, "Elecrow", advanced.zip, advanced.checks).service,
      "advanced",
    );
  }
  assert.equal(processFor("Elecrow", "Black").trace, 0.1524);
  assert.equal(serviceFor("Elecrow", presets[5]), "standard");
});
test("fitted inscriptions can be shared, forked, undone and restored without mutating the original", () => {
  for (const item of originals) {
    const d = starterPresets[item.starter];
    const { w, h } = geometry(d);
    const slots = slotsFor(d, w, h);
    const inscriptions = Object.fromEntries(
      slots.map((s) => [s.id, "A".repeat(s.max_chars)]),
    );
    const inks = Object.fromEntries(
      slots
        .filter((s) => !s.fixed_ink)
        .map((s) => [
          s.id,
          s.ink === "gold" ? ("ink" as const) : ("gold" as const),
        ]),
    );
    const design = { ...d, inscriptions, inks };
    const draft = { design };
    const saved = readDraft(saveDraft(draft));
    assert.deepEqual(saved.design, design);
    const next = edit(historyFor({ design: d }, true), {
      type: "replace",
      draft,
    });
    assert.equal(next.shared, false);
    const undo = edit(next, { type: "undo" });
    assert.deepEqual(undo.present.design, d);
    assert.deepEqual(edit(undo, { type: "redo" }).present.design, design);
    const b = compose(saved, silkFont());
    assert.deepEqual(b.errors, [], item.slug);
    assert.deepEqual(
      inspectPreview(b, "PCBWay").issues.filter((q) => q.status === "failed"),
      [],
      item.slug,
    );
    assert.ok(b.letters.some((b) => b.rear));
    assert.equal(
      b.letters.length,
      slots.reduce((n, s) => n + s.max_chars, 0),
    );
    assert.throws(() => compose({ design }), /font/);
    for (const s of slots)
      assert.throws(
        () =>
          parseDesign(
            encodeDesign({
              ...d,
              inscriptions: { [s.id]: "a".repeat(s.max_chars + 1) },
            }),
          ),
        /lettering/,
      );
    assert.deepEqual(d.inscriptions, {});
  }
});
test("fitted names and edition slashes preserve both engraved frame rules", () => {
  const d = starterPresets[findOriginal("sa-z05-dragon")!.starter];
  const plain = board(d);
  const printed = compose(
    {
      design: {
        ...d,
        inscriptions: {
          title: "Jay Q",
          serial: "1 / 20",
          flavor: "January",
          back_message: "For Jo",
          back_edition_no: "07 / 100",
        },
      },
    },
    silkFont(),
  );
  for (const [side, rows] of [
    ["cells", [65.1, 65.9, 73.5, 74.5, 76.3, 80.5, 84.5, 85.7]],
    ["backCells", [73.5, 74.3, 79.7, 80.5, 84.5, 84.7, 85.7]],
  ] as const)
    for (const y of rows) {
      const start = Math.floor(y * 5) * plain.W;
      const before = plain[side].slice(start, start + plain.W);
      assert.ok(before.filter(Boolean).length > 100);
      assert.deepEqual(
        printed[side].slice(start, start + plain.W),
        before,
        side + " at " + y + " mm",
      );
    }
});
test("unknown plates, components, placements and nested settings fail closed", () => {
  const d = starterPresets[findOriginal("sa-z07-horse")!.starter];
  for (const invalid of [
    { templateId: "../unknown" },
    { template: 0 },
    { bites: true },
    { sample: 7 },
    { toggles: { constructor: false } },
    { toggles: { animal_art: "true" } },
    { toggles: [] },
    { toggles: null },
    { inscriptions: { title: [] } },
    { inscriptions: { title: "bad\ntext" } },
    { inks: { title: "unknown" } },
    { inscriptions: { none: "hidden" } },
    { inks: "gold" },
  ])
    assert.throws(() => restoreDesign({ ...d, ...invalid }));
  const rat = starterPresets[findOriginal("sa-z01-rat")!.starter];
  assert.throws(() => restoreDesign({ ...rat, inks: { maker: "gold" } }));
  const test = { ...d, inscriptions: { title: "\u4e00" } };
  assert.throws(
    () => archive(compose({ design: test }, silkFont())),
    /cannot print/,
  );
});
test("reverse film readback checks the mirrored letters, missing metal, missing mask and coil reserve", async () => {
  const base = starterPresets[findOriginal("sa-z05-dragon")!.starter];
  const design = {
    ...base,
    inscriptions: {
      maker: "SA",
      back_message: "June",
      back_edition_no: "07 / 100",
    },
    inks: { back_message: "gold" as const },
  };
  const b = compose({ design }, silkFont());
  const original = archive(b),
    files = unzipSync(original);
  assert.ok(b.letters.some((k) => k.rear && k.metal));
  assert.ok(b.letters.some((k) => k.rear && !k.metal));
  const mirror = b.letters.filter((k) => k.rear && k.metal);
  assert.ok(mirror[0].left > mirror[1].left);
  assert.equal(inspectArchive(original, b).readyToHash, true);
  assert.deepEqual(
    (
      await reviewOriginal(
        findOriginal(base.templateId)!,
        b,
        "PCBWay",
        new Uint8Array(
          readFileSync("public" + originalZip(findOriginal(base.templateId)!)),
        ),
      )
    ).zip,
    undefined,
  );
  for (const layer of ["B_Cu.gbl", "B_Mask.gbs", "B_Silkscreen.gbo"] as const) {
    const damaged = zipSync({
      ...files,
      [layer]: strToU8(strFromU8(files[layer]).replace(/^X.*D03\*\n/m, "")),
    });
    const report = inspectArchive(damaged, b);
    assert.equal(report.readyToHash, false);
    assert.equal(report.list().find((c) => c.id === layer)?.status, "failed");
  }
  const box = b.letters.find((t) => t.rear && !t.metal)!;
  for (let j = box.top; j < box.bottom; j++)
    b.backInk!.fill(0, j * b.W + box.left, j * b.W + box.right);
  const missing = inspectArchive(archive(b), b);
  assert.equal(
    missing.list().find((c) => c.id === "lettering")?.status,
    "failed",
  );
  const shorted = board(base);
  shorted.backCells[200 * shorted.W + 124] = METAL;
  assert.equal(
    inspectArchive(archive(shorted), shorted)
      .list()
      .find((c) => c.id === "design")?.status,
    "failed",
  );
});
test("date rollover leaves a real event date, never a negative countdown", () => {
  assert.equal(dropLabel(Date.parse("2027-02-05T05:59:00Z")), "1d 0h 1m");
  assert.equal(dropLabel(Date.parse("2027-02-06T06:00:00Z")), "");
  assert.equal(dropLabel(Date.parse("2027-02-07T06:00:00Z")), "");
});
test("event badges validate dates and stock counts, block traps and use a mocked Resend transport", async (t) => {
  const keys = ["NEWSLETTER_MODE", "VERCEL_ENV", "RESEND_API_KEY"] as const;
  const env = keys.map((k) => process.env[k]);
  t.after(() =>
    keys.forEach((k, i) => {
      if (env[i] === undefined) delete process.env[k];
      else process.env[k] = env[i];
    }),
  );
  const calls: {
    url: string;
    body: Record<string, unknown>;
    method: string | undefined;
  }[] = [];
  const fetcher = t.mock.method(
    globalThis,
    "fetch",
    async (url: string, opts: RequestInit) => {
      calls.push({
        url,
        method: opts.method,
        body: JSON.parse(String(opts.body)),
      });
      return Response.json({ id: "mock-only" });
    },
  );
  process.env.NEWSLETTER_MODE = "mock";
  const body = {
    name: "Sam",
    email: "sam@example.test",
    event: "Hardware night",
    date: "2099-02-28",
    quantity: "55",
    notes: "Purple mask",
    website_confirm: "",
  };
  const send = (extra: object = {}, type = "application/json") =>
    badgeQuote(
      new Request("http://localhost/api/pcb-art-event-badges", {
        method: "POST",
        headers: { "content-type": type },
        body: JSON.stringify({ ...body, ...extra }),
      }),
    );
  const ok = await send();
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).mock, true);
  for (const bad of [
    { name: " " },
    { event: "Inject\nheader" },
    { email: "no" },
    { date: "2099-02-29" },
    { date: "2001-01-01" },
    { quantity: "0" },
    { quantity: 1.5 },
    { quantity: true },
    { website_confirm: "bot" },
    { notes: "z".repeat(10001) },
  ])
    assert.equal((await send(bad)).status, 400);
  assert.equal((await send({}, "text/plain")).status, 400);
  assert.equal(fetcher.mock.callCount(), 0);
  process.env.NEWSLETTER_MODE = "production";
  process.env.VERCEL_ENV = "production";
  delete process.env.RESEND_API_KEY;
  assert.equal((await send()).status, 503);
  process.env.RESEND_API_KEY = "mock-only";
  assert.equal((await send()).status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.resend.com/emails");
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].body.reply_to, body.email);
  assert.deepEqual(calls[0].body.to, ["hello@shipatoms.com"]);
  assert.match(String(calls[0].body.text), /55\n\nPurple mask/);
  fetcher.mock.mockImplementation(
    async () => new Response(null, { status: 503 }),
  );
  assert.equal((await send()).status, 503);
  process.env.NEWSLETTER_MODE = "mock";
  assert.equal((await send()).status, 200);
  assert.equal((await send()).status, 429);
});
