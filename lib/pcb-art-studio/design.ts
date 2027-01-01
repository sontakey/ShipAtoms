import QRCode from "qrcode";
export const templates = [
  "Business card",
  "Conference badge",
  "Coaster",
  "Wall art",
  "Backlit lamp",
];
export const samples = [
  "Circuit wave",
  "Sunburst",
  "Pixel bot",
  "Mountain skyline",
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
  ring: true,
  stand: true,
  low: 55,
  mid: 130,
  high: 215,
  bands: 4,
  invert: false,
  scale: 100,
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
};
export type Design = typeof initial;
export type Point = [number, number];
export const pitch = 0.2;
export function geometry(d: Design) {
  const [w, h] = [
    [85, 55],
    [75, 95],
    [d.diameter, d.diameter],
    [d.width, d.height],
    [120, 160],
  ][d.template];
  const thickness = d.template === 0 ? d.thin : 1.6;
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
  if (!d.template && d.hole) drill(6, 6);
  if (d.template === 1) {
    drill(w / 2, 6, 1.6, 10.8);
    if (d.sao)
      for (let i = 0; i < 6; i++)
        drill(9 + (i % 2) * 2.54, 13 + Math.floor(i / 2) * 2.54, 0.5, 0, true);
  }
  if (d.template === 3)
    for (const x of [6.5, w - 6.5]) for (const y of [6.5, h - 6.5]) drill(x, y);
  const circle = d.template === 2,
    cut = d.template === 1 && d.chamfer ? 8 : 0;
  const outline: Point[] = [];
  if (circle || !d.template) {
    const r = circle ? w / 2 : 3;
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
      [w, h],
      [0, h],
      ...(cut ? ([[0, cut]] as Point[]) : []),
    );
  if (!circle) outline.push(outline[0]);
  else outline[outline.length - 1] = outline[0];
  function edge(x: number, y: number) {
    if (circle) return w / 2 - Math.hypot(x - w / 2, y - h / 2);
    const a = Math.min(x, w - x),
      b = Math.min(y, h - y);
    if (!d.template && a < 3 && b < 3) return 3 - Math.hypot(a - 3, b - 3);
    return Math.min(a, b, cut ? (a + y - cut) / Math.SQRT2 : Infinity);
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
export function board(d: Design, image?: Uint8Array, text?: Uint8Array) {
  const g = geometry(d),
    { w, h, holes, edge } = g,
    W = w * 5,
    H = h * 5;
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
        e < 0.65 ||
        holes.some(
          (p) =>
            Math.hypot(Math.max(0, Math.abs(x - p.x) - p.slot / 2), y - p.y) <
            (p.pad ? 1 : p.r) + 0.65,
        ) ||
        (d.template === 4 && d.stand && y > h - 10) ||
        header
      ) {
        if (code) collision = true;
        if (text?.[k]) trim = true;
        if (
          header &&
          (Math.hypot(x - 6.4, y - 11) < 0.55 ||
            ((Math.abs(x - 6) < 0.2 || Math.abs(x - 14) < 0.2) &&
              y > 12 &&
              y < 20) ||
            (Math.abs(y - 20.2) < 0.2 && x > 6 && x < 14))
        )
          cells[k] = INK;
        continue;
      }
      const u = (((x - w / 2) / Math.min(w, h)) * 100) / d.scale,
        v = (((y - h / 2) / Math.min(w, h)) * 100) / d.scale;
      const r = Math.hypot(u, v),
        a = Math.atan2(v, u);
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
                : r < 0.44 && Math.cos(a * 32 + r * 12) > 0.1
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
      if (d.invert) n = 255 - n;
      let c =
        n < d.low
          ? MASK
          : d.bands >= 4 && n < d.mid
            ? COVERED
            : d.bands >= 3 && n >= d.high
              ? d.windows
                ? GLASS
                : INK
              : METAL;
      if (
        (d.template === 2 && d.ring && e > 1 && e < 1.6) ||
        (d.shape === "Frame" && e < 1.6 && e > 1) ||
        (d.shape === "Corners" &&
          e < 2 &&
          e > 1 &&
          Math.min(x, w - x) + Math.min(y, h - y) < 12) ||
        (d.shape === "Circle" && Math.abs(r - 0.31) * Math.min(w, h) < 0.35) ||
        (d.shape === "Line" && Math.abs(v - 0.27) < 0.006)
      )
        c = METAL;
      if (text?.[k]) c = INK;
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
      if (c)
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
    ...holes.filter((p) => p.pad).map((p) => 0.9 - p.r),
  );
  const silk = minimumRun(cells, W, true);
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
