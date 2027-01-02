// JPEG product images for Stripe Checkout and order emails, which may not
// render WebP. One per sellable design, on the dark mat used by the cart.
// Records hashes in data/3d-models-registry.json. Safe to rerun.
//
//   node --import tsx scripts/pcb-art-checkout-images.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { designs } from "../lib/checkout/catalog.ts";

mkdirSync("public/pcb-art/checkout", { recursive: true });
const registryPath = "data/3d-models-registry.json";
const raw = readFileSync(registryPath, "utf8");
const registry = JSON.parse(raw);
const entry = registry.find((m) => m.slug === "pcb-art-studio");
for (const d of designs) {
  const out = "public" + d.photo;
  await sharp("public" + d.image)
    .resize({ width: 560, height: 560, fit: "contain", background: "#101614" })
    .extend({ top: 20, bottom: 20, left: 20, right: 20, background: "#101614" })
    .flatten({ background: "#101614" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(out);
  entry.files[d.photo.slice("/pcb-art/".length)] = createHash("sha256")
    .update(readFileSync(out))
    .digest("hex");
}
writeFileSync(registryPath, JSON.stringify(registry, null, 2) + "\n");
console.log("Wrote " + designs.length + " checkout images");
