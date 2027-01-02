import { createParser } from "@tracespace/parser";
import { plot } from "@tracespace/plotter";
import { unzipSync, strFromU8 } from "fflate";
import { pitch, COVERED, METAL, GLASS, INK } from "./design";
import { settings, type JobBoard } from "./gerber";
import { Checks } from "./checks";
import { checkFilms, checkProcess, type Films } from "./dfm";
import {
  defaultFab,
  etchAllowance,
  processFor,
  type Batch,
  type Fab,
} from "./fabricators";

const layers = {
  "F_Cu.gtl": [COVERED, METAL],
  "B_Cu.gbl": [COVERED, METAL],
  "F_Mask.gts": [METAL, GLASS],
  "B_Mask.gbs": [METAL, GLASS],
  "F_Silkscreen.gto": [INK],
  "B_Silkscreen.gbo": [1],
} satisfies Record<string, number[]>;
type FilmName = keyof typeof layers;
const films = Object.keys(layers) as FilmName[];
const required = [...films, "Edge_Cuts.gm1", "drill.drl", "README.txt"];
const close = (a: number, b: number) => Math.abs(a - b) < 0.00001;
function fail(reason: string): never {
  throw Error(reason);
}
function parse(file?: Uint8Array | string, drill = false) {
  if (!file) fail("File is missing.");
  const source = typeof file === "string" ? file : strFromU8(file);
  if (!(drill ? /M30\s*$/ : /M02\*\s*$/).test(source))
    fail("File is incomplete.");
  const parser = createParser();
  parser.feed(source);
  const tree = parser.result();
  if (
    tree.children.at(-1)?.type !== "done" ||
    tree.children.some(
      (n) =>
        ["error", "unimplemented"].includes(n.type) ||
        (n.type === "loadPolarity" && n.polarity !== "dark"),
    )
  )
    fail("Unexpected command or polarity.");
  const image = plot(tree);
  if (image.units !== "mm") fail("Expected millimetres.");
  return { tree, image };
}
type Plot = ReturnType<typeof parse>;
type Hole = JobBoard["holes"][number];

// Tracespace combines the outline and separate D02 moves into one path.
// Check every segment, then split off the routed interior contours.
function readOutline({ image }: Plot, b: JobBoard) {
  if (image.size.length !== 4) fail("Could not measure the board outline.");
  const [x, y, X, Y] = image.size;
  const path = image.children[0];
  if (
    Math.abs(X - x - b.w) > 0.1 ||
    Math.abs(Y - y - b.h) > 0.1 ||
    image.children.length !== 1 ||
    path?.type !== "imagePath" ||
    !close(path.width, 0.05)
  )
    fail("The size, tool or contour count changed.");
  const outside = b.outline.length - 1;
  if (outside < 3 || path.segments.length < outside)
    fail("The outside edge is incomplete.");
  for (let i = 0; i < outside; i++) {
    const line = path.segments[i];
    const [x0, y0] = b.outline[i],
      [x1, y1] = b.outline[i + 1];
    if (
      line.type !== "line" ||
      !close(line.start[0], x0) ||
      !close(line.start[1], b.h - y0) ||
      !close(line.end[0], x1) ||
      !close(line.end[1], b.h - y1)
    )
      fail("An outside edge differs from the preview.");
  }
  if (
    path.segments[0].start.some(
      (v, i) => v !== path.segments[outside - 1].end[i],
    )
  )
    fail("The outer contour is open.");
  return path.segments.slice(outside);
}

