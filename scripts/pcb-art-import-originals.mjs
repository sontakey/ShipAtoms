// Import approved PCB art originals that ship as a front render plus a KiCad
// Gerber ZIP. Writes <slug>-front.webp, <slug>-card.webp and the ZIP into
// public/pcb-art/marketplace and records their SHA-256 in the pcb-art-studio
// entry of data/3d-models-registry.json. Safe to rerun.
//
//   node scripts/pcb-art-import-originals.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import sharp from "sharp";

const home = process.env.HOME;
const sources = {
  "fire-goat-card": join(home, "pcbart-firegoat-final/fire-goat-card"),
  "fire-goat-ornament": join(home, "pcbart-firegoat-final/fire-goat-ornament"),
  "crescent-moon-pagoda": join(home, "pcbart-shaped-five/crescent-moon-pagoda"),
  "ginkgo-leaf-veins": join(home, "pcbart-shaped-five/ginkgo-leaf-veins"),
  "hill-country-ridges": join(home, "pcbart-shaped-five/hill-country-ridges"),
  "koi-lotus-pendant": join(home, "pcbart-shaped-five/koi-lotus-pendant"),
  "texas-bluebonnet-badge": join(home, "pcbart-shaped-five/texas-bluebonnet-badge"),
};
const out = "public/pcb-art/marketplace";

// Renders sit on black. Clear the black that touches the image edge so the
// board keeps its die-cut outline; black mask inside the outline is kept.
async function cutout(file) {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const dark = (i) => Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) < 28;
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const i = stack.pop();
    if (seen[i] || !dark(i)) continue;
    seen[i] = 1;
    data[i * 4 + 3] = 0;
    const x = i % w;
    if (x > 0) stack.push(i - 1);
    if (x < w - 1) stack.push(i + 1);
    if (i >= w) stack.push(i - w);
    if (i < w * (h - 1)) stack.push(i + w);
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 0 });
}
mkdirSync(join(out, "gerbers"), { recursive: true });
for (const [slug, dir] of Object.entries(sources)) {
  const render = join(dir, "renders", slug + "-front.png");
  const zip = join(dir, slug + "-gerbers.zip");
  if (!existsSync(render) || !existsSync(zip))
    throw Error("Missing render or Gerber ZIP for " + slug);
  copyFileSync(zip, join(out, "gerbers", slug + "-gerbers.zip"));
  const image = await cutout(render);
  await image
    .clone()
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(join(out, slug + "-front.webp"));
  await image
    .clone()
    .resize({ width: 640, height: 640, fit: "inside" })
    .webp({ quality: 78, alphaQuality: 90 })
    .toFile(join(out, slug + "-card.webp"));
  const meta = await sharp(join(out, slug + "-card.webp")).metadata();
  const full = await sharp(join(out, slug + "-front.webp")).metadata();
  console.log(slug, "card", meta.width + "x" + meta.height, "front", full.width + "x" + full.height);
}

// Record reviewed hashes so scripts/verify-integrity.mjs accepts the files.
const registryPath = "data/3d-models-registry.json";
const raw = readFileSync(registryPath, "utf8");
const registry = JSON.parse(raw);
const entry = registry.find((m) => m.slug === "pcb-art-studio");
for (const slug of Object.keys(sources))
  for (const name of [
    "marketplace/" + slug + "-front.webp",
    "marketplace/" + slug + "-card.webp",
    "marketplace/gerbers/" + slug + "-gerbers.zip",
  ])
    entry.files[name] = createHash("sha256")
      .update(readFileSync("public/pcb-art/" + name))
      .digest("hex");
const indent = raw.match(/^\[\n( +)/)?.[1]?.length ?? 2;
writeFileSync(registryPath, JSON.stringify(registry, null, indent) + (raw.endsWith("\n") ? "\n" : ""));
console.log("Recorded hashes in " + registryPath);
