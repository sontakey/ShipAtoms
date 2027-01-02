// node --import tsx scripts/pcb-art-plates.mjs <source directory>
// Offline importer. Only JSON, artwork and checked KiCad files are inputs.
// The website reads the two generated JSON files, never a design script.
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { join } from "node:path";
import { createParser } from "@tracespace/parser";
import { plot } from "@tracespace/plotter";
import { unzipSync, strFromU8, zlibSync } from "fflate";
import sharp from "sharp";
import { landmarkPlate } from "../lib/pcb-art-studio/landmarks.ts";

const root = process.argv[2];
if (!root) throw Error("Pass a folder of reviewed templates.");
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const catalog = await json("data/pcb-art-templates.json");
const plates = {};
const output = "public/pcb-art/marketplace/gerbers";
const verified = new Map();
const approved = new Set(catalog.map((t) => t.id));
if (
  approved.size !== catalog.length ||
  catalog.some((t) => !/^[a-z0-9-]+$/.test(t.id))
)
  throw Error("Expected unique template IDs.");
for (const dir of await readdir(root, { withFileTypes: true }))
  if (dir.isDirectory() && !approved.has(dir.name))
    throw Error("Unregistered template: " + dir.name);

// The public catalog keeps only the settings needed by the studio. Check
// its normalized fields against the supplied template and both KiCad reports.
function checkTemplate(spec, source, slots, report, details) {
  const { id } = spec,
    { drc, fab, checks } = report;
  const matches = (a, b, fields) =>
    fields.every((k) => isDeepStrictEqual(a?.[k], b?.[k]));
  if (
    !matches(source, spec, ["id", "size_mm", "mask", "finish"]) ||
    source.thickness_mm !== 1.6 ||
    !isDeepStrictEqual(source.text_slots, slots) ||
    source.elements.some(
      (e) =>
        !spec.elements.some((t) => t.id === e.id && t.default === e.default),
    ) ||
    slots.some(
      (s) =>
        !spec.text_slots.some(
          (slot) =>
            slot.id === s.id &&
            slot.side === (s.side ?? "front") &&
            matches(slot, s, [
              "box_mm",
              "center_mm",
              "text_area_width_mm",
              "font_size_mm",
              "max_chars",
              "example",
            ]),
        ),
    )
  )
    throw Error("Check source geometry, elements and lettering on " + id);
  if (
    spec.zodiac &&
    (source.animal !== spec.zodiac ||
      source.card_number !== spec.code ||
      !isDeepStrictEqual(source.rules, spec.rules) ||
      !matches(source.price_estimates_usd, spec.price_estimates_usd, [
        "5",
        "50",
      ]) ||
      source.checks.led_back_copper_overlap_mm2 !== 0 ||
      source.checks.led_back_mask_unopened_mm2 !== 0 ||
      source.checks.kicad_drc_errors !== 0 ||
      checks["front_copper_thinner_than_" + spec.rules.min_copper_width_mm] !==
        0 ||
      checks["back_copper_thinner_than_" + spec.rules.min_copper_width_mm] !==
        0 ||
      checks["silk_thinner_than_" + spec.rules.min_silk_width_mm] !== 0 ||
      checks.kicad_union_slivers_front_back.some((n) => n !== 0) ||
      [checks.front_gap_check, checks.back_gap_check].some(
        (side) =>
          side.thin.significant_pieces !== 0 ||
          side.narrow_gaps.significant_pieces !== 0 ||
          side.separate_pairs_under_min !== 0 ||
          side.narrow_holes !== 0,
      ) ||
      !matches(source.nfc_keepout_mm, spec.nfc_keepout_mm, [
        "x",
        "y",
        "w",
        "h",
      ]) ||
      checks.back_copper_in_nfc_keepout_mm2 !== 0)
  )
    throw Error("Check series and back keepout on " + id);
  if (
    spec.copper_edge_mm != null &&
    spec.copper_edge_mm !==
      Math.min(checks.front_copper_to_edge_mm, checks.back_copper_to_edge_mm)
  )
    throw Error("Wrong copper clearance on " + id);
  if (
    details.source !== id + ".kicad_pcb" ||
    details.violations.length ||
    details.unconnected_items.length ||
    drc.exit !== 0 ||
    drc.errors !== 0 ||
    drc.violations !== 0 ||
    fab.gerber_exit !== 0 ||
    fab.drill_exit !== 0
  )
    throw Error("Unverified source for " + id);
}

