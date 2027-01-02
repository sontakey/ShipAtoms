// Render the header lockup (public/brand/shipatoms-ink.svg) to PNG in
// Chromium, which honors the embedded Switzer font, for email and Stripe.
//
//   node scripts/brand-lockup-png.mjs
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const svg = readFileSync("public/brand/shipatoms-ink.svg", "utf8");
const [, , vw, vh] = svg.match(/viewBox="([\d. ]+)"/)[1].split(" ").map(Number);
const browser = await chromium.launch();
async function render(height, out) {
  const width = Math.round((vw / vh) * height);
  const page = await browser.newPage({ viewport: { width, height } });
  const data = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
  await page.setContent(`<html><body style="margin:0;background:transparent"><img src="${data}" width="${width}" height="${height}" style="display:block"></body></html>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: out, omitBackground: true });
  await page.close();
  return width;
}
// Email header: shown at 175 x 38, rendered at 2x.
await render(76, "public/brand/email-lockup.png");
// Stripe logo: high resolution lockup.
const w = await render(184, "public/brand/stripe-logo.png");
// Stripe icon: the voxel mark from the same lockup, square, padded.
const mark = await sharp("public/brand/stripe-logo.png").extract({ left: 0, top: 0, width: 184, height: 184 }).toBuffer();
await sharp({ create: { width: 256, height: 256, channels: 4, background: { r: 248, g: 250, b: 248, alpha: 1 } } })
  .composite([{ input: mark, left: 36, top: 36 }])
  .png()
  .toFile("public/brand/stripe-icon.png");
await browser.close();
console.log("lockup", w + "x184");
