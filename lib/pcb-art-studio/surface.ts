import { COVERED, GLASS, INK, METAL, type Board } from "./design";

// Shared camera for the live stage, its WebGL contact sheets and crawler renders.
export const studioPose = { x: -0.22, y: -0.64, roll: 0.292, distance: 2.16 };
// Camera axes and half extents in the camera plane. Reuse them for both
// server projections and responsive framing of the transparent WebP poster.
export function studioProjection({
  w,
  h,
  thickness,
  outline,
}: Pick<Board, "w" | "h" | "thickness" | "outline">) {
  const { x, y, roll, distance } = studioPose;
  const c = Math.cos(roll),
    s = Math.sin(roll),
    z = thickness / 2;
  const length = Math.hypot(x, y, 1),
    lateral = Math.hypot(x, 1);
  const nx = x / length,
    ny = y / length,
    nz = 1 / length;
  const D = Math.max(w, h) * distance;
  const rx = 1 / lateral,
    rz = -x / lateral;
  const dx = -rz * ny,
    dy = rz * nx - rx * nz,
    dz = rx * ny;
  let halfWidth = 0,
    halfHeight = 0;
  for (const [i, j] of outline) {
    const u = (i - w / 2) * c + (j - h / 2) * s,
      v = (i - w / 2) * s - (j - h / 2) * c;
    const far = D - nx * u - ny * v - nz * z;
    halfWidth = Math.max(halfWidth, Math.abs(u * rx + rz * z) / far);
    halfHeight = Math.max(halfHeight, Math.abs(u * dx + v * dy + z * dz) / far);
  }
  return { c, s, z, nx, ny, nz, D, rx, rz, dx, dy, dz, halfWidth, halfHeight };
}
export type PcbBoardSpec = Pick<
  Board,
  | "w"
  | "h"
  | "W"
  | "H"
  | "outline"
  | "holes"
  | "cells"
  | "backInk"
  | "backCells"
  | "thickness"
> &
  Pick<Board["d"], "mask" | "finish" | "light" | "windows"> & {
    prepared?: PlateMaps;
  };

export type PlateMaps = [
  ReturnType<typeof surface>,
  ReturnType<typeof surface>,
];
export function textureDensity(s: PcbBoardSpec, back: boolean, card = false) {
  return card ||
    (back && !s.windows && !s.backInk && !s.backCells.some(Boolean))
    ? 1
    : Math.max(1, Math.min(3, Math.floor(1510 / Math.max(s.W, s.H))));
}

export function boardToSpec(b: Board): PcbBoardSpec {
  const {
    w,
    h,
    W,
    H,
    outline,
    holes,
    cells,
    backInk,
    backCells,
    thickness,
    d: { mask, finish, light, windows },
  } = b;
  const open = windows && cells.includes(GLASS);
  return {
    w,
    h,
    W,
    H,
    outline,
    holes,
    cells,
    backInk,
    backCells,
    thickness,
    mask,
    finish,
    light: open && light,
    windows: open,
  };
}

type Rgb = [number, number, number];
// Encoded in sRGB. The covered tint approximates a thin pigmented film over
// warm copper. True transmission is reserved for the double mask openings.
const colors: Record<string, [Rgb, Rgb]> = {
  Black: [
    [10, 15, 19],
    [39, 47, 51],
  ],
  "Matte Black": [
    [19, 22, 25],
    [46, 51, 53],
  ],
  White: [
    [236, 235, 228],
    [201, 197, 178],
  ],
  Green: [
    [3, 68, 48],
    [20, 116, 76],
  ],
  Blue: [
    [4, 44, 91],
    [15, 81, 144],
  ],
  Red: [
    [126, 14, 21],
    [184, 42, 34],
  ],
  Purple: [
    [63, 21, 90],
    [110, 49, 138],
  ],
};
export const finishTint = (finish: string): Rgb =>
  finish === "ENIG Gold" ? [255, 181, 49] : [205, 215, 224];

