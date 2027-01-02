// Audit the front copper of every PCB art Gerber ZIP sold or offered for
// download. It rasterizes F_Cu, then measures copper
// narrower than 0.127 mm (morphological opening) and gaps narrower than
// 0.127 mm (closing). See PX and DISK_PX for the resolution. It also reads the KiCad DRC report when one is supplied.
//
//   node scripts/pcb-art-gerber-audit.mjs            print the table
//   node scripts/pcb-art-gerber-audit.mjs --write    also write data/pcb-art-gerber-audit.json
//
// Sources: served ZIPs in public/pcb-art/marketplace/gerbers and the reports
// next to each original in the asset folders listed below. Rerunning is safe.
import { readFileSync, existsSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, basename } from "node:path";
import { unzipSync } from "fflate";
import sharp from "sharp";

const home = process.env.HOME;
const served = "public/pcb-art/marketplace/gerbers";
const reportDirs = [
  join(home, "pcbart-zodiac-final"),
  join(home, "pcbart-firegoat-final"),
  join(home, "pcbart-shaped-five"),
  join(home, "pcbart-landmarks-assets"),
];
// Default 0.0127 mm per pixel: 0.127 mm is 10 pixels. The test disk is one
// pixel narrower (0.1143 mm) so edge rounding on a line drawn at exactly
// 0.127 mm never counts as a sliver.
const PX = Number(process.env.AUDIT_PX || 0.0127);
const DISK_PX = Math.round(MIN_MM() / PX) - 1;
function MIN_MM() { return 0.127; }
const MIN = 0.127;
// A failure is a thin piece or gap of 0.01 mm2 or more. Smaller pieces are
// rasterization steps at polygon corners: on boards with a clean KiCad DRC
// the largest is 0.0066 mm2, while a real sliver on Mount Fuji is 0.08 mm2.
const SIGNIFICANT_MM2 = 0.01;

function parseRegions(text) {
  const fs = text.match(/%FSLAX(\d)(\d)Y(\d)(\d)\*%/);
  const dec = fs ? Number(fs[2]) : 6;
  const scale = 10 ** dec;
  if (!/%MOMM\*%/.test(text)) throw Error("Only millimetre Gerbers are supported");
  if (/G0[23]\*|G75\*/.test(text)) throw Error("Arcs are not supported by this audit");
  if (/%LPC\*%/.test(text)) throw Error("Clear polarity is not supported by this audit");
  const regions = [];
  let current = null;
  let x = 0,
    y = 0;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("G36")) {
      current = [];
      continue;
    }
    if (line.startsWith("G37")) {
      if (current?.length) regions.push(current);
      current = null;
      continue;
    }
    const m = line.match(/^(?:X(-?\d+))?(?:Y(-?\d+))?D0([12])\*$/);
    if (!m) continue;
    if (m[1] != null) x = Number(m[1]) / scale;
    if (m[2] != null) y = Number(m[2]) / scale;
    if (!current) {
      if (m[3] === "1") throw Error("Copper draws outside regions are not supported");
      continue;
    }
    if (m[3] === "2") {
      if (current.length) current.push(null);
      current.push([x, y]);
    } else current.push([x, y]);
  }
  return regions;
}

async function rasterize(regions) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const r of regions)
    for (const p of r) {
      if (!p) continue;
      minX = Math.min(minX, p[0]);
      maxX = Math.max(maxX, p[0]);
      minY = Math.min(minY, p[1]);
      maxY = Math.max(maxY, p[1]);
    }
  const pad = 1;
  const w = Math.ceil((maxX - minX + 2 * pad) / PX);
  const h = Math.ceil((maxY - minY + 2 * pad) / PX);
  const tx = (v) => ((v - minX + pad) / PX).toFixed(2);
  const ty = (v) => ((maxY + pad - v) / PX).toFixed(2);
  const paths = regions.map((r) => {
    let d = "",
      move = true;
    for (const p of r) {
      if (!p) {
        d += "Z";
        move = true;
        continue;
      }
      d += (move ? "M" : "L") + tx(p[0]) + " " + ty(p[1]);
      move = false;
    }
    return '<path d="' + d + 'Z"/>';
  });
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    '" height="' +
    h +
    '"><rect width="100%" height="100%" fill="#000"/><g fill="#fff" fill-rule="evenodd">' +
    paths.join("") +
    "</g></svg>";
  const { data, info } = await sharp(Buffer.from(svg), {
    limitInputPixels: false,
    unlimited: true,
  })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const ch = info.channels;
  const img = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) img[i] = data[i * ch] >= 128 ? 1 : 0;
  return { img, w, h };
}

// Disk of DISK_PX pixels across. An even size is centered half a pixel off.
const disk = [];
{
  const r = DISK_PX / 2;
  const lo = -Math.floor((DISK_PX - 1) / 2);
  for (let dy = lo; dy < lo + DISK_PX; dy++)
    for (let dx = lo; dx < lo + DISK_PX; dx++) {
      const cx = dx - lo + 0.5 - r,
        cy = dy - lo + 0.5 - r;
      if (cx * cx + cy * cy <= r * r) disk.push([dx, dy]);
    }
}

