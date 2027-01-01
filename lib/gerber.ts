import { zipSync, strToU8 } from "fflate";

export type SolderMaskColor = "black" | "green" | "blue" | "red" | "white" | "purple";
export type SurfaceFinish = "enig" | "hasl";
export type BoardShape = "standard" | "rounded" | "synth" | "controller" | "hex";
export type ToneLayer = "silkscreen" | "gold" | "copper_mask" | "mask_only" | "fr4_backlit";

export interface DrillHole {
  x: number;
  y: number;
  diameter: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface RectRun {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PcbArtGridInput {
  mode: "image";
  title: string;
  widthMm: number;
  heightMm: number;
  cols: number;
  rows: number;
  /** Row-major (top-to-bottom in image space, y=0 at top) array of length cols*rows */
  cells: ToneLayer[];
  shape: BoardShape;
  maskColor: SolderMaskColor;
  finish: SurfaceFinish;
  mountingHoles: boolean;
  bottomCopperPour: boolean;
}

export interface BusinessCardInput {
  mode: "card";
  name: string;
  title: string;
  links: string;
  qrUrl: string;
  widthMm: number;
  heightMm: number;
  shape: BoardShape;
  maskColor: SolderMaskColor;
  finish: SurfaceFinish;
  lanyardHole: boolean;
}

export type PcbArtBuildInput = PcbArtGridInput | BusinessCardInput;

export interface GeneratedFiles {
  "pcb-art-F_Cu.gtl": string;
  "pcb-art-B_Cu.gbl": string;
  "pcb-art-F_Mask.gts": string;
  "pcb-art-B_Mask.gbs": string;
  "pcb-art-F_Silkscreen.gto": string;
  "pcb-art-Edge_Cuts.gm1": string;
  "pcb-art.drl": string;
  "pcb-art-preview.svg": string;
  "README.txt": string;
}

export interface GerberValidation {
  valid: boolean;
  errors: string[];
  formatSpec: boolean;
  unitsMm: boolean;
  apertureCount: number;
  drawCount: number;
  flashCount: number;
  hasEnd: boolean;
  bounds: { minX: number; maxX: number; minY: number; maxY: number } | null;
}

export interface ExcellonValidation {
  valid: boolean;
  errors: string[];
  metric: boolean;
  toolCount: number;
  holeCount: number;
  hasEnd: boolean;
}

export const MASK_PALETTE: Record<
  SolderMaskColor,
  { mask: string; copperUnderMask: string; silkscreen: string; label: string }
> = {
  black: { mask: "#181a1d", copperUnderMask: "#2c3138", silkscreen: "#f4f5f0", label: "Matte Black" },
  green: { mask: "#175933", copperUnderMask: "#257a49", silkscreen: "#f5f7f2", label: "Classic Green" },
  blue: { mask: "#143d6b", copperUnderMask: "#1f5a9a", silkscreen: "#f5f7fa", label: "Royal Blue" },
  red: { mask: "#7d191e", copperUnderMask: "#a8242b", silkscreen: "#fbf6f0", label: "Crimson Red" },
  white: { mask: "#eef0ec", copperUnderMask: "#d6dad2", silkscreen: "#1c1f22", label: "Matte White" },
  purple: { mask: "#3d1e63", copperUnderMask: "#5a2f8f", silkscreen: "#f7f4fb", label: "Royal Purple" },
};

export const FINISH_PALETTE: Record<SurfaceFinish, { metal: string; highlight: string; label: string }> = {
  enig: { metal: "#d4af37", highlight: "#f2d675", label: "ENIG Gold (1u\")" },
  hasl: { metal: "#bcc4cc", highlight: "#e2e7ec", label: "Lead-Free HASL Silver" },
};

function fmtCoord(mm: number): string {
  return String(Math.round(mm * 1_000_000));
}

function fmtDim(mm: number): string {
  return Math.max(0.05, mm).toFixed(4);
}

/** Generate closed board outline polygon in mm (origin bottom-left, y up). */
export function buildOutlinePoints(shape: BoardShape, w: number, h: number): Point2D[] {
  const pts: Point2D[] = [];
  const arc = (cx: number, cy: number, r: number, a0: number, a1: number, steps = 8) => {
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
  };

  if (shape === "standard") {
    return [
      { x: 0, y: 0 },
      { x: w, y: 0 },
      { x: w, y: h },
      { x: 0, y: h },
      { x: 0, y: 0 },
    ];
  }

  if (shape === "rounded") {
    const r = Math.min(4, w * 0.08, h * 0.12);
    arc(r, r, r, Math.PI, Math.PI * 1.5, 6);
    arc(w - r, r, r, Math.PI * 1.5, Math.PI * 2, 6);
    arc(w - r, h - r, r, 0, Math.PI * 0.5, 6);
    arc(r, h - r, r, Math.PI * 0.5, Math.PI, 6);
    pts.push(pts[0]);
    return pts;
  }

  if (shape === "hex") {
    const cx = w / 2;
    const cy = h / 2;
    const rx = w * 0.49;
    const ry = h * 0.49;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
    }
    pts.push(pts[0]);
    return pts;
  }

  if (shape === "synth") {
    // Original pocket synthesizer outline: chamfered top console with stepped side cheeks
    const ch = Math.min(5, h * 0.12);
    const step = Math.min(4, w * 0.05);
    return [
      { x: step, y: 0 },
      { x: w - step, y: 0 },
      { x: w, y: step },
      { x: w, y: h - ch * 2 },
      { x: w - step, y: h - ch },
      { x: w - step * 1.5, y: h },
      { x: step * 1.5, y: h },
      { x: step, y: h - ch },
      { x: 0, y: h - ch * 2 },
      { x: 0, y: step },
      { x: step, y: 0 },
    ];
  }

  // "controller": Original compact handheld / audio controller silhouette with ergonomic grips
  const r = Math.min(11, h * 0.24);
  const notch = Math.min(5, h * 0.11);
  arc(r, r, r, Math.PI, Math.PI * 1.45, 7);
  pts.push({ x: w * 0.3, y: notch });
  pts.push({ x: w * 0.7, y: notch });
  arc(w - r, r, r, Math.PI * 1.55, Math.PI * 2, 7);
  arc(w - r, h - r, r, 0, Math.PI * 0.5, 7);
  arc(r, h - r, r, Math.PI * 0.5, Math.PI, 7);
  pts.push(pts[0]);
  return pts;
}

class GerberBuilder {
  private lines: string[] = [];
  private apertures = new Map<string, number>();
  private nextD = 10;
  private currentD = -1;

