import sharp from "sharp";
import {
  glyphs,
  width as atlasW,
  height as atlasH,
  cellW,
  cellH,
} from "../lib/glyphs.mjs";
const atlas = glyphs();
// Integrate shape coverage over a whole glyph so its strokes remain legible at contours.
export async function screen(source, width, height) {
  const raw = { width, height, channels: 3 };
  const data = Buffer.alloc(width * height * 3);
  const cw = cellW * 2,
    ch = cellH * 2;
  for (let y = 0; y < height; y += ch)
    for (let x = 0; x < width; x += cw) {
      let sum = 0,
        peak = 0;
      for (let b = y; b < Math.min(height, y + ch); b++)
        for (let a = x; a < Math.min(width, x + cw); a++) {
          const v = source[b * width + a];
          sum += v;
          peak = Math.max(peak, v);
        }
      const ink = Math.min(
        1,
        Math.pow(sum / (cw * ch * 208), 0.99) + peak / 1260,
      );
      for (let b = y; b < Math.min(height, y + ch); b++)
        for (let a = x; a < Math.min(width, x + cw); a++) {
          const i = b * width + a;
          const g =
            ((Math.floor(b / 2) % atlasH) * atlasW +
              (Math.floor(a / 2) % atlasW)) *
            4;
          const brightness = source[i] / 255;
          const edge = brightness * (a % 3 && b % 3 ? 0.92 : 0.35);
          for (let channel = 0; channel < 3; channel++) {
            const glow =
              atlas[g + channel] * ink * (atlas[g + 3] ? 1.3 : 0.065);
            data[i * 3 + channel] = Math.min(
              255,
              glow + edge * [106, 238, 135][channel],
            );
          }
        }
    }
  const bloom = await sharp(data, { raw }).blur(7).raw().toBuffer();
  for (let i = 0; i < data.length; i++) {
    const x = Math.floor(i / 3) % width,
      y = Math.floor(i / 3 / width);
    const grid =
      x % 45 === 15 && y % 45 === 0
        ? 31
        : x % 90 === 15 || y % 90 === 0
          ? 6
          : 0;
    data[i] = Math.min(
      255,
      4 + data[i] + bloom[i] * 0.47 + grid * (i % 3 === 1 ? 1 : 0.58),
    );
  }
  return data;
}
export async function plate(file, data, width, height) {
  const raw = { width, height, channels: 3 };
  await sharp(data, { raw })
    .webp({ quality: 94 })
    .toFile(file + ".webp");
  await sharp(data, { raw })
    .resize(760)
    .avif({ quality: 42, effort: 5 })
    .toFile(file + ".avif");
}
