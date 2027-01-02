// 3:1 order-email banner from the Field Notes mailbox art: most of the
// scene on its own mint gradient, with feathered sides. Rerun safely.
//
//   node scripts/email-banner.mjs
import sharp from "sharp";

const W = 1200, H = 400, SCENE = 560;
const src = "public/images/newsletter/email-mailbox.jpg";
const out = "public/images/newsletter/email-order-banner-v2.jpg";
const scene = await sharp(src).resize({ width: SCENE }).toBuffer({ resolveWithObject: true });
const top = -30; // drop a thin strip of empty sky; the mailbox and robot stay whole
const crop = await sharp(scene.data)
  .extract({ left: 0, top: -top, width: SCENE, height: H })
  .toBuffer();
// Fade the scene's left and right 90 px into the background.
const mask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${SCENE}" height="${H}"><defs><linearGradient id="g">` +
    `<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.16" stop-color="#fff"/>` +
    `<stop offset="0.84" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>` +
    `</linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
);
const faded = await sharp(crop).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
const background = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="rgb(240,246,240)"/><stop offset="1" stop-color="rgb(229,240,231)"/>` +
    `</linearGradient></defs><rect width="100%" height="100%" fill="url(#b)"/></svg>`,
);
await sharp(background)
  .composite([{ input: faded, left: Math.round((W - SCENE) / 2), top: 0 }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(out);
console.log("wrote", out);
