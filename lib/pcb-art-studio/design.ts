import { engraving } from "./engravings";
import { landmarkSamples, landmarkPosters } from "./landmarks";
import {
  artTemplates,
  emptyPersonalization,
  enabled,
  templateFor,
} from "./templates";
import { contour, readPlate } from "./plates";
import { signature } from "./signature";
import QRCode from "qrcode";
export const templates = [
  "Business card",
  "Conference badge",
  "Coaster",
  "Wall art",
  "Backlit lamp",
  "Trading card",
];
export const samples = [
  "Circuit wave",
  "Sunburst",
  "Pixel bot",
  "Mountain skyline",
  "Afterglow",
  "Luna",
  "Helios",
  "Undercurrent",
  "Nocturne",
  ...landmarkSamples,
];
export const masks = {
  Black: "#191e22",
  "Matte Black": "#242629",
  White: "#edece7",
  Green: "#086445",
  Blue: "#124879",
  Red: "#912e32",
  Purple: "#582878",
};
export const initial = {
  ...emptyPersonalization,
  template: 0,
  sample: 0,
  mask: "Black",
  finish: "ENIG Gold",
  thin: 0.8,
  diameter: 95,
  width: 150,
  height: 150,
  hole: false,
  sao: true,
  chamfer: true,
  // Older links used chamfer only on badges. Their landmarks were rectangular.
  clipCorners: false,
  ring: true,
  stand: true,
  low: 55,
  mid: 130,
  high: 215,
  bands: 4,
  invert: false,
  scale: 100,
  cropX: 0,
  cropY: 0,
  contrast: 100,
  engraving: "Solid",
  fit: "Contain",
  title: "",
  subtitle: "",
  lines: "",
  x: 50,
  y: 60,
  size: 4,
  shape: "None",
  qr: "",
  corner: "Bottom right",
  qrSize: 20,
  light: false,
  windows: false,
  bites: false,
  mark: false,
  wideMargin: false,
};
export type Design = typeof initial;
export const slugs = [
  "business-card",
  "conference-badge",
  "coaster",
  "wall-art",
  "backlit-lamp",
  "trading-card",
];
export const presets: Design[] = templates.map((_, template) => ({
  ...initial,
  template,
  sample: template === 5 ? 4 : template + 4,
  thin: template === 0 ? 0.8 : 1.6,
  mask: ["Black", "Purple", "Green", "Blue", "Matte Black", "Red"][template],
  finish: template === 3 ? "Lead-free HASL Silver" : "ENIG Gold",
  windows: template === 4,
  light: template === 4,
}));
export function formatName(d: Design) {
  return templateFor(d)?.outline === "die-cut"
    ? "Ornament"
    : templates[d.template];
}
// Plate IDs travel in the URL. Numeric starter positions are local to the
// current catalogue, so adding a print cannot reinterpret a saved board.
const personalized = artTemplates.map((t): Design => ({
  ...initial,
  templateId: t.id,
  template: t.outline === "rounded" ? 5 : 3,
  sample: t.sample ?? 0,
  thin: 1.6,
  mask: t.mask,
  clipCorners: t.outline === "chamfer",
  windows: t.elements.some((e) => e.bare),
  ...(t.sample != null ? { width: t.size_mm[0], height: t.size_mm[1] } : {}),
}));
export const landmarkPresets = personalized.filter((d) => d.sample >= 9);
export const starterPresets: Design[] = [
  ...presets.slice(0, 5),
  ...personalized,
];
export const starterPosters = [
  ...slugs.slice(0, 5),
  ...artTemplates.map((t) =>
    t.sample != null ? landmarkPosters[t.sample - 9] : t.id,
  ),
];

export type Point = [number, number];
export const pitch = 0.2;
const tabOffset = 4.8,
  notchRadius = 1.2;