  constructor(comment: string, layerFunction?: string) {
    this.lines.push("G04 " + comment + "*");
    if (layerFunction) {
      this.lines.push("%TF.FileFunction," + layerFunction + "*%");
    }
    this.lines.push("%FSLAX46Y46*%");
    this.lines.push("%MOMM*%");
    this.lines.push("%LPD*%");
  }

  private getAperture(spec: string): number {
    let d = this.apertures.get(spec);
    if (!d) {
      d = this.nextD++;
      this.apertures.set(spec, d);
    }
    return d;
  }

  private selectAperture(d: number) {
    if (this.currentD !== d) {
      this.lines.push("D" + d + "*");
      this.currentD = d;
    }
  }

  flashRect(cx: number, cy: number, w: number, h: number) {
    const spec = "R," + fmtDim(w) + "X" + fmtDim(h);
    const d = this.getAperture(spec);
    this.selectAperture(d);
    this.lines.push("X" + fmtCoord(cx) + "Y" + fmtCoord(cy) + "D03*");
  }

  flashCircle(cx: number, cy: number, diameter: number) {
    const spec = "C," + fmtDim(diameter);
    const d = this.getAperture(spec);
    this.selectAperture(d);
    this.lines.push("X" + fmtCoord(cx) + "Y" + fmtCoord(cy) + "D03*");
  }

  drawPolyline(points: Point2D[], widthMm: number) {
    if (points.length < 2) return;
    const spec = "C," + fmtDim(widthMm);
    const d = this.getAperture(spec);
    this.selectAperture(d);
    this.lines.push("X" + fmtCoord(points[0].x) + "Y" + fmtCoord(points[0].y) + "D02*");
    for (let i = 1; i < points.length; i++) {
      this.lines.push("X" + fmtCoord(points[i].x) + "Y" + fmtCoord(points[i].y) + "D01*");
    }
  }