function checkCutouts(
  segments: ReturnType<typeof readOutline>,
  expected: Hole[],
  h: number,
) {
  // Validate capsule dimensions, continuity, orientation, perimeter and
  // chord error analytically, without calling the Gerber writer's sampler.
  let n = 0;
  for (const cut of expected) {
    const first = segments[n]?.start;
    if (!first || cut.pad) return false;
    let length = 0,
      area = 0;
    const radius = (x: number, y: number) =>
      Math.hypot(
        Math.max(0, Math.abs(x - cut.x) - cut.slot / 2),
        h - y - cut.y,
      );
    let cursor = first;
    do {
      const line = segments[n++];
      if (!line || line.type !== "line") return false;
      const [x0, y0] = line.start,
        [x1, y1] = line.end;
      if (
        !close(cursor[0], x0) ||
        !close(cursor[1], y0) ||
        !close(radius(x0, y0), cut.r) ||
        Math.abs(radius((x0 + x1) / 2, (y0 + y1) / 2) - cut.r) > 0.002
      )
        return false;
      length += Math.hypot(x1 - x0, y1 - y0);
      area += x0 * y1 - y0 * x1;
      cursor = line.end;
    } while (!close(cursor[0], first[0]) || !close(cursor[1], first[1]));
    if (
      Math.abs(length - 2 * (cut.slot + Math.PI * cut.r)) > 0.005 ||
      Math.abs(
        Math.abs(area / 2) - (2 * cut.r * cut.slot + Math.PI * cut.r ** 2),
      ) > 0.01
    )
      return false;
  }
  return n === segments.length;
}

function readDrill({ tree, image }: Plot, b: JobBoard, routed: boolean) {
  // The plotted geometry discards plating. Bind the parsed tool change
  // at *each hit* to its preceding Excellon attribute, even for equal bores.
  const expected = b.holes.filter((p) => !routed || !p.slot);
  const tools = new Map<string, { plated: boolean; diameter: number }>();
  let tool: string | undefined;
  const hits: { plated: boolean; diameter: number; slot: boolean }[] = [];
  for (const [i, node] of tree.children.entries()) {
    if (node.type === "toolDefinition") {
      const note = tree.children[i - 1];
      if (
        node.shape.type !== "circle" ||
        note?.type !== "comment" ||
        tools.has(node.code)
      )
        fail("Missing or duplicate drill tool.");
      const plated =
        note.comment === "#@! TA.AperFunction,Plated,PTH,ComponentDrill";
      if (
        !plated &&
        note.comment !== "#@! TA.AperFunction,NonPlated,NPTH,MechanicalDrill"
      )
        fail("Missing plating instructions.");
      const diameter = node.shape.diameter;
      if (!expected.some((p) => p.pad === plated && close(2 * p.r, diameter)))
        fail("Wrong drill size or plating.");
      tools.set(node.code, { plated, diameter });
    } else if (node.type === "toolChange") tool = node.code;
    else if (node.type === "graphic") {
      const selected = tool && tools.get(tool);
      if (!selected) fail("Unknown drill tool.");
      hits.push({ ...selected, slot: node.graphic === "slot" });
    }
  }
  if (hits.length !== image.children.length)
    fail("Drill commands and plotted hits disagree.");
  const pending = [...expected];
  let roundOK = true,
    slotOK = true;
  for (const [i, mark] of image.children.entries()) {
    const hit = hits[i];
    const index = pending.findIndex(({ x, y, r, slot, pad }) => {
      if (
        pad !== hit.plated ||
        !close(hit.diameter, 2 * r) ||
        !!slot !== hit.slot
      )
        return false;
      if (!slot)
        return (
          mark.type === "imageShape" &&
          mark.shape.type === "circle" &&
          close(mark.shape.cx, x) &&
          close(mark.shape.cy, b.h - y) &&
          close(mark.shape.r, r)
        );
      if (
        mark.type !== "imagePath" ||
        mark.segments.length !== 1 ||
        !close(mark.width, 2 * r)
      )
        return false;
      const { start, end, type } = mark.segments[0];
      return (
        type === "line" &&
        close(start[0], x - slot / 2) &&
        close(end[0], x + slot / 2) &&
        close(start[1], b.h - y) &&
        close(end[1], b.h - y)
      );
    });
    if (index >= 0) pending.splice(index, 1);
    else if (hit.slot) slotOK = false;
    else roundOK = false;
  }
  return {
    roundOK: roundOK && !pending.some((p) => !p.slot),
    slotOK: slotOK && !pending.some((p) => p.slot),
  };
}

