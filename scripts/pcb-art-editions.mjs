// After scripts/pcb-art-assets.mjs --editions, run with node --import tsx
// scripts/pcb-art-editions.mjs <directory of approved template folders>.
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import {
  features,
  originals,
  originalImage,
  originalPath,
  marketPath,
  badgePath,
} from "../lib/pcb-art-studio/originals.ts";
import {
  starterPresets,
  starterPosters,
  presets,
} from "../lib/pcb-art-studio/design.ts";
import { artworkCard } from "../lib/pcb-art-studio/social.ts";
const root = process.argv[2];
if (!root) throw Error("Pass the folder of approved artwork.");
const assets = ".cache/pcb-templates/webgl";
const metadata = "data/share-images.json";
const links = JSON.parse(await readFile(metadata, "utf8"));
async function frontRender(file) {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4)
    if (Math.max(data[i], data[i + 1], data[i + 2]) <= 1) data[i + 3] = 0;
  return sharp(data, { raw: info }).trim({ threshold: 1 }).png().toBuffer();
}

// The supplied reader-facing proofs have exact material colors. Vary only
// reflectance across the foil and mask. Leave silk and bare windows intact.
async function proof(file) {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  for (let i = 0; i < w * h; i++) {
    const k = 4 * i,
      color = data.readUInt32BE(k) >>> 8;
    if (color === 0x1e1e22) {
      data[k + 3] = 0;
      continue;
    }
    if (color === 0xeceeec || color === 0xc4b06e) continue;
    const x = (i % w) / w,
      y = Math.floor(i / w) / h;
    const u = 0.9 * x + 0.51 * y;
    const soft = Math.exp(-((u - 0.44) ** 2) * 20),
      strip = Math.exp(-((u - 0.95) ** 2) * 148);
    const grain = Math.sin(43 * i) * Math.cos(i * 0.19);
    const foil = color === 0xdeb870;
    const shine = foil ? 0.86 + 0.36 * soft + 0.3 * strip : 0.94 + 0.12 * soft;
    for (let c = 0; c < 3; c++) {
      const reflection = foil
        ? (c === 2 ? 27 : 10) * soft
        : 11 * soft + 4 * strip;
      data[k + c] = Math.max(
        0,
        Math.min(
          255,
          data[k + c] * shine + reflection + grain * (foil ? 4 : 1),
        ),
      );
    }
  }
  return sharp(data, { raw: info }).png().toBuffer();
}

for (const item of originals) {
  const { slug, starter } = item;
  const source = join(root, slug);
  const capture = (view) =>
    join(assets, starterPosters[starter] + "-" + view + ".png");
  const image = (view) => "public" + originalImage(item, view);
  const rear = join(source, "flat-back.png");
  const back = existsSync(rear) ? await proof(rear) : capture("back");
  await sharp(back)
    .resize(1180)
    .webp({ quality: 90, smartSubsample: true })
    .toFile(image("back"));
  if (!item.archive) {
    await sharp(capture("front"))
      .resize(1344)
      .webp({ quality: 92, smartSubsample: true })
      .toFile(image("front"));
    continue;
  }
  if (item.sweep) continue;
  const studio = join(source, "renders", slug + "-front.png"),
    flat = join(source, "flat-front.png");
  const front = existsSync(studio)
    ? await frontRender(studio)
    : existsSync(flat)
      ? await proof(flat)
      : capture("front");
  for (const [view, width] of [
    ["front", 1320],
    ["card", 720],
  ]) {
    await sharp(front)
      .resize({ width, withoutEnlargement: true })
      .webp({
        quality: view === "front" ? 93 : 89,
        smartSubsample: true,
        effort: 5,
      })
      .toFile(image(view));
  }
  const angled = join(source, "renders", slug + "-angled.png");
  await sharp(existsSync(angled) ? angled : capture("webgl"))
    .resize(1440)
    .webp({ quality: 89, smartSubsample: true })
    .toFile(image("angled"));
  const og = marketPath + "/" + slug + "-og.jpg";
  await sharp(await artworkCard(starterPresets[starter]))
    .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
    .toFile("public" + og);
  links[originalPath(item)] = og;
  console.log("Prepared", slug);
}
await writeFile(
  "public/pcb-art/og/trading-card.png",
  await artworkCard(presets[5]),
);
links[marketPath] = links[originalPath(features[0])];
links[badgePath] = "/pcb-art/og/conference-badge.png";
await writeFile(metadata, JSON.stringify(links, null, 2) + "\n");
