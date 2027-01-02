import {
  geometry,
  masks,
  pitch,
  COVERED,
  METAL,
  GLASS,
  INK,
  type LetterBox,
} from "./design";
import { hasText, templateFor } from "./templates";
import { signatureLetters } from "./signature";
import { etchAllowance, processFor, serviceFor, type Fab } from "./fabricators";
import type { JobBoard } from "./gerber";
import { Checks, type CheckId } from "./checks";

export type Films = { copper: Uint8Array; mask: Uint8Array; ink: Uint8Array };
const mm = (n: number) => +n.toFixed(4) + " mm";
const atLeast = (n: number, min: number) => n + 1e-6 >= min;

export function checkProcess(checks: Checks, b: JobBoard, fab: Fab) {
  const p = processFor(fab, b.d.mask, b.d);
  const service = serviceFor(fab, b.d);
  const { w, h, thickness, d } = b;
  const [min, short, long] = p.size;
  checks.test(
    "design",
    !b.errors.length,
    "Artwork fits the template and its reserved areas.",
    b.errors.join(" "),
  );
  checks.test(
    "stock",
    Math.min(w, h) >= min &&
      Math.min(w, h) <= short &&
      Math.max(w, h) <= long &&
      p.thickness.includes(thickness) &&
      thickness === d.thin,
    w + " × " + h + " × " + thickness + " mm, two 1 oz layers.",
    "Use " +
      p.thickness.join(" or ") +
      " mm stock and a board between " +
      mm(min) +
      " per side and " +
      short +
      " × " +
      long +
      " mm.",
  );
  if (
    !Object.hasOwn(masks, d.mask) ||
    !["ENIG Gold", "Lead-free HASL Silver"].includes(d.finish)
  )
    checks.record(
      "finish",
      "failed",
      "Choose a listed mask and surface finish.",
    );
  else if (service === "unavailable")
    checks.record(
      "finish",
      "failed",
      fab +
        " needs " +
        mm(p.trace) +
        " lines. This artwork uses " +
        mm(templateFor(d)!.rules!.min_copper_width_mm) +
        ". Choose a different shop.",
    );
  else if (service === "advanced")
    checks.record(
      "finish",
      "warning",
      "Choose Elecrow Advanced PCB. The fine copper lines require the advanced service.",
    );
  else if (
    fab === "OSH Park" &&
    (d.mask !== "Purple" || d.finish !== "ENIG Gold")
  )
    checks.record(
      "finish",
      "failed",
      "Choose purple mask and ENIG Gold for this OSH Park service.",
    );
  else if (fab === "JLCPCB" && d.mask === "Matte Black")
    checks.record(
      "finish",
      "warning",
      "JLCPCB lists black. Confirm a matte surface before ordering or choose Black.",
    );
  else
    checks.record(
      "finish",
      "passed",
      d.mask + " mask with " + d.finish + " is listed for this service.",
    );
}

// Measure solid runs and internal gaps on both axes. A white area at the
// outside edge of a film is not a gap between two features.
export function measureRuns(bits: Uint8Array, width: number) {
  let line = Infinity,
    gap = Infinity,
    corners = 0;
  const col = new Int32Array(width);
  let row = 0;
  for (let i = 0; i < bits.length; i++) {
    const x = i % width;
    if (bits[i]) {
      if (row < 0) gap = Math.min(gap, -row);
      if (col[x] < 0) gap = Math.min(gap, -col[x]);
      row = Math.max(0, row) + 1;
      col[x] = Math.max(0, col[x]) + 1;
    } else {
      if (row > 0) line = Math.min(line, row);
      if (col[x] > 0) line = Math.min(line, col[x]);
      if (row) row = Math.min(row, 0) - 1;
      if (col[x]) col[x] = Math.min(col[x], 0) - 1;
    }
    if (
      x &&
      i >= width &&
      bits[i] === bits[i - width - 1] &&
      bits[i - 1] !== bits[i] &&
      bits[i - width] !== bits[i]
    )
      corners++;
    if (x === width - 1) {
      if (row > 0) line = Math.min(line, row);
      row = 0;
    }
  }
  for (const n of col) if (n > 0) line = Math.min(line, n);
  return { line: line * pitch, gap: gap * pitch, corners };
}