// A busy 200 mm image can contain half a million flashes per film.
// Tracespace spreads each feed's nodes into an array. Bound both the call
// stack and the live syntax tree by plotting complete flash blocks. Every
// command is absolute and the aperture selection is the only modal state.
function* flashMarks(file: Uint8Array) {
  const blockSize = 128 * 1024;
  if (!file || file.length <= blockSize) {
    yield* parse(file).image.children;
    return;
  }
  const source = strFromU8(file);
  const first = source.indexOf("\nD10*\n") + 1;
  const last = source.lastIndexOf("M02*");
  if (!first || first >= last || source.slice(last).trim() !== "M02*")
    fail("Incomplete flash file.");
  const header = source.slice(0, first);
  if (!header.startsWith("%FSLAX46Y46*%\n%MOMM*%\n%LPD*%\n"))
    fail("Expected absolute metric coordinates.");
  let tool = "";
  for (let start = first; start < last;) {
    const boundary = source.indexOf("\n", start + blockSize);
    const end = boundary < 0 ? last : Math.min(last, boundary + 1);
    const block = source.slice(start, end);
    const prefix = header + tool;
    let count = 0;
    for (const command of block.trimEnd().split("\n")) {
      if (/^D\d+\*$/.test(command)) tool = command + "\n";
      else if (/^X\d+Y\d+D03\*$/.test(command)) count++;
      else fail("Unexpected command in the flash sequence.");
    }
    const { image } = parse(prefix + block + "M02*\n");
    if (image.children.length !== count) fail("A flash did not plot.");
    yield* image.children;
    start = end;
  }
}

function readFilm(
  file: Uint8Array,
  name: FilmName,
  b: JobBoard,
  fab: Fab,
  checks: Checks,
) {
  const { W, H, h } = b;
  const bitmap = new Uint8Array(W * H);
  const pads = b.holes.filter((p) => p.pad && !name.includes("Silkscreen"));
  const radius = name.includes("Mask") ? 1 : 0.9;
  const rule = processFor(fab, b.d.mask, b.d);
  let flashes = 0;
  for (const mark of flashMarks(file)) {
    if (mark.type !== "imageShape") fail("Unexpected stroke or region.");
    const shape = mark.shape;
    if (shape.type === "circle") {
      const i = pads.findIndex(
        (p) => close(p.x, shape.cx) && close(h - p.y, shape.cy),
      );
      if (i < 0 || !close(shape.r, radius))
        fail("Incorrect pad size or position.");
      pads.splice(i, 1);
    } else if (shape.type === "rectangle") {
      const x = Math.round(shape.x / pitch),
        row = Math.round((h - shape.y - shape.ySize) / pitch);
      const n = Math.round(shape.xSize / pitch);
      const narrow = Math.min(shape.xSize, shape.ySize);
      if (name.includes("_Cu") && narrow * (1 - etchAllowance) < rule.trace)
        checks.record(
          "copper",
          "failed",
          "A copper flash in " +
            name +
            " is too narrow after the etch allowance. Widen the feature.",
        );
      if (name.includes("Silkscreen") && narrow < rule.ink)
        checks.record(
          "ink",
          "failed",
          "A printed stroke in " +
            name +
            " is below " +
            rule.ink +
            " mm. Widen the stroke.",
        );
      if (
        !close(x * pitch, shape.x) ||
        !close(row * pitch, h - shape.y - shape.ySize) ||
        !close(shape.ySize, pitch) ||
        !close(n * pitch, shape.xSize) ||
        x < 0 ||
        n < 1 ||
        x + n > W ||
        row < 0 ||
        row >= H
      )
        fail("A flash is off the fabrication grid or outside the board.");
      const left = row * W + x;
      for (let i = left; i < left + n; i++) {
        if (bitmap[i]) fail("A flash is duplicated.");
        bitmap[i] = 1;
      }
      flashes += n;
    } else fail("Unknown aperture shape.");
  }
  if (pads.length) fail("A plated pad is missing.");
  const source =
    name === "B_Silkscreen.gbo"
      ? b.backInk
      : name.startsWith("B_")
        ? b.backCells
        : b.cells;
  const accept: number[] = layers[name];
  const same = bitmap.every(
    (bit, i) => !!bit === accept.includes(source?.[i] ?? 0),
  );
  checks.test(
    name,
    same,
    name + " matches the preview, including " + flashes + " art cells.",
    name +
      " differs from the preview. Review the layer before exporting again.",
  );
  return bitmap;
}

const errorText = (file: string, error: unknown) =>
  file +
  " · " +
  (error instanceof Error ? error.message : "Could not read this file.");