  build(): string {
    const headerEnd = this.lines.findIndex((l) => l === "%LPD*%") + 1;
    const apLines: string[] = [];
    for (const [spec, d] of this.apertures.entries()) {
      apLines.push("%ADD" + d + spec + "*%");
    }
    const out = [
      ...this.lines.slice(0, headerEnd),
      ...apLines,
      ...this.lines.slice(headerEnd),
      "M02*",
    ];
    return out.join("\n") + "\n";
  }
}

export function buildExcellon(holes: DrillHole[]): string {
  const lines = ["M48", "; ShipAtoms PCB Art Drill File", "METRIC,TZ"];
  const tools = new Map<string, number>();
  let nextT = 1;
  for (const h of holes) {
    const key = h.diameter.toFixed(3);
    if (!tools.has(key)) tools.set(key, nextT++);
  }
  for (const [diam, t] of tools.entries()) {
    lines.push("T" + t + "C" + diam);
  }
  lines.push("%", "G90", "G05");
  for (const [diam, t] of tools.entries()) {
    lines.push("T" + t);
    for (const h of holes) {
      if (h.diameter.toFixed(3) === diam) {
        lines.push("X" + h.x.toFixed(3) + "Y" + h.y.toFixed(3));
      }
    }
  }
  lines.push("T0", "M30");
  return lines.join("\n") + "\n";
}

/** Quantize run-length horizontal rectangles from a 2D boolean predicate (origin bottom-left). */
function extractRuns(
  cols: number,
  rows: number,
  wMm: number,
  hMm: number,
  predicate: (col: number, row: number) => boolean,
): RectRun[] {
  const cellW = wMm / cols;
  const cellH = hMm / rows;
  const runs: RectRun[] = [];
  for (let r = 0; r < rows; r++) {
    let start = -1;
    for (let c = 0; c <= cols; c++) {
      const on = c < cols && predicate(c, r);
      if (on && start === -1) {
        start = c;
      } else if (!on && start !== -1) {
        const runW = (c - start) * cellW;
        const cx = (start + (c - start) / 2) * cellW;
        // Flip y so image row 0 is at top of board (y = hMm)
        const cy = hMm - (r + 0.5) * cellH;
        runs.push({ x: cx, y: cy, w: runW, h: cellH + 0.01 });
        start = -1;
      }
    }
  }
  return runs;
}

// Minimal crisp 5x7 stroke font for PCB silkscreen & copper lettering
const FONT_5X7: Record<string, number[][][]> = {
  A: [[[0,0],[2,7],[4,0]],[[0.8,2.5],[3.2,2.5]]],
  B: [[[0,0],[0,7],[3,7],[4,6],[4,4.5],[3,3.5],[0,3.5]],[[3,3.5],[4,2.5],[4,1],[3,0],[0,0]]],
  C: [[[4,6],[3,7],[1,7],[0,6],[0,1],[1,0],[3,0],[4,1]]],
  D: [[[0,0],[0,7],[2.5,7],[4,5.5],[4,1.5],[2.5,0],[0,0]]],
  E: [[[4,7],[0,7],[0,0],[4,0]],[[0,3.5],[3,3.5]]],
  F: [[[4,7],[0,7],[0,0]],[[0,3.5],[3,3.5]]],
  G: [[[4,6],[3,7],[1,7],[0,6],[0,1],[1,0],[3,0],[4,1],[4,3],[2.2,3]]],
  H: [[[0,0],[0,7]],[[4,0],[4,7]],[[0,3.5],[4,3.5]]],
  I: [[[1,7],[3,7]],[[2,7],[2,0]],[[1,0],[3,0]]],
  J: [[[1,7],[4,7]],[[3,7],[3,1],[2,0],[1,0],[0,1]]],
  K: [[[0,0],[0,7]],[[4,7],[0,3.5],[4,0]]],
  L: [[[0,7],[0,0],[4,0]]],
  M: [[[0,0],[0,7],[2,3.5],[4,7],[4,0]]],
  N: [[[0,0],[0,7],[4,0],[4,7]]],
  O: [[[1,0],[3,0],[4,1],[4,6],[3,7],[1,7],[0,6],[0,1],[1,0]]],
  P: [[[0,0],[0,7],[3,7],[4,6],[4,4.5],[3,3.5],[0,3.5]]],
  Q: [[[1,0],[3,0],[4,1],[4,6],[3,7],[1,7],[0,6],[0,1],[1,0]],[[2.5,2],[4.2,0]]],
  R: [[[0,0],[0,7],[3,7],[4,6],[4,4.5],[3,3.5],[0,3.5]],[[2.2,3.5],[4,0]]],
  S: [[[4,6],[3,7],[1,7],[0,6],[0,4.5],[1,3.5],[3,3.5],[4,2.5],[4,1],[3,0],[1,0],[0,1]]],
  T: [[[0,7],[4,7]],[[2,7],[2,0]]],
  U: [[[0,7],[0,1],[1,0],[3,0],[4,1],[4,7]]],
  V: [[[0,7],[2,0],[4,7]]],
  W: [[[0,7],[1,0],[2,4],[3,0],[4,7]]],
  X: [[[0,7],[4,0]],[[4,7],[0,0]]],
  Y: [[[0,7],[2,3.5],[4,7]],[[2,3.5],[2,0]]],
  Z: [[[0,7],[4,7],[0,0],[4,0]]],
  "0": [[[1,0],[3,0],[4,1],[4,6],[3,7],[1,7],[0,6],[0,1],[1,0]],[[0.8,1.2],[3.2,5.8]]],
  "1": [[[1,5.5],[2,7],[2,0]],[[1,0],[3,0]]],
  "2": [[[0,6],[1,7],[3,7],[4,6],[4,4.5],[0,0],[4,0]]],
  "3": [[[0,6],[1,7],[3,7],[4,6],[4,4.5],[3,3.5],[1.5,3.5]],[[3,3.5],[4,2.5],[4,1],[3,0],[1,0],[0,1]]],
  "4": [[[3.2,0],[3.2,7],[0,2.2],[4,2.2]]],
  "5": [[[4,7],[0,7],[0,4],[3,4],[4,3],[4,1],[3,0],[1,0],[0,1]]],
  "6": [[[3.5,6.5],[2.5,7],[1,7],[0,5.5],[0,1],[1,0],[3,0],[4,1],[4,3],[3,4],[0,4]]],
  "7": [[[0,7],[4,7],[1.5,0]]],
  "8": [[[1,3.5],[3,3.5],[4,4.5],[4,6],[3,7],[1,7],[0,6],[0,4.5],[1,3.5]],[[1,3.5],[0,2.5],[0,1],[1,0],[3,0],[4,1],[4,2.5],[3,3.5]]],
  "9": [[[4,3],[1,3],[0,4],[0,6],[1,7],[3,7],[4,6],[4,1.5],[3,0],[1,0]]],
  ".": [[[1.8,0],[2.2,0],[2.2,0.5],[1.8,0.5],[1.8,0]]],
  "-": [[[0.5,3.5],[3.5,3.5]]],
  "/": [[[0.5,0],[3.5,7]]],
  ":": [[[1.8,5],[2.2,5]],[[1.8,1.5],[2.2,1.5]]],
  "@": [[[3.5,1],[2.5,0],[1,0],[0,1],[0,6],[1,7],[3,7],[4,6],[4,2.5],[3,2],[2,2],[1.5,3],[1.5,4.5],[2.5,5],[3.5,4.5],[3.5,2.5]]],
  "_": [[[0,0],[4,0]]],
  "|": [[[2,0],[2,7]]],
  "+": [[[0.5,3.5],[3.5,3.5]],[[2,2],[2,5]]],
};

function drawStrokeText(
  gb: GerberBuilder,
  text: string,
  startX: number,
  baseY: number,
  charH: number,
  strokeW: number,
) {
  const scale = charH / 7;
  const advance = 5.4 * scale;
  let cx = startX;
  for (const ch of text.toUpperCase()) {
    const glyph = FONT_5X7[ch];
    if (glyph) {
      for (const stroke of glyph) {
        const pts = stroke.map(([gx, gy]) => ({
          x: cx + gx * scale,
          y: baseY + gy * scale,
        }));
        gb.drawPolyline(pts, strokeW);
      }
    }
    cx += advance;
  }
}

// Pure-TS QR Code Matrix Encoder (Byte mode, ECC Level L, Versions 1..5, up to 106 bytes)
const QR_VER_SPEC = [
  { ver: 1, size: 21, dataBytes: 19, ecBytes: 7, align: [] as number[] },
  { ver: 2, size: 25, dataBytes: 34, ecBytes: 10, align: [6, 18] },
  { ver: 3, size: 29, dataBytes: 55, ecBytes: 15, align: [6, 22] },
  { ver: 4, size: 33, dataBytes: 80, ecBytes: 20, align: [6, 26] },
  { ver: 5, size: 37, dataBytes: 108, ecBytes: 26, align: [6, 30] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsRemainder(data: Uint8Array, ecLen: number): Uint8Array {
  let gen = new Uint8Array([1]);
  for (let i = 0; i < ecLen; i++) {
    const next = new Uint8Array(gen.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], factor);
    }
    gen = next;
  }
  const rem = new Uint8Array(ecLen);
  for (const b of data) {
    const coef = b ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    if (coef !== 0) {
      for (let j = 0; j < ecLen; j++) {
        rem[j] ^= gfMul(gen[j + 1], coef);
      }
    }
  }
  return rem;
}

export function encodeQrMatrix(input: string): boolean[][] {
  const bytes = new TextEncoder().encode((input || "https://shipatoms.com").slice(0, 100));
  const spec = QR_VER_SPEC.find((s) => bytes.length + 2 <= s.dataBytes) || QR_VER_SPEC[QR_VER_SPEC.length - 1];
  const payload = bytes.slice(0, spec.dataBytes - 2);
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4); // Byte mode
  pushBits(payload.length, 8);
  for (const b of payload) pushBits(b, 8);
  const maxBits = spec.dataBytes * 8;
  pushBits(0, Math.min(4, maxBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const data = new Uint8Array(spec.dataBytes);
  for (let i = 0; i < bits.length / 8; i++) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i * 8 + j];
    data[i] = byte;
  }
  for (let i = bits.length / 8, pad = 0; i < spec.dataBytes; i++, pad++) {
    data[i] = pad % 2 === 0 ? 0xec : 0x11;
  }
  const ec = rsRemainder(data, spec.ecBytes);
  const allBits: number[] = [];
  for (const b of data) for (let i = 7; i >= 0; i--) allBits.push((b >> i) & 1);
  for (const b of ec) for (let i = 7; i >= 0; i--) allBits.push((b >> i) & 1);