// Split the two intersections with the cutter and follow its inner arc.
// This also works on the coaster, where the router enters a curved edge.
function routNotch(path: Point[], cx: number, cy: number) {
  const hits: { index: number; angle: number }[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const [x, y] = path[i],
      dx = path[i + 1][0] - x,
      dy = path[i + 1][1] - y;
    const u = x - cx,
      v = y - cy;
    const a = dx * dx + dy * dy,
      b = u * dx + v * dy;
    const det = b * b - a * (u * u + v * v - notchRadius ** 2);
    if (det <= 0) continue;
    for (const t of [(-b - Math.sqrt(det)) / a, (-b + Math.sqrt(det)) / a]) {
      if (t >= 0 && t < 1)
        hits.push({ index: i, angle: Math.atan2(v + t * dy, u + t * dx) });
    }
  }
  if (hits.length !== 2)
    throw Error("Cannot place the breakaway notch on this contour.");
  const [from, to] = hits;
  const sweep = (from.angle - to.angle + 2 * Math.PI) % (2 * Math.PI);
  const arc = Array.from({ length: 25 }, (_, i): Point => {
    const a = from.angle - (sweep * i) / 24;
    return [cx + notchRadius * Math.cos(a), cy + notchRadius * Math.sin(a)];
  });
  path.splice(from.index + 1, to.index - from.index, ...arc);
}
export function geometry(d: Design) {
  const spec = templateFor(d);
  const [w, h] =
    spec?.size_mm ??
    [
      [85, 55],
      [75, 95],
      [d.diameter, d.diameter],
      [d.width, d.height],
      [120, 160],
      [63, 88],
    ][d.template];
  const thickness = d.thin;
  const holes: {
    x: number;
    y: number;
    r: number;
    slot: number;
    pad: boolean;
  }[] = [];
  function drill(x: number, y: number, r = 1.6, slot = 0, pad = false) {
    holes.push({ x, y, r, slot, pad });
  }
  if (spec?.outline === "die-cut") {
    for (const p of spec.holes ?? []) {
      const toggle = spec.elements.find((e) => e.id === p.id);
      if (!toggle || enabled(d, toggle)) drill(p.x, p.y, p.r);
    }
    return { w, h, holes, thickness, ...contour(spec.id) };
  }
  if (!d.template && d.hole) drill(6, 6);
  if (d.template === 1) {
    drill(w / 2, 6, 1.6, 10.8);
    if (d.sao)
      for (let i = 0; i < 6; i++)
        drill(9 + (i % 2) * 2.54, 13 + Math.floor(i / 2) * 2.54, 0.5, 0, true);
  }
  // Landmark starters are full-bleed art boards, so they skip the wall-art mounting holes.
  if (d.template === 3 && d.sample < 9)
    for (const x of [6.5, w - 6.5]) for (const y of [6.5, h - 6.5]) drill(x, y);
  // Breakaway tabs are represented by two rows of non-plated perforations.
  // Keep the drills inside the router path and reserve the whole tab for CAM.
  if (d.bites)
    for (const y of [0.7, h - 0.7])
      for (let i = -3; i <= 3; i++) drill(w / 2 + i * 0.9, y, 0.25);
  const circle = d.template === 2,
    landmark = d.template === 3 && d.sample >= 9 && d.clipCorners,
    cut = landmark
      ? d.sample === 9
        ? 4
        : 5
      : d.template === 1 && d.chamfer
        ? 8
        : 0;
  const outline: Point[] = [];
  const corner = d.template === 5 ? 2 : !d.template ? 3 : 0;
  if (circle || corner) {
    const r = circle ? w / 2 : corner;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i <= 64; i++) {
        if (circle && j && i === 0) continue;
        const a = ((j + i / 64) * Math.PI) / 2;
        outline.push([
          (j === 0 || j === 3 ? w - r : r) + r * Math.cos(a),
          (j < 2 ? h - r : r) + r * Math.sin(a),
        ]);
      }
  } else
    outline.push(
      [cut, 0],
      [w - cut, 0],
      ...(cut ? ([[w, cut]] as Point[]) : []),
      ...(landmark
        ? ([
            [w, h - cut],
            [w - cut, h],
            [cut, h],
            [0, h - cut],
          ] as Point[])
        : ([
            [w, h],
            [0, h],
          ] as Point[])),
      ...(cut ? ([[0, cut]] as Point[]) : []),
    );
  if (!circle) outline.push(outline[0]);
  else outline[outline.length - 1] = outline[0];
  if (d.bites) {
    for (const y of [0, h])
      for (const side of [-1, 1])
        routNotch(outline, w / 2 + side * tabOffset, y);
  }
  function edge(x: number, y: number) {
    const a = Math.min(x, w - x),
      b = Math.min(y, h - y);
    const distance = circle
      ? w / 2 - Math.hypot(x - w / 2, y - h / 2)
      : corner && a < corner && b < corner
        ? corner - Math.hypot(a - corner, b - corner)
        : Math.min(
            a,
            b,
            cut ? (a + (landmark ? b : y) - cut) / Math.SQRT2 : Infinity,
          );
    return d.bites
      ? Math.min(
          distance,
          Math.hypot(Math.abs(x - w / 2) - tabOffset, b) - notchRadius,
        )
      : distance;
  }
  return { w, h, holes, outline, thickness, edge };
}
// Each populated cell is a solid 0.20 mm square, merged into horizontal runs for CAM.
export const MASK = 0,
  COVERED = 1,
  METAL = 2,
  INK = 3,
  GLASS = 4;