// Retain the vectors in the public ZIP. Only editable remixes use CAM cells.
const pack = (pixels) =>
  Buffer.from(zlibSync(pixels, { level: 9 })).toString("base64");
const mm = (x) => Math.round(x * 10000) / 10000;
function plotFile(bytes) {
  const parser = createParser();
  parser.feed(strFromU8(bytes));
  const tree = parser.result();
  if (
    tree.children.at(-1)?.type !== "done" ||
    tree.children.some((n) => n.type === "error" || n.type === "unimplemented")
  )
    throw Error("Unsupported KiCad command.");
  const image = plot(tree);
  if (image.units !== "mm") throw Error("Expected a metric job.");
  // Plotter omits polarity on regions. KiCad clears mask openings from the
  // end of a silk film. Replay those regions in file order using black paint.
  let dark = true;
  const polarity = [];
  for (const node of tree.children) {
    if (node.type === "loadPolarity") dark = node.polarity === "dark";
    if (node.type === "regionMode" && node.region) polarity.push(dark);
  }
  if (polarity.length && polarity.length !== image.children.length)
    throw Error("Region count mismatch.");
  return image.children.map((child, i) => ({ ...child, dark: polarity[i] }));
}
function perimeter(bytes, offset) {
  const paths = [];
  for (const path of plotFile(bytes)) {
    if (path.type !== "imagePath") throw Error("Expected routed lines.");
    for (const line of path.segments) {
      if (line.type !== "line") throw Error("Flatten curves before importing.");
      const point = ([x, y]) => [mm(x - offset[0]), mm(-y - offset[1])];
      const [x, y] = point(line.start),
        prev = paths.at(-1)?.at(-1);
      if (!prev || prev[0] !== x || prev[1] !== y) paths.push([[x, y]]);
      paths.at(-1).push(point(line.end));
    }
  }
  for (const path of paths)
    if (String(path[0]) !== String(path.at(-1))) throw Error("Open outline.");
  return paths;
}

async function film(bytes, W, H, [ox, oy]) {
  const paths = [];
  for (const region of plotFile(bytes)) {
    if (region.type !== "imageRegion")
      throw Error("Expected filled KiCad regions.");
    const commands = [];
    let prev;
    const xy = ([x, y]) => mm(x - ox) + " " + mm(-y - oy);
    for (const line of region.segments) {
      if (line.type !== "line") throw Error("Expected straight edges.");
      const a = xy(line.start);
      if (prev !== a) commands.push("M" + a);
      prev = xy(line.end);
      commands.push("L" + prev);
    }
    paths.push(
      '<path fill="' +
        (region.dark ? "white" : "black") +
        '" d="' +
        commands.join("") +
        'Z"/>',
    );
  }
  if (!paths.length) return Buffer.alloc(W * H);
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    W +
    '" height="' +
    H +
    '" viewBox="0 0 ' +
    W / 5 +
    " " +
    H / 5 +
    '" fill-rule="evenodd">' +
    paths.join("") +
    "</svg>";
  return sharp(Buffer.from(svg))
    .flatten({ background: "#000" })
    .greyscale()
    .raw()
    .toBuffer();
}
async function readSide(files, name, W, H, offset, rear = false) {
  const [copper, mask, ink] = await Promise.all(
    (rear
      ? ["B_Cu.gbl", "B_Mask.gbs", "B_Silkscreen.gbo"]
      : ["F_Cu.gtl", "F_Mask.gts", "F_Silkscreen.gto"]
    ).map((key) => film(files[name + "-" + key], W, H, offset)),
  );
  // Area sampling keeps fine foil strokes that pass between grid centres.
  return Uint8Array.from(copper, (c, i) =>
    ink[i] >= 85
      ? 3
      : c >= 78
        ? mask[i] >= 65
          ? 2
          : 1
        : mask[i] >= 128
          ? 4
          : 0,
  );
}

