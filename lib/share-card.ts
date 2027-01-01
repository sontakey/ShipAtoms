import { create, type Font } from "fontkit";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { mark, xml } from "./share-art";
import type { Listing } from "./sharing";

// Serverless hosts may have no system fonts. Outline glyphs before rasterization.
export const mono = create(
  readFileSync(join(process.cwd(), "public/fonts/field-mono.woff2")),
) as Font;
export const bold = create(
  readFileSync(join(process.cwd(), "public/fonts/switzer-700.woff2")),
) as Font;

export function lettering(
  value: string,
  x: number,
  y: number,
  font = mono,
  size = 26,
  width = 740,
) {
  const run = font.layout(value);
  const scale = Math.min(size / font.unitsPerEm, width / run.advanceWidth);
  let cursor = 0;
  const paths = run.glyphs.map((glyph, i) => {
    const pos = run.positions[i];
    const d = glyph.path.toSVG();
    const path = d
      ? `<path transform="translate(${cursor + pos.xOffset} ${pos.yOffset})" d="${d}"/>`
      : "";
    cursor += pos.xAdvance;
    return path;
  });
  return `<g transform="translate(${x} ${y}) scale(${scale} ${-scale})">${paths.join("")}</g>`;
}
export function card(p: Listing) {
  const lines = p.name.match(/.{1,25}/gu) || [];
  const topic = [p.category, p.board].filter(Boolean).join(" / ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<defs><pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M0 48V0H48" fill="none" stroke="#d8ebdf" stroke-width="2"/></pattern></defs>
<rect width="1200" height="630" fill="#f3faf4"/><rect x="800" width="400" height="630" fill="url(#grid)"/>
<g transform="translate(835 150) scale(7.5)">${mark}</g>
<title>${xml(p.name)}</title>
<g fill="#153c31">
${lettering("FEATURED ON SHIPATOMS", 68, 92)}
${lines.map((line, i) => lettering(line, 64, 210 + i * 72, bold, lines.length === 1 ? 78 : 60)).join("")}
${lettering(topic.length > 45 ? topic.slice(0, 42) + "..." : topic, 68, 435)}
<path stroke="#abcbb9" stroke-width="2" d="M68 500H1132"/>
${lettering(p.owner, 68, 566)}
${lettering("shipatoms.com", 930, 566)}</g></svg>`;
}
