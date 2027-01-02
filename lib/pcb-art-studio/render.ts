import { masks, type Board, COVERED, GLASS, INK, MASK, METAL } from "./design";
import type { Artwork, SilkFont } from "./artwork";
function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d")!;
}
let font: Promise<SilkFont> | undefined;
export function studioFont() {
  return (font ??= fetch("/pcb-art/lettering-v2.json", { cache: "force-cache" })
    .then(async (res): Promise<SilkFont> => {
      if (!res.ok) throw Error("Could not load the silkscreen outlines.");
      return res.json();
    })
    .catch((error) => {
      font = undefined;
      throw error;
    }));
}

export async function importImage(file: File): Promise<Artwork> {
  if (file.size > 12_000_000) throw Error("Choose a file smaller than 12 MB.");
  // Let the browser decode camera formats it supports, including HEIC on iOS.
  if (!file.type.startsWith("image/")) throw Error("Choose a photo or SVG.");
  const image = new Image(),
    url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw Error();
    const k = 1000 / Math.max(image.naturalWidth, image.naturalHeight);
    const width = Math.max(1, Math.round(image.naturalWidth * k)),
      height = Math.max(1, Math.round(image.naturalHeight * k));
    const ctx = surface(width, height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, width, height);
    const raw = ctx.getImageData(0, 0, width, height).data;
    const pixels = Uint8Array.from({ length: width * height }, (_, i) =>
      Math.round(
        ((raw[4 * i] * 0.2126 +
          raw[4 * i + 1] * 0.7152 +
          raw[4 * i + 2] * 0.0722) *
          raw[4 * i + 3]) /
          255,
      ),
    );
    return { width, height, pixels };
  } catch {
    throw Error("Could not read this image. Try a JPG or PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const films = ["All", "Copper", "Mask", "Ink", "Drills"] as const;
export type Film = (typeof films)[number];

// Match the positive flashes in each Gerber. A plated drill has a 1.8 mm
// pad and 2 mm mask opening. Only the separate drill file removes its core.
export function filmCell(
  film: Film,
  cell: number,
  pad: boolean,
  drill: boolean,
) {
  if (film === "Copper") return pad || cell === METAL || cell === COVERED;
  if (film === "Mask") return pad || cell === GLASS || cell === METAL;
  if (film === "Ink") return cell === INK;
  return drill;
}

export function paint(b: Board, film: Film = "All", back = false) {
  const { W, H, d, holes, cells } = b;
  const ctx = surface(W, H);
  const frame = ctx.createImageData(W, H);
  const base = parseInt(masks[d.mask as keyof typeof masks].slice(1), 16);
  const rgb = [base >> 16, (base >> 8) & 255, base & 255];
  const metal = d.finish === "ENIG Gold" ? [226, 169, 73] : [189, 198, 204];
  const palette = [
    rgb,
    rgb.map((c) => c + (d.mask === "White" ? -23 : 21)),
    metal,
    d.mask === "White" ? [24, 29, 26] : [246, 247, 240],
    d.light ? [255, 235, 165] : [177, 159, 101],
  ];
  const deposit = {
    Copper: [242, 161, 83],
    Mask: [132, 235, 192],
    Ink: [249, 247, 230],
    Drills: [255, 201, 133],
  };
  const boardColor = [25, 48, 45];
  for (let k = 0; k < cells.length; k++) {
    const i = k % W,
      j = Math.floor(k / W),
      x = (i + 0.5) / 5,
      y = (j + 0.5) / 5;
    const e = b.edge(x, y);
    if (e < 0) continue;
    const dest = (back ? j * W + (W - 1 - i) : k) * 4;
    let c = back
      ? b.backInk?.[k]
        ? INK
        : cells[k] === GLASS
          ? GLASS
          : MASK
      : cells[k];
    let hole = false,
      pad = false;
    for (const p of holes) {
      if (Math.abs(y - p.y) > Math.max(p.r, 1)) continue;
      const dist2 =
        Math.max(0, Math.abs(x - p.x) - p.slot / 2) ** 2 + (y - p.y) ** 2;
      if (dist2 < p.r ** 2) hole = true;
      if (p.pad && dist2 < (film === "Mask" ? 1 : 0.9) ** 2) pad = true;
    }
    if (film !== "All") {
      const color = filmCell(film, c, pad, hole) ? deposit[film] : boardColor;
      frame.data[dest] = color[0];
      frame.data[dest + 1] = color[1];
      frame.data[dest + 2] = color[2];
      frame.data[dest + 3] = 255;
      continue;
    }
    if (hole) continue;
    if (pad) c = METAL;
    const t = i / W + (j / H) * 0.47;
    const spec =
      Math.exp(-40 * (t - 0.45) ** 2) + 0.6 * Math.exp(-80 * (t - 1.22) ** 2);
    const glow =
      (c === 2 ? 77 : c === 1 ? 25 : d.mask === "Matte Black" ? 4 : 12) * spec;
    const rim = e < 0.25 ? 40 : c === 1 && cells[k - W] !== 1 ? 13 : 0;
    const grain = ((Math.sin(k * 78.233) * 43758.54) % 1) * 3;
    for (let channel = 0; channel < 3; channel++)
      frame.data[dest + channel] =
        palette[c][channel] + glow + rim + grain - (c === 2 ? 22 : 5);
    frame.data[dest + 3] = 255;
  }
  ctx.putImageData(frame, 0, 0);

  ctx.canvas.setAttribute("role", "img");
  ctx.canvas.setAttribute(
    "aria-label",
    (back ? "Back" : "Front") +
      " · " +
      (film === "All" ? "Combined layers" : film) +
      " · " +
      d.mask +
      " PCB artwork with " +
      d.finish +
      " finish, " +
      b.w +
      " by " +
      b.h +
      " mm",
  );
  return ctx.canvas;
}