// Measure both axes, including single-cell islands. The CAM writer merges
// identical squares horizontally and never interpolates between rows.
export function minimumRun(cells: Uint8Array, width: number, silk: boolean) {
  let shortest = Infinity;
  const columns = new Uint16Array(width);
  let row = 0;
  for (let k = 0; k < cells.length; k++) {
    const x = k % width;
    const hit = silk
      ? cells[k] === INK
      : cells[k] === COVERED || cells[k] === METAL;
    if (hit) {
      row++;
      columns[x]++;
    }
    if (!hit || x === width - 1) {
      if (row) shortest = Math.min(shortest, row);
      row = 0;
    }
    if (!hit || k + width >= cells.length) {
      if (columns[x]) shortest = Math.min(shortest, columns[x]);
      columns[x] = 0;
    }
  }
  return shortest * pitch;
}
// Reserve 0.6 mm of plain mask around each silk stroke. Clear copper,
// exposed metal, other ink and windows on the fabrication grid itself so
// the lettering stays legible on detailed art, including white boards.
function letteringMargin(bits: Uint8Array, W: number, H: number) {
  const clear = new Uint8Array(W * H);
  for (let i = 0; i < bits.length; i++)
    if (bits[i]) {
      const x = i % W,
        y = Math.floor(i / W);
      for (let dy = -3; dy <= 3; dy++) {
        const row = y + dy;
        if (row < 0 || row >= H) continue;
        const reach = Math.floor(Math.sqrt(9 - dy * dy));
        clear.fill(
          1,
          row * W + Math.max(0, x - reach),
          row * W + Math.min(W, x + reach + 1),
        );
      }
    }
  return clear;
}
// Half-open cell bounds identify the lettering in the exported silk. The
// validator reads the printed rows inside each box from the plotted files.
export type LetterBox = {
  rear?: boolean;
  metal?: boolean;
  left: number;
  right: number;
  top: number;
  bottom: number;
};
export function board(
  d: Design,
  image?: Uint8Array,
  text?: Uint8Array,
  letters: LetterBox[] = [],
  backText?: Uint8Array,
) {
  const g = geometry(d),
    { w, h, holes, edge } = g,
    W = Math.round(w * 5),
    H = Math.round(h * 5);
  const spec = templateFor(d);
  const plate = spec ? readPlate(spec, d, W, H) : undefined;
  if (!plate) image ??= engraving(d, W, H);
  const keepout = d.wideMargin ? 0.9 : 0.65;
  const marginForInk = text ? letteringMargin(text, W, H) : undefined;
  const backMargin = backText ? letteringMargin(backText, W, H) : undefined;
  const rear = plate?.rear;
  const backInk = d.mark
    ? signature(W, H, d.template)
    : rear || backText
      ? new Uint8Array(W * H)
      : undefined;
  // Separate reverse copper and openings from the mirrored ink stencil.
  const backCells = new Uint8Array(W * H);
  const reserve = spec?.nfc_keepout_mm;
  const cells = new Uint8Array(W * H),
    errors: string[] = [],
    warnings: string[] = [];
  const qr = d.qr
    ? QRCode.create(d.qr, { errorCorrectionLevel: "M" }).modules
    : null;
  const module = qr ? Math.floor((d.qrSize * 5) / (qr.size + 8)) : 0;
  const side = qr ? (qr.size + 8) * module : 0;
  const margin = Math.ceil(
    (d.template === 2
      ? w * 0.147
      : d.template === 3
        ? 12
        : d.template === 1
          ? 10
          : 3) * 5,
  );
  const left = d.corner.endsWith("right") ? W - margin - side : margin;
  const top = d.corner.startsWith("Bottom")
    ? H - margin - side - (d.template === 4 && d.stand ? 50 : 0)
    : margin;
  let clearance = Infinity,
    collision = false,
    trim = false;
  const counts = [0, 0, 0, 0, 0];
  for (let j = 0, k = 0; j < H; j++)
    for (let i = 0; i < W; i++, k++) {
      const x = (i + 0.5) / 5,
        y = (j + 0.5) / 5,
        e = edge(x, y);
      const code =
        !!qr && i >= left && j >= top && i < left + side && j < top + side;
      const header =
        d.template === 1 && d.sao && x > 5 && x < 15 && y > 9 && y < 22;
      if (
        e < keepout ||
        holes.some(
          (p) =>
            Math.abs(y - p.y) < p.r + 1.65 &&
            Math.max(0, Math.abs(x - p.x) - p.slot / 2) ** 2 + (y - p.y) ** 2 <
              ((p.pad ? 1 : p.r) + keepout) ** 2,
        ) ||
        (d.template === 4 && d.stand && y > h - 10) ||
        header
      ) {
        if (code) collision = true;
        if (text?.[k] || backText?.[k]) trim = true;
        if (
          header &&
          (Math.hypot(x - 6.4, y - 11) < 0.55 ||
            ((Math.abs(x - 6) < 0.2 || Math.abs(x - 14) < 0.2) &&
              y > 12 &&
              y < 20) ||
            (Math.abs(y - 20.2) < 0.2 && x > 6 && x < 14))
        ) {
          cells[k] = INK;
          counts[INK]++;
        } else if (e >= 0) counts[MASK]++;
        continue;
      }
      let c = plate?.cells[k] ?? MASK;
      if (!plate) {
        const u = (((x - w / 2) / Math.min(w, h)) * 100) / d.scale,
          v = (((y - h / 2) / Math.min(w, h)) * 100) / d.scale;
        const r = !image || d.shape === "Circle" ? Math.hypot(u, v) : 0;
        let n = image?.[k] ?? 0;
        if (!image) {
          if (d.sample === 0) {
            const t =
              (v +
                0.12 * Math.sin(6 * u + 2 * v) +
                0.055 * Math.sin(9 * u - 3 * v)) *
              29;
            n =
              Math.abs(t) < 7 &&
              Math.abs(u) < 0.72 &&
              Math.abs(t - Math.round(t)) < 0.15
                ? Math.round(t) % 4 === 0
                  ? 255
                  : 175
                : Math.abs(t) < 9
                  ? 90
                  : 0;
            if (Math.hypot(u - 0.42, v + 0.26) < 0.092) n = 175;
          } else if (d.sample === 1)
            n =
              r < 0.145
                ? 180
                : r < 0.19
                  ? 85
                  : r < 0.44 && Math.cos(Math.atan2(v, u) * 32 + r * 12) > 0.1
                    ? r > 0.39
                      ? 255
                      : 180
                    : 0;
          else if (d.sample === 2) {
            const row = [
              "001000100",
              "000101000",
              "011111110",
              "110111011",
              "111111111",
              "101111101",
              "101000101",
              "001101100",
            ][Math.floor(v * 11 + 4)];
            n =
              row?.[Math.floor(u * 11 + 4.5)] === "1"
                ? 180
                : Math.abs(v) < 0.38 && Math.abs(u) < 0.42
                  ? 80
                  : 0;
          } else
            n =
              v > 0.14 + 0.09 * Math.cos(13 * u)
                ? 0
                : v > -0.03 + 0.1 * Math.sin(11 * u)
                  ? 90
                  : v > -0.13 + 0.12 * Math.sin(16 * u)
                    ? 170
                    : Math.hypot(u - 0.18, v + 0.31) < 0.11
                      ? 255
                      : 75;
        }
        if (d.contrast !== 100)
          n = Math.max(0, Math.min(255, 128 + ((n - 128) * d.contrast) / 100));
        if (d.invert) n = 255 - n;
        c =
          n < d.low
            ? MASK
            : d.bands >= 4 && n < d.mid
              ? COVERED
              : d.bands >= 3 && n >= d.high
                ? d.windows
                  ? GLASS
                  : INK
                : METAL;
        // Carve 0.4 mm bands in the plate before adding labels and hardware.
        // Highlights stay solid and lettering never inherits this texture.
        if (d.engraving !== "Solid" && (c === METAL || c === COVERED)) {
          const pitchCells = 7;
          const hatch = (i + j) % pitchCells < 2;
          const cross =
            d.engraving === "Crosshatch" &&
            (i - j + H * pitchCells) % pitchCells < 2;
          if (hatch || cross) c = MASK;
        }
        if (
          (d.template === 2 && d.ring && e > 1 && e < 1.6) ||
          (d.shape === "Frame" && e < 1.6 && e > 1) ||
          (d.shape === "Corners" &&
            e < 2 &&
            e > 1 &&
            Math.min(x, w - x) + Math.min(y, h - y) < 12) ||
          (d.shape === "Circle" &&
            Math.abs(r - 0.31) * Math.min(w, h) < 0.35) ||
          (d.shape === "Line" && Math.abs(v - 0.27) < 0.006)
        )
          c = METAL;
      }
      if (text?.[k]) c = text[k] === METAL ? METAL : INK;
      else if (marginForInk?.[k]) c = MASK;
      if (code && qr) {
        if (text?.[k]) trim = true;
        const row = Math.floor((j - top) / module) - 4,
          col = Math.floor((i - left) / module) - 4;
        const dark =
          row >= 0 &&
          col >= 0 &&
          row < qr.size &&
          col < qr.size &&
          qr.get(row, col);
        c = dark ? (d.mask === "White" ? INK : METAL) : MASK;
      }
      let rev = backText?.[k] || (backMargin?.[k] ? MASK : (rear?.[k] ?? MASK));
      if (rev === INK && backInk) backInk[k] = 1;
      if (backInk?.[k]) rev = MASK;
      if (
        reserve &&
        (rev === METAL || rev === COVERED) &&
        x + pitch / 2 > reserve.x &&
        x - pitch / 2 < reserve.x + reserve.w &&
        y + pitch / 2 > reserve.y &&
        y - pitch / 2 < reserve.y + reserve.h
      ) {
        if (backText?.[k]) trim = true;
        rev = MASK;
      }
      if (c === GLASS && (backInk?.[k] || rev || backMargin?.[k])) c = MASK;
      backCells[k] = c === GLASS ? GLASS : rev;
      if (c || backCells[k] || backInk?.[k])
        clearance = Math.min(clearance, e - (Math.SQRT2 * pitch) / 2 - 0.005);
      cells[k] = c;
      counts[c]++;
    }
  for (const p of holes)
    clearance = Math.min(
      clearance,
      edge(p.x - p.slot / 2, p.y) - (p.pad ? 0.9 : p.r),
    );
  const copper = Math.min(
    minimumRun(cells, W, false),
    minimumRun(backCells, W, false),
    ...holes.filter((p) => p.pad).map((p) => 0.9 - p.r),
  );
  const silk = Math.min(minimumRun(cells, W, true), backInk ? pitch : Infinity);
  if (copper < 0.15 || silk < 0.15)
    errors.push("Widen copper and silk features to at least 0.15 mm.");
  const minDrill = Math.min(...holes.map((p) => 2 * p.r));
  if (clearance < 0.3)
    errors.push("Move artwork or holes inward to leave 0.30 mm.");
  else if (clearance < 0.5)
    warnings.push("Allow 0.50 mm at the edge if possible.");
  if (minDrill < 0.3) errors.push("Increase drill diameter to 0.30 mm.");
  if (qr && (module < 2 || collision))
    errors.push(
      "QR overlaps a keepout or has modules below 0.40 mm. Move it, shorten the value or adjust size.",
    );
  if (qr)
    warnings.push(
      "QR modules " +
        (module / 5).toFixed(2) +
        " mm. Light metal on dark mask needs an inverted-code reader. Scan a proof before ordering.",
    );
  if (trim)
    errors.push("Move text away from edges, holes, the QR and the header.");
  if (
    (d.title || d.subtitle || d.lines) &&
    d.size * (d.lines || d.subtitle ? 0.65 : 1) * 0.7 < 0.8
  )
    errors.push("Increase type size for at least 0.80 mm capital height.");
  if (
    d.bands === 4
      ? !(d.low < d.mid && d.mid < d.high)
      : d.bands === 3 && d.low >= d.high
  )
    errors.push("Set thresholds in increasing order.");
  if (!cells.some(Boolean))
    errors.push(
      "No artwork remains. Lower the threshold or choose another sample.",
    );
  return {
    ...g,
    cells,
    backInk,
    backCells,
    letters,
    W,
    H,
    errors,
    warnings,
    copper,
    silk,
    minDrill,
    clearance,
    counts,
    d,
  };
}
export type Board = ReturnType<typeof board>;