// Only compare files unpacked from the completed ZIP. Continue on independent
// layers after a failed comparison and leave their dependants explicitly skipped.
export function inspectArchive(
  bytes: Uint8Array,
  b: JobBoard,
  fab: Fab = defaultFab,
  batch?: Batch,
) {
  const checks = new Checks();
  checkProcess(checks, b, fab);
  const routed = processFor(fab, b.d.mask, b.d).slotFile === "outline";
  let files: Record<string, Uint8Array>;
  try {
    const names = new Set<string>();
    files = unzipSync(bytes, {
      filter: ({ name }) => {
        if (names.has(name)) fail("Duplicate fabrication filename.");
        names.add(name);
        return true;
      },
    });
  } catch {
    checks.record(
      "package",
      "failed",
      "Could not unpack the ZIP. Export again.",
    );
    return checks;
  }
  const extras = Object.keys(files).filter((key) => !required.includes(key));
  const missing = required.filter((key) => !files[key]);
  checks.test(
    "package",
    !missing.length &&
      !extras.length &&
      !!files["README.txt"] &&
      strFromU8(files["README.txt"]).startsWith(settings(b, fab, batch) + "\n"),
    "All nine files and the selected order settings are present.",
    missing.length
      ? "Missing " + missing.join(", ")
      : extras.length
        ? "Unexpected files in ZIP · " + extras.join(", ")
        : "Missing or incorrect fabrication settings.",
  );
  const slots = b.holes.filter((p) => p.slot);
  let paths: ReturnType<typeof readOutline> | undefined;
  try {
    paths = readOutline(parse(files["Edge_Cuts.gm1"]), b);
    checks.record(
      "outline",
      "passed",
      "All " +
        (b.outline.length - 1) +
        " edges close at " +
        b.w +
        " × " +
        b.h +
        " mm.",
    );
  } catch (e) {
    checks.record("outline", "failed", errorText("Edge_Cuts.gm1", e));
  }
  let drills: ReturnType<typeof readDrill> | undefined;
  try {
    drills = readDrill(parse(files["drill.drl"], true), b, routed);
    const n = b.holes.length - slots.length;
    checks.test(
      "drills",
      drills.roundOK,
      n
        ? n + " round holes match in size, position and plating."
        : "The file has no round holes, as designed.",
      "drill.drl has a missing, shifted or incorrectly plated hole.",
    );
  } catch (e) {
    checks.record("drills", "failed", errorText("drill.drl", e));
  }
  const slotOK =
    paths &&
    drills &&
    drills.slotOK &&
    checkCutouts(paths, routed ? slots : [], b.h);
  if (paths && drills) {
    if (!slots.length && slotOK)
      checks.noFeature("slots", "No slots in the design or files.");
    else
      checks.test(
        "slots",
        !!slotOK,
        "Slot count, width and position match in " +
          (routed ? "Edge_Cuts.gm1." : "drill.drl (G85)."),
        "Check the slot dimensions and position in Edge_Cuts.gm1 and drill.drl. Use only one slot callout.",
      );
  }
  const plates: Partial<Record<FilmName, Uint8Array>> = {};
  for (const name of films) {
    try {
      plates[name] = readFilm(files[name], name, b, fab, checks);
    } catch (e) {
      checks.record(name, "failed", errorText(name, e));
    }
  }
  if (slotOK && drills?.roundOK && films.every((n) => plates[n])) {
    const front: Films = {
      copper: plates["F_Cu.gtl"]!,
      mask: plates["F_Mask.gts"]!,
      ink: plates["F_Silkscreen.gto"]!,
    };
    const back: Films = {
      copper: plates["B_Cu.gbl"]!,
      mask: plates["B_Mask.gbs"]!,
      ink: plates["B_Silkscreen.gbo"]!,
    };
    checkFilms(checks, b, fab, front, back);
  }
  return checks;
}

export function validateArchive(
  bytes: Uint8Array,
  b: JobBoard,
  fab: Fab = defaultFab,
) {
  const checks = inspectArchive(bytes, b, fab);
  if (!checks.readyToHash)
    throw Error(
      checks
        .list()
        .filter((c) => c.status === "failed")
        .map((c) => c.detail)
        .join(" ") || "Verification incomplete.",
    );
}
