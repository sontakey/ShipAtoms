import { hasText, designName } from "./templates";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { bold, lettering, mono } from "../share-card";
import { silkFont } from "./lettering.server";
import { compose, type Artwork } from "./artwork";
import {
  geometry,
  GLASS,
  METAL,
  INK,
  formatName,
  samples,
  slugs,
  type Design,
} from "./design";
import { encodeDesign } from "./share";
import { boardToSpec, surface, studioProjection, finishTint } from "./surface";

const brand = readFileSync(
  join(process.cwd(), "public/brand/shipatoms-mark-128.png"),
);
const photoWidth = 768,
  photoHeight = 600;

// Invert the studio camera for crawlers without WebGL. Intersect each ray with
// the actual CAM plane and its bevel and drill walls. No user markup, fonts
// from the host, or remote images enter the SVG.
async function project(d: Design, art?: Artwork) {
  const b = compose({ design: d, art }, hasText(d) ? silkFont() : undefined);
  const { w, h, thickness, holes } = b;
  const { c, s, z, nx, ny, nz, D, rx, rz, dx, dy, dz, halfWidth, halfHeight } =
    studioProjection(b);
  const [r, g, bl] = finishTint(d.finish);
  const scale = 2,
    width = photoWidth * scale,
    height = photoHeight * scale;
  const pixels = new Uint8ClampedArray(width * height * 4);
  const focal = 0.435 * Math.min(width / halfWidth, height / halfHeight);
  const density = Math.max(
    1,
    Math.min(3, Math.floor(1360 / Math.max(b.W, b.H))),
  );
  const tex = surface(boardToSpec(b), false, density);
  const matte = d.mask === "Matte Black";
  const band = (n: number, radius: number) => 1 / (1 + (n / radius) ** 4);
  for (let j = 0, k = 0; j < height; j++) {
    const v = (j + 0.5 - height / 2) / focal;
    for (let i = 0; i < width; i++, k += 4) {
      const u = (i + 0.5 - width / 2) / focal;
      const vx = -nx + rx * u + dx * v,
        vy = -ny + dy * v,
        vz = -nz + rz * u + dz * v;
      const t = (z - nz * D) / vz;
      const X = nx * D + vx * t,
        Y = ny * D + vy * t;
      const a = X * c + Y * s + w / 2,
        bx = X * s - Y * c + h / 2;
      const edge = b.edge(a, bx);
      let barrel = false,
        cut = false,
        pad = false;
      if (edge < 0) {
        if (edge < -thickness * 1.5) continue;
        const depth = -thickness / vz;
        if (
          b.edge(
            a + (vx * c + vy * s) * depth,
            bx + (vx * s - vy * c) * depth,
          ) < 0
        )
          continue;
        cut = true;
      }
      for (const p of holes) {
        if (
          Math.abs(bx - p.y) > p.r + 0.55 ||
          Math.abs(a - p.x) > p.r + 0.55 + p.slot / 2
        )
          continue;
        const dist = Math.hypot(
          Math.max(0, Math.abs(a - p.x) - p.slot / 2),
          bx - p.y,
        );
        if (p.pad && dist < 0.9) pad = true;
        if (dist >= p.r) continue;
        const depth = -thickness / vz;
        const back = Math.hypot(
          Math.max(
            0,
            Math.abs(a + (vx * c + vy * s) * depth - p.x) - p.slot / 2,
          ),
          bx + (vx * s - vy * c) * depth - p.y,
        );
        if (back < p.r) {
          barrel = true;
          break;
        }
        cut = true;
      }
      if (barrel) continue;
      pixels[k + 3] = 255;
      if (cut) {
        const ply = 9 * Math.sin(edge * 55) + 6 * Math.sin((i + 3 * j) * 1.2);
        pixels[k] = (pad ? r : 153) * 0.74 + ply;
        pixels[k + 1] = (pad ? g : 131) * 0.74 + ply;
        pixels[k + 2] = (pad ? bl : 91) * 0.74 + ply;
        continue;
      }
      const col = Math.min(tex.width - 1, Math.floor(a * 5 * density)),
        row = Math.min(tex.height - 1, Math.floor(bx * 5 * density));
      const q = (col + row * tex.width) * 4;
      const cell =
        b.cells[Math.floor(row / density) * b.W + Math.floor(col / density)];
      const mx = (tex.normal[q] - 127.5) / 127.5,
        my = (tex.normal[q + 1] - 127.5) / 127.5;
      const slope = mx * 0.89 + my * 0.57;
      const stripe = i / width - (0.45 * j) / height + slope;
      const soft = band(stripe - 0.14, 0.163),
        strip = band(stripe - 0.42, 0.044);
      let diffuse = 0.84,
        lit = 5 + 17 * soft + 10 * strip + Math.max(0, slope * 260);
      if (cell === METAL || pad) {
        const shine = band(stripe - 0.33, 0.135) + 0.58 * strip;
        diffuse = 0.63 + 0.18 * soft + 0.21 * shine;
        lit = 9 + 12 * shine + Math.max(0, slope * 227);
      } else if (cell === GLASS) {
        diffuse = d.light ? 1 : 0.95;
        lit = d.light ? 17 : 2;
      } else if (cell === INK) {
        diffuse = 0.87;
        lit = 6 + 7 * soft;
      } else {
        const gloss = matte ? 0.33 : 1;
        lit += gloss * (18 * soft + 12 * strip + 15 * (1 - i / width));
        if (cell === 1) lit += 8;
      }
      if (edge < 0.12) lit += 31;
      pixels[k] = (pad ? r : tex.rgb[q]) * diffuse + lit;
      pixels[k + 1] = (pad ? g : tex.rgb[q + 1]) * diffuse + lit;
      pixels[k + 2] =
        (pad ? bl : tex.rgb[q + 2]) * diffuse +
        lit +
        ((cell === METAL || pad) && r === 255
          ? 14 + 44 * band(stripe - 0.33, 0.14)
          : cell === GLASS && d.light
            ? 28
            : 0);
    }
  }
  const plate = await sharp(Buffer.from(pixels.buffer), {
    raw: { width, height, channels: 4 },
  })
    .resize(photoWidth, photoHeight)
    .png()
    .toBuffer();
  const shadow = await sharp(plate)
    .ensureAlpha()
    .linear([0, 0, 0, 0.47], [14, 36, 27, 0])
    .blur(13)
    .png()
    .toBuffer();
  return sharp({
    create: {
      width: photoWidth,
      height: photoHeight,
      channels: 4,
      background: "#0000",
    },
  })
    .composite([{ input: shadow, left: 3, top: 16 }, { input: plate }])
    .png()
    .toBuffer();
}

