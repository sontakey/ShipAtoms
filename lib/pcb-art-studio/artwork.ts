import { hasText, slotInk, slotsFor } from "./templates";
import {
  board,
  geometry,
  INK,
  METAL,
  type Design,
  type LetterBox,
} from "./design";

export type Artwork = { width: number; height: number; pixels: Uint8Array };
export type Draft = { design: Design; art?: Artwork };

export function fitImage(d: Design, source: Artwork, W: number, H: number) {
  const { width: w, height: h, pixels } = source;
  const scale =
    ((d.fit === "Contain" ? Math.min : Math.max)(W / w, H / h) * d.scale) / 100;
  const out = new Uint8Array(W * H);
  // Fixed pixel centres keep the luma map identical in the browser and OG.
  for (let j = 0; j < H; j++) {
    const y = (j + 0.5 - H / 2 - (H * d.cropY) / 100) / scale + h / 2;
    if (y < 0 || y >= h) continue;
    for (let i = 0; i < W; i++) {
      const x = (i + 0.5 - W / 2 - (W * d.cropX) / 100) / scale + w / 2;
      if (x >= 0 && x < w)
        out[j * W + i] = pixels[Math.floor(y) * w + Math.floor(x)];
    }
  }
  return out;
}

export type SilkFont = {
  glyphs: Record<number, number[][]>;
  unitsPerEm: number;
  advanceWidth: number;
  license: string;
};