// A shallow amber penumbra follows the actual open windows. Two separable
// box passes approximate diffusion through the resin without a post-process
// or extra draw calls. Foil, ink and exposed metal block the scattered light.
function diffusion({ W, H, cells, thickness }: PcbBoardSpec) {
  const light = Float32Array.from(cells, (n) => (n === GLASS ? 1 : 0));
  const pass = new Float32Array(light.length);
  const r = Math.round(3 + thickness * 3),
    n = 2 * r + 1;
  for (let round = 0; round < 2; round++) {
    for (let y = 0; y < H; y++) {
      const row = y * W;
      let sum = 0;
      for (let x = -r; x < W; x++) {
        if (x + r < W) sum += light[row + x + r];
        if (x > r) sum -= light[row + x - r - 1];
        if (x >= 0) pass[row + x] = sum / n;
      }
    }
    for (let x = 0; x < W; x++) {
      let sum = 0;
      for (let y = -r; y < H; y++) {
        if (y + r < H) sum += pass[(y + r) * W + x];
        if (y > r) sum -= pass[(y - r - 1) * W + x];
        if (y >= 0) light[y * W + x] = sum / n;
      }
    }
  }
  return light;
}
export function surface(s: PcbBoardSpec, back = false, density = 1) {
  const { cells, W, H, light, mask, backInk } = s;
  const width = W * density,
    height = H * density;
  const px = width * height;
  const rgb = new Uint8ClampedArray(px * 4);
  const properties = new Uint8ClampedArray(px * 4);
  const normal = new Uint8ClampedArray(px * 4);
  const glow = s.windows ? new Uint8ClampedArray(px * 4) : null;
  const scatter = s.windows && light ? diffusion(s) : null;
  const [base, covered] = colors[mask];
  const gold = s.finish === "ENIG Gold",
    matte = mask === "Matte Black";
  const ink: Rgb = mask === "White" ? [15, 21, 24] : [244, 244, 232];
  const glass: Rgb = light ? [253, 187, 77] : [184, 158, 81];
  const palette = [base, covered, finishTint(s.finish), ink, glass];
  // Height above the laminate, in millimetres. The coating drapes over
  // 35 micron foil and the ink sits above the cured mask.
  const heights = [0.021, 0.056, gold ? 0.035 : 0.058, 0.051, 0];
  const relief = new Float32Array(px);
  const rough = [
    matte ? 0.64 : 0.235,
    matte ? 0.52 : 0.175,
    gold ? 0.135 : 0.26,
    0.51,
    0.47,
  ];
  const coat = [matte ? 0.12 : 0.91, matte ? 0.16 : 0.97, 0, 0.08, 0.13];
  const wave = Float32Array.from({ length: Math.max(width, height) }, (_, i) =>
    Math.sin((i * 2.46) / density),
  );
  let seed = 714;
  for (let y = 0, k = 0; y < height; y++) {
    const srcRow = Math.floor(y / density) * W;
    for (let x = 0; x < width; x++, k++) {
      const src = srcRow + Math.floor(x / density);
      const cell = back
        ? backInk?.[src]
          ? INK
          : s.backCells[src]
        : cells[src];
      const m = cell === METAL,
        window = cell === GLASS;
      const i = k * 4;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grain = seed / 2147483648 - 1;
      const weave = wave[x] * wave[y];
      const lump =
        m && !gold ? 0.5 * (wave[x >> 2] + wave[y >> 2]) + weave * 0.3 : 0;
      const variation =
        grain * (m ? 4 : 2) +
        weave * (window ? 14 : cell === 0 ? 2 : 0.6) +
        lump * 6;
      const tint = palette[cell];
      rgb[i] = tint[0] + variation;
      rgb[i + 1] = tint[1] + variation;
      rgb[i + 2] = tint[2] + variation;
      if (scatter && cell === 0) {
        const bleed = Math.sqrt(Math.max(0, scatter[src]));
        rgb[i] += bleed * 82;
        rgb[i + 1] += bleed * 38;
        rgb[i + 2] += bleed * 8;
      }
      rgb[i + 3] = 255;
      // Pack clearcoat (R), roughness (G) and metalness (B) into one fetch.
      properties[i] = coat[cell] * 255;
      properties[i + 1] = (rough[cell] + grain * 0.022 + lump * 0.035) * 255;
      properties[i + 2] = m ? (gold ? 250 : 238) : 0;
      properties[i + 3] = 255;
      relief[k] =
        heights[cell] +
        (cell === 0 ? weave * 0.0021 : 0) +
        lump * 0.014 +
        grain * (m ? 0.00085 : 0.0013);
      if (glow) {
        if (window) {
          const warmth = scatter?.[src] ?? 0;
          glow[i] = 224 + weave * 17 + warmth * 28;
          glow[i + 1] = 149 + weave * 20 + warmth * 61;
          glow[i + 2] = 50 + weave * 13 + warmth * 55;
        }
        glow[i + 3] = 255;
      }
    }
  }
  // Sobel gradients, with an inverted Y axis for the top-left CAM origin.
  const slope = density / (8 * 0.2);
  for (let y = 0, k = 0; y < height; y++) {
    const u = y === 0 ? 0 : -width,
      v = y === height - 1 ? 0 : width;
    for (let x = 0; x < width; x++, k++) {
      const l = x === 0 ? k : k - 1,
        r = x === width - 1 ? k : k + 1;
      const dx =
        (relief[l + u] +
          2 * relief[l] +
          relief[l + v] -
          relief[r + u] -
          2 * relief[r] -
          relief[r + v]) *
        slope;
      const dy =
        (relief[l + v] +
          2 * relief[k + v] +
          relief[r + v] -
          relief[l + u] -
          2 * relief[k + u] -
          relief[r + u]) *
        slope;
      const f = 127.5 / Math.sqrt(1 + dx * dx + dy * dy);
      normal[4 * k] = 127.5 + dx * f;
      normal[4 * k + 1] = 127.5 + dy * f;
      normal[4 * k + 2] = 127.5 + f;
      normal[4 * k + 3] = 255;
    }
  }
  return { width, height, rgb, normal, properties, glow };
}