function morph(src, w, h, erode) {
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = erode ? 1 : 0;
      for (const [dx, dy] of disk) {
        const xx = x + dx,
          yy = y + dy;
        const s = xx < 0 || yy < 0 || xx >= w || yy >= h ? 0 : src[yy * w + xx];
        if (erode ? !s : s) {
          v = erode ? 0 : 1;
          break;
        }
      }
      out[y * w + x] = v;
    }
  return out;
}

function pieces(mask, w, h) {
  const seen = new Uint8Array(w * h);
  const sizes = [];
  const stack = [];
  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || seen[i]) continue;
    let n = 0;
    stack.push(i);
    seen[i] = 1;
    while (stack.length) {
      const j = stack.pop();
      n++;
      const x = j % w,
        y = (j / w) | 0;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]) {
        const xx = x + dx,
          yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const k = yy * w + xx;
        if (mask[k] && !seen[k]) {
          seen[k] = 1;
          stack.push(k);
        }
      }
    }
    sizes.push(n * PX * PX);
  }
  return sizes;
}

function summarize(sizes) {
  const big = sizes.filter((a) => a >= SIGNIFICANT_MM2);
  return {
    pieces: sizes.length,
    significant_pieces: big.length,
    significant_area_mm2: Math.round(big.reduce((a, b) => a + b, 0) * 10000) / 10000,
    largest_mm2: Math.round(Math.max(0, ...sizes) * 10000) / 10000,
  };
}

function findReport(slug) {
  for (const dir of reportDirs) {
    const d = join(dir, slug);
    if (!existsSync(d)) continue;
    const drcPath = join(d, "drc-report.json");
    if (!existsSync(drcPath)) return { dir: d, drc: null };
    const drc = JSON.parse(readFileSync(drcPath, "utf8"));
    return {
      dir: d,
      drc: {
        violations: drc.violations.length,
        unconnected: drc.unconnected_items.length,
        kicad: drc.kicad_version,
        date: drc.date,
      },
    };
  }
  return { dir: null, drc: null };
}

export async function auditZip(zipPath, slug) {
  const buf = readFileSync(zipPath);
  const files = unzipSync(new Uint8Array(buf));
  const name = Object.keys(files).find((f) => /F_Cu\.gtl$/.test(f));
  if (!name) throw Error("No F_Cu layer in " + zipPath);
  const regions = parseRegions(Buffer.from(files[name]).toString("utf8"));
  const { img, w, h } = await rasterize(regions);
  const opened = morph(morph(img, w, h, true), w, h, false);
  const closed = morph(morph(img, w, h, false), w, h, true);
  const thin = new Uint8Array(w * h);
  const gaps = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    thin[i] = img[i] && !opened[i] ? 1 : 0;
    gaps[i] = closed[i] && !img[i] ? 1 : 0;
  }
  const report = findReport(slug);
  const result = {
    slug,
    zip: zipPath,
    sha256: createHash("sha256").update(buf).digest("hex"),
    layers: Object.keys(files).length,
    thin_copper: summarize(pieces(thin, w, h)),
    narrow_gaps: summarize(pieces(gaps, w, h)),
    drc: report.drc,
  };
  const reasons = [];
  if (!result.drc) reasons.push("No KiCad DRC report");
  else if (result.drc.violations || result.drc.unconnected)
    reasons.push(result.drc.violations + " DRC violations");
  if (result.thin_copper.significant_pieces)
    reasons.push(result.thin_copper.significant_pieces + " copper slivers under " + MIN + " mm");
  if (result.narrow_gaps.significant_pieces)
    reasons.push(result.narrow_gaps.significant_pieces + " gaps under " + MIN + " mm");
  result.sellable = reasons.length === 0;
  result.reasons = reasons;
  return result;
}

async function main() {
  const write = process.argv.includes("--write");
  const zips = readdirSync(served)
    .filter((f) => f.endsWith("-gerbers.zip"))
    .sort();
  const results = [];
  for (const f of zips) {
    const slug = basename(f, "-gerbers.zip");
    const r = await auditZip(join(served, f), slug);
    results.push(r);
    console.log(
      [
        slug.padEnd(30),
        (r.drc ? r.drc.violations + " DRC" : "no DRC").padEnd(8),
        ("thin " + r.thin_copper.significant_pieces).padEnd(10),
        ("gaps " + r.narrow_gaps.significant_pieces).padEnd(10),
        r.sellable ? "SELLABLE" : "BLOCKED: " + r.reasons.join("; "),
      ].join(" "),
    );
  }
  if (write) {
    const out = {
      checked: new Date().toISOString().slice(0, 10),
      method:
        "F_Cu rasterized at 0.0254 mm/px; opening and closing with a 0.127 mm disk; pieces >= " +
        SIGNIFICANT_MM2 +
        " mm2 fail; KiCad DRC report required",
      boards: Object.fromEntries(
        results.map(({ slug, zip, ...r }) => [slug, r]),
      ),
    };
    writeFileSync("data/pcb-art-gerber-audit.json", JSON.stringify(out, null, 2) + "\n");
    console.log("Wrote data/pcb-art-gerber-audit.json");
  }
}
if (import.meta.url === "file://" + process.argv[1]) await main();