const captions: Record<string, [string, string, string]> = {
  studio: ["PCB Art", "Studio", "Turn artwork into real board layers."],
  converter: ["Image to", "PCB art", "Map light and shadow to copper."],
  "guide-pillar": ["PCB art", "guide", "Design with copper, ink and light."],
};
export async function artworkCard(d: Design, art?: Artwork, name?: string) {
  const { w, h, thickness } = geometry(d);
  const preset =
    d.template < 5 && !art && encodeDesign(d) === "v2" + d.template;
  const photo = preset
    ? await sharp(
        join(
          process.cwd(),
          "public/pcb-art/cards",
          slugs[d.template] + ".webp",
        ),
      )
        .resize(photoWidth, photoHeight)
        .png()
        .toBuffer()
    : await project(d, art);
  const heading = name ? captions[name] : undefined;
  const label = designName(d) || (art ? "Custom artwork" : samples[d.sample]);
  const sub = formatName(d);
  const details =
    d.mask + "  /  " + (d.finish === "ENIG Gold" ? "ENIG Gold" : "HASL Silver");
  const text = heading
    ? lettering(heading[0], 57, 267, bold, 96, 389) +
      lettering(heading[1], 57, 355, bold, 96, 389) +
      lettering(heading[2], 62, 415, mono, 19, 381)
    : lettering("PCB ART STUDIO", 62, 202, mono, 19, 380) +
      lettering(
        label.length > 28 ? label.slice(0, 25) + "..." : label,
        57,
        297,
        bold,
        86,
        393,
      ) +
      lettering(sub, 60, 353, bold, 41, 380) +
      lettering("Remix this board in 3D", 62, 415, mono, 19, 380);
  const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs>
     <linearGradient id="paper" x2="100%" y2="100%"><stop stop-color="#eff8ee"/><stop offset="1" stop-color="#dcece3"/></linearGradient>
     <radialGradient id="peach" cx="85%" cy="5%" r="65%"><stop stop-color="#ffe6c4" stop-opacity=".46"/><stop offset="1" stop-color="#f7fbea" stop-opacity="0"/></radialGradient>
     <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#326342" opacity=".17"/></pattern>
    </defs>
    <rect width="1200" height="630" fill="url(#paper)"/>
    <rect width="1200" height="630" fill="url(#peach)"/>
    <rect x="480" width="720" height="630" fill="url(#dots)"/>
    <g fill="#10352b">
      ${lettering("ShipAtoms", 108, 82, bold, 32)}
      ${text}
      <path d="M62 491H407" stroke="#a5c6b4" stroke-width="1.5"/>
      ${lettering(details, 62, 533, mono, 20, 364)}
      ${lettering(w + " x " + h + " x " + thickness.toFixed(1) + " mm", 62, 568, mono, 18)}
    </g>
  </svg>`;
  const logo = await sharp(brand).resize(40).png().toBuffer();
  return sharp(Buffer.from(svg))
    .composite([
      { input: logo, left: 60, top: 50 },
      { input: photo, left: 428, top: 0 },
    ])
    .removeAlpha()
    .png({ compressionLevel: 7 })
    .toBuffer();
}