// Scan convert the same bundled mono outlines in both runtimes. No
// platform text metrics, font substitution or image data in the share URL.
function typeset(d: Design, W: number, H: number, font: SilkFont) {
  let bits: Uint8Array | undefined, back: Uint8Array | undefined;
  const letters: LetterBox[] = [];
  let y = (d.y * H) / 100,
    min = Infinity,
    overflow = false,
    missing = false;
  type Run = {
    s: string;
    em: number;
    cx: number;
    baseline: number;
    rear: boolean;
    metal: boolean;
  };
  const runs: Run[] = [];
  for (const [index, s] of [
    d.title,
    d.subtitle,
    ...d.lines.split("\n"),
  ].entries()) {
    if (!s.trim()) continue;
    const em = d.size * 5 * (index ? 0.65 : 1);
    runs.push({
      s,
      em,
      cx: (d.x * W) / 100,
      baseline: y,
      rear: false,
      metal: false,
    });
    y += em * 1.25;
  }
  for (const slot of slotsFor(d, W / 5, H / 5)) {
    const s = d.inscriptions[slot.id]?.trim();
    if (!s) continue;
    const count = Array.from(s.normalize("NFC")).length;
    const advance = font.advanceWidth / font.unitsPerEm;
    const em =
      Math.min(
        slot.font_size_mm,
        (slot.text_area_width_mm - 0.4) / (advance * count),
      ) * 5;
    const [cx, cy] = slot.center_mm;
    // A slash or a descender on a short edition line needs room below the
    // baseline for the ink clearance and a grid cell of rounding. Keep both
    // within the plaque so lettering cannot cut through the lower frame.
    const baseline = Math.min(
      cy * 5 + em * 0.32,
      slot.box_mm
        ? (slot.box_mm.y + slot.box_mm.h) * 5 - em * 0.25 - 4
        : Infinity,
    );
    runs.push({
      s,
      em,
      cx: cx * 5,
      baseline,
      rear: slot.side === "back",
      metal: slotInk(d, slot) === "gold",
    });
  }
  for (const { s, em, cx, baseline, rear, metal } of runs) {
    const output = rear
      ? (back ??= new Uint8Array(W * H))
      : (bits ??= new Uint8Array(W * H));
    const scale = em / font.unitsPerEm;
    const run = Array.from(s.normalize("NFC"));
    const advance = font.advanceWidth * scale;
    let x = cx - (run.length * advance) / 2;
    const lines = new Map<number, number[]>();
    const startBox = letters.length;
    const firstX = x;
    for (const char of run) {
      const glyph = font.glyphs[char.codePointAt(0)!];
      const gx = x,
        gy = baseline;
      x += advance;
      if (!glyph) {
        missing = true;
        continue;
      }
      let firstRow = H,
        lastRow = 0;
      let u = 0,
        v = 0,
        x0 = 0,
        y0 = 0;
      function edge(a: number, b: number) {
        if (a < 0 || a > W || b < 0 || b > H) overflow = true;
        const lo = Math.max(0, Math.ceil(Math.min(v, b) - 0.5));
        const hi = Math.min(H, Math.ceil(Math.max(v, b) - 0.5));
        if (hi > lo) {
          firstRow = Math.min(firstRow, lo);
          lastRow = Math.max(lastRow, hi);
        }
        for (let row = lo; row < hi; row++) {
          const intersections = lines.get(row) ?? [];
          intersections.push(u + ((a - u) * (row + 0.5 - v)) / (b - v));
          lines.set(row, intersections);
        }
        u = a;
        v = b;
      }
      for (const [command, px0, py0, px1, py1] of glyph) {
        const a = gx + px0 * scale,
          b = gy - py0 * scale;
        if (command === 0) {
          u = x0 = a;
          v = y0 = b;
        } else if (command === 1) edge(a, b);
        else if (command === 3) edge(x0, y0);
        else {
          const px = u,
            py = v,
            c = gx + px1 * scale,
            e = gy - py1 * scale;
          for (let j = 1; j <= 8; j++) {
            const t = j / 8,
              r = 1 - t;
            edge(
              r * r * px + 2 * r * t * a + t * t * c,
              r * r * py + 2 * r * t * b + t * t * e,
            );
          }
        }
      }
      // Punctuation has intentionally short marks. Measure every letter
      // and digit separately so a tall neighbour cannot hide a tiny glyph.
      if (/[\p{L}\p{N}]/u.test(char)) {
        letters.push({
          left: Math.round(gx),
          right: Math.round(x),
          top: firstRow,
          bottom: lastRow,
        });
      }
    }
    if (startBox === letters.length && lines.size)
      letters.push({
        left: Math.round(firstX),
        right: Math.round(x),
        top: Math.min(...lines.keys()),
        bottom: Math.max(...lines.keys()) + 1,
      });
    for (const box of letters.slice(startBox)) {
      if (rear) {
        [box.left, box.right] = [W - box.right, W - box.left];
        box.rear = true;
      }
      if (metal) box.metal = true;
    }
    min = Math.min(min, lines.size / 5);
    for (const [j, xx] of lines) {
      xx.sort((a, b) => a - b);
      for (let i = 1; i < xx.length; i += 2) {
        const left = Math.max(0, Math.round(xx[i - 1])),
          right = Math.min(W, Math.round(xx[i]));
        if (right > left)
          output.fill(
            metal ? METAL : INK,
            j * W + (rear ? W - right : left),
            j * W + (rear ? W - left : right),
          );
      }
    }
  }
  return { bits, back, letters, min, overflow, missing };
}

export function compose({ design: d, art }: Draft, font?: SilkFont) {
  const { w, h } = geometry(d);
  const W = Math.round(w * 5),
    H = Math.round(h * 5);
  const image = art ? fitImage(d, art, W, H) : undefined;
  const text = font ? typeset(d, W, H, font) : undefined;
  if (!font && hasText(d)) throw Error("The lettering font has not loaded.");
  const result = board(d, image, text?.bits, text?.letters, text?.back);
  if (text?.overflow)
    result.errors.push(
      "Text extends beyond the board. Shorten it or move the baseline.",
    );
  if (text?.missing)
    result.errors.push(
      "This font cannot print one of the characters. Change the text or upload it as artwork.",
    );
  if (text && text.min < 0.8)
    result.errors.push("Increase the smallest lettering to 0.80 mm tall.");
  return { ...result, min: text?.min ?? Infinity };
}