  const n = spec.size;
  const grid: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  const reserved: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));

  const setMod = (r: number, c: number, dark: boolean, isFunc = true) => {
    if (r >= 0 && r < n && c >= 0 && c < n) {
      grid[r][c] = dark;
      if (isFunc) reserved[r][c] = true;
    }
  };

  const drawFinder = (r0: number, c0: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark =
          inOuter &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setMod(r0 + dr, c0 + dc, dark);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, n - 7);
  drawFinder(n - 7, 0);

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    setMod(6, i, i % 2 === 0);
    setMod(i, 6, i % 2 === 0);
  }
  // Dark module
  setMod(n - 8, 8, true);

  // Alignment patterns
  for (const r of spec.align) {
    for (const c of spec.align) {
      if (reserved[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setMod(r + dr, c + dc, dark);
        }
      }
    }
  }

  // Reserve format info areas
  for (let i = 0; i <= 8; i++) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][n - 1 - i] = true;
    reserved[n - 1 - i][8] = true;
  }

  // Place data bits with mask 0 ((r + c) % 2 === 0)
  let bitIdx = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((n - 1 - right) >> 1) % 2 === 0;
    for (let step = 0; step < n; step++) {
      const r = upward ? n - 1 - step : step;
      for (const c of [right, right - 1]) {
        if (!reserved[r][c]) {
          const bit = bitIdx < allBits.length ? allBits[bitIdx++] === 1 : false;
          grid[r][c] = (r + c) % 2 === 0 ? !bit : bit;
        }
      }
    }
  }

  // Format bits for ECC Level L (01) + Mask 0 (000) -> 15-bit BCH + XOR 0x5412 = 0x77C4
  const fmt = 0x77c4;
  for (let i = 0; i <= 5; i++) setMod(8, i, ((fmt >> (14 - i)) & 1) === 1);
  setMod(8, 7, ((fmt >> 8) & 1) === 1);
  setMod(8, 8, ((fmt >> 7) & 1) === 1);
  setMod(7, 8, ((fmt >> 6) & 1) === 1);
  for (let i = 9; i < 15; i++) setMod(14 - i, 8, ((fmt >> (14 - i)) & 1) === 1);
  for (let i = 0; i < 8; i++) setMod(8, n - 1 - i, ((fmt >> i) & 1) === 1);
  for (let i = 8; i < 15; i++) setMod(n - 15 + i, 8, ((fmt >> i) & 1) === 1);

  return grid;
}