for (const spec of catalog) {
  const {
    id,
    size_mm: [w, h],
    elements,
  } = spec;
  const W = Math.round(w * 5),
    H = Math.round(h * 5);
  const N = W * H;
  const color = (material, group = "") => {
    const owner = elements.findIndex((e) => e.id === group) + 1;
    if (group && !owner) throw Error("Unknown layer " + group + " on " + id);
    return material ? (owner << 3) | material : 0;
  };
  if (spec.sample != null) {
    const art = landmarkPlate(
      { sample: spec.sample, fit: "Contain", scale: 100 },
      W,
      H,
    );
    const cells = Uint8Array.from(art, (value, i) => {
      const x = ((i % W) + 0.5) / 5,
        y = (Math.floor(i / W) + 0.5) / 5;
      const group = elements.find((e) => {
        const zone = e.region;
        if (zone.edge)
          return (
            Math.min(x, y, w - x, h - y) < zone.edge ||
            (Math.min(x, w - x) < zone.corner &&
              Math.min(y, h - y) < zone.corner)
          );
        if (zone.circle)
          return (
            Math.hypot(x - zone.circle[0], y - zone.circle[1]) <
              zone.circle[2] &&
            (!zone.tone || zone.tone === value)
          );
        if (zone.tone && zone.tone !== value) return false;
        return (
          x >= zone.x &&
          x < zone.x + zone.w &&
          y >= zone.y &&
          y < zone.y + zone.h
        );
      });
      return color([0, 86, 178, 246].indexOf(value), group?.id);
    });
    plates[id] = { front: pack(cells) };
    continue;
  }
  const folder = join(root, id);
  const source = await json(join(folder, "template.json"));
  const slots = await json(join(folder, "text-slot.json"));
  const report = await json(join(folder, "build-report.json"));
  const { offset } = report;
  checkTemplate(
    spec,
    source,
    slots,
    report,
    await json(join(folder, "drc-report.json")),
  );
  const filename = id + "-gerbers.zip";
  const bytes = await readFile(join(folder, filename));
  const files = unzipSync(bytes);
  const job = JSON.parse(strFromU8(files[id + "-job.gbrjob"]));
  const g = job.GeneralSpecs;
  if (
    g.ProjectId.Name !== id ||
    g.LayerNumber !== 2 ||
    g.BoardThickness !== 1.6 ||
    g.Finish !== "ENIG" ||
    Math.abs(g.Size.X - w - 0.05) > 0.01 ||
    Math.abs(g.Size.Y - h - 0.05) > 0.01 ||
    !job.FilesAttributes.every((f) => files[f.Path]) ||
    job.MaterialStackup.some(
      (x) => x.Type === "SolderMask" && x.Color !== spec.mask,
    )
  )
    throw Error("KiCad job does not match " + id);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (spec.sha256 !== sha256)
    throw Error("Review archive fingerprint for " + id);
  const [outline, ...routs] = perimeter(files[id + "-Edge_Cuts.gm1"], offset);
  if (routs.length !== (spec.holes?.length ?? 0))
    throw Error("Check routed holes for " + id);
  routs.forEach((path, i) => {
    const hole = spec.holes[i];
    if (
      path.some(
        ([x, y]) =>
          Math.abs(Math.hypot(x - hole.x, y - hole.y) - hole.r) > 0.02,
      )
    )
      throw Error("Incorrect hanging hole for " + id);
  });
  const side = async (f, rear = false) => {
    const surface = await readSide(f, id, W, H, offset, rear);
    // A small mask expansion around copper must not become a through-window.
    // Only the named light apertures in the source art can expose bare FR-4.
    for (let i = 0; i < surface.length; i++)
      if (surface[i] === 4) {
        const x = ((i % W) + 0.5) / 5,
          y = (Math.floor(i / W) + 0.5) / 5;
        if (
          rear ||
          !source.led_windows?.some(
            (p) =>
              Math.hypot(x - p.x, y - p.y) <
              (p.diameter_mm ? p.diameter_mm / 2 + 0.12 : 2.55),
          )
        )
          surface[i] = 0;
      }
    return surface;
  };
  const front = await side(files),
    back = await side(files, true);
  // A front opening over rear foil is opaque. Resolve the clear aperture
  // against the original reverse before assigning either side its toggles.
  // Hiding a decorative back must never enlarge a front window.
  for (let i = 0; i < N; i++) if (front[i] === 4 && back[i]) front[i] = 0;
  const part = {};
  const variants = spec.separation?.variants ?? [];
  for (const variant of variants)
    part[variant] = await side(
      unzipSync(await readFile(join(folder, "variants", variant, filename))),
    );
  const win = elements.find((e) => e.bare)?.id;
  const base = part.minimal ?? new Uint8Array(N);
  const layers = new Uint8Array(N);
  const hidden = new Uint8Array(N);
  const original = front;
  for (const e of elements)
    if (e.inlay) {
      // A separately supplied motif may be shared by two boards. Translate
      // its approved film, preserving scale and the new board's perimeter.
      const { source, from, to, size } = e.inlay;
      const donor = catalog.find((t) => t.id === source);
      const W2 = Math.round(donor.size_mm[0] * 5),
        H2 = Math.round(donor.size_mm[1] * 5);
      const donorFiles = unzipSync(
        await readFile(join(root, source, source + "-gerbers.zip")),
      );
      const donorArt = await readSide(donorFiles, source, W2, H2, offset);
      for (let y = 0; y < size[1] * 5; y++)
        for (let x = 0; x < size[0] * 5; x++) {
          const c =
            donorArt[
              (Math.round(from[1] * 5) + y) * W2 + Math.round(from[0] * 5) + x
            ];
          const index =
            (Math.round(to[1] * 5) + y) * W + Math.round(to[0] * 5) + x;
          if (c) layers[index] = color(c, e.id);
        }
    }
  // The variant plates identify overlapping details. Where several decorations
  // share a single film, the source's millimetre regions attribute the remainder.
  for (let i = 0; i < N; i++) {
    const x = ((i % W) + 0.5) / 5,
      y = (Math.floor(i / W) + 0.5) / 5;
    const c = original[i];
    if (!c) continue;
    let owner;
    if (c === 4 && win) owner = win;
    else if (c !== base[i]) {
      // Slight differences in the variants' rasterized lettering must not
      // attach a plaque pixel to a distant decoration.
      if (y < (spec.separation?.stopY ?? Infinity))
        owner = elements.find((e) => part["only-" + e.id]?.[i] === c)?.id;
      if (!owner)
        owner = elements.find((e) => {
          const r = e.region;
          if (!r) return false;
          if (r.centres)
            return r.centres.some(
              ([a, b, rad]) => Math.hypot(a - x, b - y) < rad,
            );
          return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
        })?.id;
      const lettering = spec.text_slots.some(
        (s) =>
          s.side === "front" &&
          s.example &&
          Math.abs(x - s.center_mm[0]) <= s.text_area_width_mm / 2 &&
          Math.abs(y - s.center_mm[1]) < s.font_size_mm * 0.54,
      );
      if (!owner && !lettering && y < (spec.separation?.stopY ?? Infinity))
        owner = spec.separation?.remainder;
    }
    layers[i] = color(c, owner);
    if (owner && base[i] !== c) hidden[i] = base[i];
  }
  const rearGroup = elements.find((e) => e.back)?.id;
  for (let i = 0; i < N; i++) back[i] = color(back[i], rearGroup);
  // Optional indexed PNGs can replace the automatic attribution for any
  // future design. Values 0..4 are the same five CAM materials as the studio.
  for (const [index, e] of elements.entries())
    if (e.file) {
      if (!/^[a-z0-9_-]+\.png$/.test(e.file))
        throw Error("Invalid plate file.");
      const src = await sharp(join(folder, e.file))
        .greyscale()
        .raw()
        .toBuffer();
      if (src.length !== N || src.some((v) => v > 4))
        throw Error("Expected a 5 cells/mm material plate.");
      const target = e.back ? back : layers;
      for (let i = 0; i < N; i++)
        if (src[i]) target[i] = src[i] | ((index + 1) << 3);
    }
  for (const [index, e] of elements.entries())
    if (
      !e.hole &&
      ![layers, back].some((f) => f.some((v) => v >> 3 === index + 1))
    )
      throw Error("Empty element " + id + " / " + e.id);
  plates[id] = {
    front: pack(layers),
    ...(hidden.some(Boolean) ? { under: pack(hidden) } : {}),
    ...(back.some(Boolean) ? { back: pack(back) } : {}),
    ...(spec.outline === "die-cut" ? { outline } : {}),
  };
  verified.set(filename, bytes);
  console.log(
    id,
    "front/back cells",
    layers.filter(Boolean).length,
    back.filter(Boolean).length,
  );
}
// Fail the whole import before writing public files if any card is unapproved.
await mkdir(output, { recursive: true });
for (const [filename, bytes] of verified)
  await writeFile(join(output, filename), bytes);
await writeFile(
  "data/pcb-art-plates.json",
  "{\n" +
    Object.entries(plates)
      .map(([k, v]) => "  " + JSON.stringify(k) + ": " + JSON.stringify(v))
      .join(",\n") +
    "\n}\n",
);
