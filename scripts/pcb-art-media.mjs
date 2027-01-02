// node --import tsx scripts/pcb-art-media.mjs <directory of approved KiCad exports>
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import {
  originals,
  marketPath,
  originalImage,
  originalMovie,
  originalZip,
} from "../lib/pcb-art-studio/originals.ts";

const root = process.argv[2];
if (!root)
  throw Error("Pass the source folder with one subfolder per landmark.");
await mkdir("public" + marketPath + "/gerbers", { recursive: true });
for (const item of originals) {
  if (!item.archive) continue;
  const source = join(root, item.slug, item.slug + "-");
  const bytes = await readFile(source + "gerbers.zip");
  if (createHash("sha256").update(bytes).digest("hex") !== item.archive.sha256)
    throw Error("Unreviewed archive for " + item.name);
  await writeFile("public" + originalZip(item), bytes);

  // The orthographic PNGs have a black (0 or 1 per channel) surround.
  // Preserve the rendered silhouette, including all chamfers and foil.
  const { data, info } = await sharp(source + "front.png")
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4)
    if (Math.max(data[i], data[i + 1], data[i + 2]) <= 1) data[i + 3] = 0;
  const cutout = await sharp(data, { raw: info })
    .trim({ threshold: 1 })
    .png()
    .toBuffer();
  for (const [view, width] of [
    ["front", 1320],
    ["card", 720],
  ]) {
    await sharp(cutout)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 91, effort: 5, smartSubsample: true })
      .toFile("public" + originalImage(item, view));
  }
  await sharp(source + "angled.png")
    .resize(1600)
    .webp({ quality: 88, smartSubsample: true })
    .toFile("public" + originalImage(item, "angled"));
  await sharp(source + "angled.png")
    .resize(1200, 630, { fit: "cover" })
    .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
    .toFile("public" + marketPath + "/" + item.slug + "-og.jpg");
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    source + "light-sweep.mp4",
    "-map",
    "0:v:0",
    "-an",
    "-map_metadata",
    "-1",
    "-vf",
    "scale=832:-2:flags=lanczos",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-preset",
    "slow",
    "-crf",
    "23",
    "-movflags",
    "+faststart",
    "public" + originalMovie(item),
  ]);
}