// Measure the vertical span of plotted ink. Do not infer printed height from
// the font size, since quantization can drop a stroke or a whole glyph.
function printedHeight(film: Uint8Array, width: number, box: LetterBox) {
  const { left, right, top, bottom } = box;
  if (top < 0 || left < 0 || bottom * width > film.length || right > width)
    return 0;
  let first = bottom,
    last = top;
  for (let j = top; j < bottom; j++)
    for (let i = left; i < right; i++)
      if (film[j * width + i]) {
        first = Math.min(first, j);
        last = j + 1;
        break;
      }
  return Math.max(0, last - first) * pitch;
}

export function checkFilms(
  checks: Checks,
  b: JobBoard,
  fab: Fab,
  front: Films,
  back: Films,
) {
  const p = processFor(fab, b.d.mask, b.d);
  const { W, H, d, holes } = b;
  const { edge } = geometry(d);
  const pads = holes.filter((h) => h.pad);
  const rounds = holes.filter((h) => !h.slot);
  const slots = holes.filter((h) => h.slot);
  let copper = Infinity,
    gap = Infinity,
    web = Infinity,
    ink = Infinity,
    corners = 0;
  let edgeGap = Infinity,
    holeGap = Infinity,
    slotGap = Infinity;
  let overlaps = false,
    adjacent = false;
  const half = pitch / 2;
  const reserve = templateFor(d)?.nfc_keepout_mm;
  let inReserve = false;
  for (let k = 0; k < front.mask.length; k++) {
    const clear = front.mask[k] && !front.copper[k];
    if (clear && back.ink[k]) overlaps = true;
    if (!!clear !== !!(back.mask[k] && !back.copper[k]))
      checks.record(
        "B_Mask.gbs",
        "failed",
        "A back opening does not line up with the front window.",
      );
  }
  for (const film of [front, back]) {
    const cu = measureRuns(film.copper, W);
    copper = Math.min(copper, cu.line);
    gap = Math.min(gap, cu.gap);
    corners += cu.corners;
    web = Math.min(web, measureRuns(film.mask, W).gap);
    ink = Math.min(ink, measureRuns(film.ink, W).line);
    for (let k = 0; k < W * H; k++) {
      const silk = film.ink[k],
        metal = film.copper[k],
        opening = film.mask[k];
      if (!(silk || metal || opening)) continue;
      const i = k % W,
        j = Math.floor(k / W);
      const x = (i + 0.5) * pitch,
        y = (j + 0.5) * pitch;
      // Conservative distance from every point of the square to the
      // perimeter, allowing 5 microns for the polygonal router contour.
      edgeGap = Math.min(edgeGap, edge(x, y) - half * Math.SQRT2 - 0.005);
      if (
        film === back &&
        metal &&
        reserve &&
        x + half > reserve.x &&
        x - half < reserve.x + reserve.w &&
        y + half > reserve.y &&
        y - half < reserve.y + reserve.h
      )
        inReserve = true;
      if (silk) {
        if (opening) overlaps = true;
        if (
          (i && film.mask[k - 1]) ||
          (i + 1 < W && film.mask[k + 1]) ||
          film.mask[k - W] ||
          film.mask[k + W]
        )
          adjacent = true;
      }
      for (const hole of holes) {
        // Distance from an axis-aligned flash to a round-ended slot,
        // including the straight section, both end caps and all four corners.
        const dx = Math.max(0, Math.abs(x - hole.x) - hole.slot / 2 - half);
        const dy = Math.max(0, Math.abs(y - hole.y) - half);
        const distance = Math.sqrt(dx * dx + dy * dy);
        const clearance = distance - hole.r;
        if (hole.slot) slotGap = Math.min(slotGap, clearance);
        else holeGap = Math.min(holeGap, clearance);
        if (hole.pad) {
          if (metal) gap = Math.min(gap, distance - 0.9);
          if (opening) web = Math.min(web, distance - 1);
          if (silk && distance < 1.15) adjacent = true;
        }
        if (silk && (clearance < 0 || (hole.pad && distance < 1)))
          overlaps = true;
      }
    }
  }

  if (inReserve)
    checks.record(
      "design",
      "failed",
      "Move back copper outside the reserved area.",
    );
  let toolEdge = Infinity,
    spacing = Infinity,
    ring = Infinity;
  let spacingOk = true;
  for (const [i, h] of holes.entries()) {
    const radius = h.pad ? 1 : h.r;
    // The clearance must hold along the whole tool path, not just its centre.
    const count = Math.max(1, Math.ceil(h.slot / pitch));
    for (let n = 0; n <= count; n++) {
      const toEdge = edge(h.x + h.slot * (n / count - 0.5), h.y);
      toolEdge = Math.min(toolEdge, toEdge - h.r - 0.005);
      if (h.pad) edgeGap = Math.min(edgeGap, toEdge - radius - 0.005);
    }
    if (h.pad) ring = Math.min(ring, 0.9 - h.r);
    for (let n = 0; n < i; n++) {
      const other = holes[n];
      const dist = Math.hypot(
        Math.max(0, Math.abs(h.x - other.x) - (h.slot + other.slot) / 2),
        h.y - other.y,
      );
      const space = dist - h.r - other.r;
      const limit =
        h.slot && other.slot
          ? 0.8
          : h.pad && other.pad
            ? Math.max(0.45, p.drillSpacing)
            : p.drillSpacing;
      spacing = Math.min(spacing, space);
      if (!atLeast(space, limit)) spacingOk = false;
      if (h.pad && other.pad) {
        gap = Math.min(gap, dist - 1.8);
        web = Math.min(web, dist - 2);
      } else if (h.pad || other.pad) {
        const sep = dist - 1 - (h.pad ? other.r : h.r);
        if (h.slot || other.slot) slotGap = Math.min(slotGap, sep);
        else holeGap = Math.min(holeGap, sep);
      }
    }
  }

  function minimum(
    id: CheckId,
    value: number,
    limit: number,
    empty: string,
    fix: string,
    etch = false,
  ) {
    if (value === Infinity) return checks.noFeature(id, empty);
    const remaining = etch ? value * (1 - etchAllowance) : value;
    const measured =
      mm(value) +
      (etch
        ? " nominal, " +
          mm(remaining) +
          " after a " +
          etchAllowance * 100 +
          "% allowance"
        : "");
    checks.test(
      id,
      atLeast(remaining, limit),
      measured + ". Minimum " + mm(limit) + ".",
      measured + " falls below " + mm(limit) + ". " + fix,
    );
  }
  const widen = "Scale up the artwork or simplify fine details.";
  minimum(
    "copper",
    copper,
    p.trace,
    "No copper artwork outside the pads.",
    widen,
    true,
  );
  minimum("gaps", gap, p.gap, "No separated copper runs.", widen, true);
  minimum(
    "ring",
    ring,
    p.ring,
    "No plated holes.",
    "Use a smaller drill or a wider pad.",
    true,
  );
  if (!rounds.length) checks.noFeature("drillSize", "No round holes.");
  else
    checks.test(
      "drillSize",
      rounds.every((h) => atLeast(2 * h.r, h.pad ? p.drill : p.nonPlatedDrill)),
      "Smallest hole " + mm(Math.min(...rounds.map((h) => 2 * h.r))) + ".",
      "Use at least " +
        mm(p.drill) +
        " plated and " +
        mm(p.nonPlatedDrill) +
        " non-plated drills.",
    );
  minimum(
    "slotSize",
    Math.min(...slots.map((h) => 2 * h.r)),
    p.slot,
    "No slots.",
    "Widen the slot.",
  );
  if (holes.length < 2) checks.noFeature("toolSpacing", "Fewer than two cuts.");
  else
    checks.test(
      "toolSpacing",
      spacingOk,
      "Closest cut edges are " + mm(spacing) + " apart.",
      "Cuts are only " +
        mm(spacing) +
        " apart. Move the holes or slots farther apart.",
    );
  minimum(
    "toolEdge",
    toolEdge,
    0.3,
    "No holes or slots.",
    "Move the cut inward or turn off perforations.",
  );
  const margin = "Choose Wide margins in Board or move the artwork inward.";
  minimum("edge", edgeGap, p.edge, "No printed or exposed features.", margin);
  minimum(
    "holes",
    holeGap,
    p.holeGap,
    "No artwork beside round holes.",
    margin,
  );
  minimum(
    "slotClearance",
    slotGap,
    p.slotGap,
    "No artwork beside a slot.",
    margin,
  );
  if (web === Infinity) checks.noFeature("mask", "No strips between openings.");
  else {
    // Elecrow's 0.25 mm recommendation is for IC dams. A narrower
    // decorative strip merits review but is not an IC design violation.
    const status =
      web < 0 || (fab !== "Elecrow" && !atLeast(web, p.maskWeb))
        ? "failed"
        : web <= p.maskWeb + 0.1 + 1e-6
          ? "warning"
          : "passed";
    checks.record(
      "mask",
      status,
      "Narrowest mask strip " +
        mm(web) +
        ". " +
        (status === "passed"
          ? "Above the " + mm(p.maskWeb) + " guide."
          : "Thin slivers can wash away and join bright areas. Widen the gap or confirm it with the shop."),
    );
  }
  minimum(
    "ink",
    ink,
    p.ink,
    "Both silk layers are blank.",
    "Thicken the stroke or increase the type size.",
  );
  let height = Infinity;
  for (const box of b.letters) {
    const side = box.rear ? back : front;
    height = Math.min(
      height,
      printedHeight(box.metal ? side.copper : side.ink, W, box),
    );
  }
  if (
    hasText(d) &&
    (
      d.title +
      d.subtitle +
      d.lines +
      Object.values(d.inscriptions).join("")
    ).trim() &&
    !b.letters.length
  )
    height = 0;
  if (d.mark)
    for (const box of signatureLetters(W, H, d.template))
      height = Math.min(height, printedHeight(back.ink, W, box));
  minimum(
    "lettering",
    height,
    p.letter,
    "No text or back mark.",
    "Increase type size and check each line.",
  );
  if (ink === Infinity) {
    checks.noFeature("overlap", "Both silk layers are blank.");
    checks.noFeature("alignment", "Both silk layers are blank.");
  } else {
    if (
      rounds.length ||
      slots.length ||
      pads.length ||
      front.mask.includes(1) ||
      back.mask.includes(1)
    ) {
      checks.test(
        "overlap",
        !overlaps,
        "Ink clears mask openings, exposed pads and cutouts.",
        "Ink crosses a mask opening, pad or cutout. Move the text or adjust the artwork.",
      );
    } else checks.noFeature("overlap", "No openings, pads or cutouts.");
    if (!(pads.length || front.mask.includes(1) || back.mask.includes(1)))
      checks.noFeature("alignment", "No exposed areas.");
    else
      checks.record(
        "alignment",
        adjacent ? "warning" : "passed",
        adjacent
          ? "Ink touches an opening. The shop may trim that edge. Inspect the registration proof."
          : "Ink has space around the mask openings.",
      );
  }
  if (copper === Infinity) checks.noFeature("contacts", "No copper artwork.");
  else
    checks.record(
      "contacts",
      corners ? "warning" : "passed",
      corners
        ? corners +
            " corner-only contacts can separate during etching. Widen any joins you want to keep."
        : "No copper squares meet only at a corner.",
    );
}

// Fast feedback during editing. File readback and hashing deliberately
// remain separate and cannot be satisfied by an in-memory preview.
export function inspectPreview(b: JobBoard, fab: Fab) {
  const checks = new Checks();
  checkProcess(checks, b, fab);
  function films(cells: Uint8Array, back = false): Films {
    const copper = new Uint8Array(cells.length),
      mask = new Uint8Array(cells.length),
      ink = new Uint8Array(cells.length);
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      if (c === METAL || c === COVERED) copper[i] = 1;
      if (c === METAL || c === GLASS) mask[i] = 1;
      if (back ? b.backInk?.[i] : c === INK) ink[i] = 1;
    }
    return { copper, mask, ink };
  }
  checkFilms(checks, b, fab, films(b.cells), films(b.backCells, true));
  const issues = checks
    .list()
    .filter((c) => c.status === "failed" || c.status === "warning");
  return { fab, issues };
}
export type PlacementReview = ReturnType<typeof inspectPreview>;