export function generatePcbArtFiles(input: PcbArtBuildInput): GeneratedFiles {
  const w = input.widthMm;
  const h = input.heightMm;
  const outline = buildOutlinePoints(input.shape, w, h);

  const fCu = new GerberBuilder("ShipAtoms Top Copper (F.Cu)", "Copper,L1,Top");
  const bCu = new GerberBuilder("ShipAtoms Bottom Copper (B.Cu)", "Copper,L2,Bot");
  const fMask = new GerberBuilder("ShipAtoms Top Soldermask Openings (F.Mask)", "Soldermask,Top");
  const bMask = new GerberBuilder("ShipAtoms Bottom Soldermask Openings (B.Mask)", "Soldermask,Bot");
  const fSilk = new GerberBuilder("ShipAtoms Top Silkscreen (F.Silkscreen)", "Legend,Top");
  const edge = new GerberBuilder("ShipAtoms Board Outline (Edge.Cuts)", "Profile,NP");

  edge.drawPolyline(outline, 0.15);

  const holes: DrillHole[] = [];
  const svgParts: string[] = [];
  const pal = MASK_PALETTE[input.maskColor];
  const fin = FINISH_PALETTE[input.finish];

  const svgPoly = outline.map((p) => p.x.toFixed(2) + "," + (h - p.y).toFixed(2)).join(" ");
  svgParts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${Math.round(w * 4)}" height="${Math.round(h * 4)}">`,
    `<defs><clipPath id="board"><polygon points="${svgPoly}"/></clipPath></defs>`,
    `<polygon points="${svgPoly}" fill="${pal.mask}" stroke="#444" stroke-width="0.25"/>`,
    `<g clip-path="url(#board)">`,
  );

  if (input.mode === "image") {
    if (input.mountingHoles) {
      const inset = Math.min(5, w * 0.08, h * 0.08);
      const pts: [number, number][] =
        input.shape === "hex"
          ? [[w / 2, h - inset]]
          : [
              [inset, inset],
              [w - inset, inset],
              [w - inset, h - inset],
              [inset, h - inset],
            ];
      for (const [hx, hy] of pts) {
        holes.push({ x: hx, y: hy, diameter: 3.2 });
        fCu.flashCircle(hx, hy, 5.0);
        fMask.flashCircle(hx, hy, 5.2);
        bCu.flashCircle(hx, hy, 5.0);
        bMask.flashCircle(hx, hy, 5.2);
      }
    }

    const copperRuns = extractRuns(input.cols, input.rows, w, h, (c, r) => {
      const t = input.cells[r * input.cols + c];
      return t === "gold" || t === "copper_mask";
    });
    const goldMaskRuns = extractRuns(input.cols, input.rows, w, h, (c, r) => {
      const t = input.cells[r * input.cols + c];
      return t === "gold" || t === "fr4_backlit";
    });
    const backlitRuns = extractRuns(input.cols, input.rows, w, h, (c, r) => {
      return input.cells[r * input.cols + c] === "fr4_backlit";
    });
    const silkRuns = extractRuns(input.cols, input.rows, w, h, (c, r) => {
      return input.cells[r * input.cols + c] === "silkscreen";
    });

    for (const r of copperRuns) fCu.flashRect(r.x, r.y, r.w, r.h);
    for (const r of goldMaskRuns) fMask.flashRect(r.x, r.y, r.w, r.h);
    for (const r of backlitRuns) bMask.flashRect(r.x, r.y, r.w, r.h);
    for (const r of silkRuns) fSilk.flashRect(r.x, r.y, r.w, r.h);

    if (input.bottomCopperPour) {
      // Bottom copper pour everywhere except backlit FR-4 windows
      const backRuns = extractRuns(input.cols, input.rows, w, h, (c, r) => {
        return input.cells[r * input.cols + c] !== "fr4_backlit";
      });
      for (const r of backRuns) bCu.flashRect(r.x, r.y, r.w, r.h);
    }

    // SVG preview layers
    const addSvgRuns = (runs: RectRun[], fill: string) => {
      for (const r of runs) {
        svgParts.push(
          `<rect x="${(r.x - r.w / 2).toFixed(2)}" y="${(h - r.y - r.h / 2).toFixed(2)}" width="${r.w.toFixed(2)}" height="${r.h.toFixed(2)}" fill="${fill}"/>`,
        );
      }
    };
    const copperUnderMaskRuns = extractRuns(input.cols, input.rows, w, h, (c, r) => input.cells[r * input.cols + c] === "copper_mask");
    const goldOnlyRuns = extractRuns(input.cols, input.rows, w, h, (c, r) => input.cells[r * input.cols + c] === "gold");
    addSvgRuns(backlitRuns, "#d9c698");
    addSvgRuns(copperUnderMaskRuns, pal.copperUnderMask);
    addSvgRuns(goldOnlyRuns, fin.metal);
    addSvgRuns(silkRuns, pal.silkscreen);
  } else {
    // Business card mode
    const margin = 5;
    if (input.lanyardHole) {
      const hx = w / 2;
      const hy = h - 4.2;
      holes.push({ x: hx, y: hy, diameter: 3.2 });
      fCu.flashCircle(hx, hy, 5.0);
      fMask.flashCircle(hx, hy, 5.2);
      bCu.flashCircle(hx, hy, 5.0);
      bMask.flashCircle(hx, hy, 5.2);
    }

    // Decorative gold border & corner traces
    const bPts: Point2D[] = [
      { x: margin, y: margin },
      { x: w - margin, y: margin },
      { x: w - margin, y: h - margin },
      { x: margin, y: h - margin },
      { x: margin, y: margin },
    ];
    fCu.drawPolyline(bPts, 0.35);
    fMask.drawPolyline(bPts, 0.45);
    svgParts.push(
      `<rect x="${margin}" y="${margin}" width="${w - margin * 2}" height="${h - margin * 2}" fill="none" stroke="${fin.metal}" stroke-width="0.4"/>`,
    );

    // Decorative copper-under-mask circuit bus lines along bottom
    for (let i = 0; i < 4; i++) {
      const y = margin + 2.2 + i * 1.5;
      const tracePts: Point2D[] = [
        { x: margin + 2, y },
        { x: w * 0.42 - i * 2, y },
        { x: w * 0.46 - i * 2, y: y + 2.5 },
        { x: w * 0.58, y: y + 2.5 },
      ];
      fCu.drawPolyline(tracePts, 0.3);
      svgParts.push(
        `<polyline points="${tracePts.map((p) => p.x.toFixed(2) + "," + (h - p.y).toFixed(2)).join(" ")}" fill="none" stroke="${pal.copperUnderMask}" stroke-width="0.4"/>`,
      );
    }

    // Name in exposed gold (F.Cu + F.Mask)
    const nameText = (input.name || "YOUR NAME").slice(0, 22);
    drawStrokeText(fCu, nameText, margin + 3, h - margin - 11, 4.6, 0.45);
    drawStrokeText(fMask, nameText, margin + 3, h - margin - 11, 4.6, 0.55);
    svgParts.push(
      `<text x="${margin + 3}" y="${margin + 11}" fill="${fin.metal}" font-family="monospace" font-size="4.6" font-weight="700">${escapeXml(nameText)}</text>`,
    );

    // Title in silkscreen
    const titleText = (input.title || "HARDWARE BUILDER").slice(0, 28);
    drawStrokeText(fSilk, titleText, margin + 3, h - margin - 18.5, 2.7, 0.28);
    svgParts.push(
      `<text x="${margin + 3}" y="${margin + 18.5}" fill="${pal.silkscreen}" font-family="monospace" font-size="2.7">${escapeXml(titleText)}</text>`,
    );

    // Links in silkscreen
    const linkLines = (input.links || "shipatoms.com")
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
    linkLines.forEach((line, idx) => {
      const y = h - margin - 26 - idx * 5.0;
      const clipped = line.slice(0, 30);
      drawStrokeText(fSilk, clipped, margin + 3, y, 2.2, 0.22);
      svgParts.push(
        `<text x="${margin + 3}" y="${h - y}" fill="${pal.silkscreen}" font-family="monospace" font-size="2.2">${escapeXml(clipped)}</text>`,
      );
    });

    // Scannable QR code on the right side (in exposed ENIG gold on mask)
    const qr = encodeQrMatrix(input.qrUrl || "https://shipatoms.com");
    const qrSizeMm = Math.min(26, h - margin * 2 - 6);
    const modMm = qrSizeMm / qr.length;
    const qrX0 = w - margin - qrSizeMm - 2;
    const qrY0 = (h - qrSizeMm) / 2;

    // Quiet zone border in silkscreen
    const qzPts: Point2D[] = [
      { x: qrX0 - 1.2, y: qrY0 - 1.2 },
      { x: qrX0 + qrSizeMm + 1.2, y: qrY0 - 1.2 },
      { x: qrX0 + qrSizeMm + 1.2, y: qrY0 + qrSizeMm + 1.2 },
      { x: qrX0 - 1.2, y: qrY0 + qrSizeMm + 1.2 },
      { x: qrX0 - 1.2, y: qrY0 - 1.2 },
    ];
    fSilk.drawPolyline(qzPts, 0.2);

    for (let r = 0; r < qr.length; r++) {
      for (let c = 0; c < qr.length; c++) {
        if (!qr[r][c]) continue;
        const cx = qrX0 + (c + 0.5) * modMm;
        const cy = qrY0 + qrSizeMm - (r + 0.5) * modMm;
        fCu.flashRect(cx, cy, modMm, modMm);
        fMask.flashRect(cx, cy, modMm, modMm);
        svgParts.push(
          `<rect x="${(cx - modMm / 2).toFixed(2)}" y="${(h - cy - modMm / 2).toFixed(2)}" width="${modMm.toFixed(2)}" height="${modMm.toFixed(2)}" fill="${fin.metal}"/>`,
        );
      }
    }

    // Solid bottom GND copper pour (inset 1mm from edge)
    bCu.flashRect(w / 2, h / 2, Math.max(10, w - 3), Math.max(10, h - 3));
  }

  for (const hole of holes) {
    svgParts.push(
      `<circle cx="${hole.x.toFixed(2)}" cy="${(h - hole.y).toFixed(2)}" r="${(hole.diameter / 2 + 0.9).toFixed(2)}" fill="${fin.metal}"/>`,
      `<circle cx="${hole.x.toFixed(2)}" cy="${(h - hole.y).toFixed(2)}" r="${(hole.diameter / 2).toFixed(2)}" fill="#ffffff"/>`,
    );
  }
  svgParts.push("</g></svg>");

  const readme = [
    "ShipAtoms PCB Art Gerber Package",
    "================================",
    `Board dimensions: ${w.toFixed(1)} mm x ${h.toFixed(1)} mm (${input.shape} outline)`,
    `Soldermask: ${pal.label} | Surface finish: ${fin.label}`,
    "",
    "What each file does:",
    "- pcb-art-F_Cu.gtl          Top copper layer (exposed gold art + raised copper-under-mask details)",
    "- pcb-art-B_Cu.gbl          Bottom copper layer (ground/backing pour with cutouts for backlit windows)",
    "- pcb-art-F_Mask.gts        Top soldermask openings (exposes copper for ENIG gold or bare FR-4)",
    "- pcb-art-B_Mask.gbs        Bottom soldermask openings (allows LED backlight through translucent FR-4)",
    "- pcb-art-F_Silkscreen.gto  Top silkscreen layer (crisp white or black legend ink)",
    "- pcb-art-Edge_Cuts.gm1     Board outline cut path",
    "- pcb-art.drl               Excellon drill file for mounting or lanyard holes",
    "- pcb-art-preview.svg       Vector preview image",
    "",
    "Recommended fab settings (PCBWay / JLCPCB):",
    "- Layers: 2",
    `- Dimensions: ${w.toFixed(1)} x ${h.toFixed(1)} mm`,
    "- Thickness: 1.6 mm for rigid cards/wall art, or 0.8 mm / 1.0 mm for backlit PCB art lamps",
    `- Soldermask color: ${pal.label}`,
    `- Surface finish: ${fin.label} (ENIG gives flat, tarnish-resistant gold)`,
    "- Order number: choose 'Remove Order Number' or 'Specify a location' so the fab code does not print over your artwork",
    "",
    "Generated 100% in your browser by ShipAtoms (https://shipatoms.com/tools/pcb-art).",
  ].join("\n");

  return {
    "pcb-art-F_Cu.gtl": fCu.build(),
    "pcb-art-B_Cu.gbl": bCu.build(),
    "pcb-art-F_Mask.gts": fMask.build(),
    "pcb-art-B_Mask.gbs": bMask.build(),
    "pcb-art-F_Silkscreen.gto": fSilk.build(),
    "pcb-art-Edge_Cuts.gm1": edge.build(),
    "pcb-art.drl": buildExcellon(holes),
    "pcb-art-preview.svg": svgParts.join("\n"),
    "README.txt": readme,
  };
}

export function buildPcbArtZip(input: PcbArtBuildInput): { zip: Uint8Array; files: GeneratedFiles } {
  const files = generatePcbArtFiles(input);
  const archive: Record<string, Uint8Array> = {};
  for (const [name, content] of Object.entries(files)) {
    archive[name] = strToU8(content);
  }
  return { zip: zipSync(archive, { level: 6 }), files };
}

function escapeXml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Strict RS-274X parser and validator used in automated tests. */
export function parseAndValidateGerber(content: string): GerberValidation {
  const errors: string[] = [];
  const lines = content.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let formatSpec = false;
  let unitsMm = false;
  let hasEnd = false;
  const apertures = new Set<number>();
  let currentD: number | null = null;
  let drawCount = 0;
  let flashCount = 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

  for (const line of lines) {
    if (line.startsWith("G04") || line.startsWith("%TF.") || line === "%LPD*%") continue;
    if (line === "%FSLAX46Y46*%") { formatSpec = true; continue; }
    if (line === "%MOMM*%") { unitsMm = true; continue; }
    if (line === "M02*") { hasEnd = true; continue; }
    const apMatch = line.match(/^%ADD(\d+)(C|R),([0-9.]+)(?:X([0-9.]+))?\*%$/);
    if (apMatch) {
      apertures.add(Number(apMatch[1]));
      continue;
    }
    const selMatch = line.match(/^D(\d+)\*$/);
    if (selMatch) {
      const d = Number(selMatch[1]);
      if (!apertures.has(d)) errors.push("Selected undefined aperture D" + d);
      currentD = d;
      continue;
    }
    const opMatch = line.match(/^X(-?\d+)Y(-?\d+)D0([123])\*$/);
    if (opMatch) {
      if (currentD === null) errors.push("Coordinate operation before aperture selection");
      const x = Number(opMatch[1]) / 1_000_000;
      const y = Number(opMatch[2]) / 1_000_000;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (opMatch[3] === "1") drawCount++;
      if (opMatch[3] === "3") flashCount++;
      continue;
    }
    errors.push("Unrecognized Gerber command: " + line);
  }

  if (!formatSpec) errors.push("Missing %FSLAX46Y46*% format specification");
  if (!unitsMm) errors.push("Missing %MOMM*% unit specification");
  if (!hasEnd) errors.push("Missing M02* end-of-file");

  return {
    valid: errors.length === 0,
    errors,
    formatSpec,
    unitsMm,
    apertureCount: apertures.size,
    drawCount,
    flashCount,
    hasEnd,
    bounds: Number.isFinite(minX) ? { minX, maxX, minY, maxY } : null,
  };
}

/** Strict Excellon drill file parser and validator. */
export function parseAndValidateExcellon(content: string): ExcellonValidation {
  const errors: string[] = [];
  const lines = content.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let metric = false;
  let hasEnd = false;
  let toolCount = 0;
  let holeCount = 0;

  if (lines[0] !== "M48") errors.push("Missing M48 header");
  for (const line of lines) {
    if (line.startsWith(";") || ["M48", "%", "G90", "G05", "T0"].includes(line)) continue;
    if (line === "METRIC,TZ") { metric = true; continue; }
    if (line === "M30") { hasEnd = true; continue; }
    if (/^T\d+C[0-9.]+$/.test(line)) { toolCount++; continue; }
    if (/^T\d+$/.test(line)) continue;
    if (/^X-?[0-9.]+Y-?[0-9.]+$/.test(line)) { holeCount++; continue; }
    errors.push("Unrecognized Excellon line: " + line);
  }
  if (!metric) errors.push("Missing METRIC,TZ");
  if (!hasEnd) errors.push("Missing M30");
  return { valid: errors.length === 0, errors, metric, toolCount, holeCount, hasEnd };
}
