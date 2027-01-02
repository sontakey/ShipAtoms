import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { strFromU8, unzipSync } from "fflate";
// The footer, font license and bundled polyfill contain plain copyright notices. A variation selector still fails.
const forbidden =
  /[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u20E3]/gu;
const report = { source: 0, html: 0, exports: 0, chunks: 0, hits: [] };
function scan(file, kind, raw = fs.readFileSync(file, "utf8")) {
  const decoded = raw.replace(/&#(x[\da-f]+|\d+);/gi, (_, n) =>
    String.fromCodePoint(
      Math.min(
        0x10ffff,
        parseInt(n.replace(/^x/i, ""), /^x/i.test(n) ? 16 : 10),
      ),
    ),
  );
  const text = file.endsWith("IBM-Plex-Mono-LICENSE.txt")
    ? decoded.replace(/Copyright \u00a9 2017 IBM/, "Copyright 2017 IBM")
    : kind === "chunks"
      ? decoded.replace(
          /\u00a9 2014-2024 Denis Pushkarev/,
          "Copyright 2014-2024 Denis Pushkarev",
        )
      : decoded;
  for (const match of text
    .replace(/\u00a9 ShipAtoms/g, "Copyright ShipAtoms")
    .matchAll(forbidden))
    report.hits.push({ file, point: match[0].codePointAt(0).toString(16) });
  report[kind]++;
}
function walk(dir, built = false) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (
        !["node_modules", ".next", ".cache", ".git", ".vercel"].includes(
          entry.name,
        )
      )
        walk(file, built);
    } else if (built) {
      if (/\.(css|js)$/.test(file) && file.startsWith(".next/static/"))
        scan(file, "chunks");
      if (file.endsWith(".html")) scan(file, "html");
      if (file.endsWith(".body")) scan(file, "exports");
    } else if (file.endsWith("-gerbers.zip")) {
      // Inspect the actual KiCad text and member names, not compressed bytes.
      const files = unzipSync(fs.readFileSync(file));
      assert.ok(Object.keys(files).length, file);
      for (const [name, bytes] of Object.entries(files))
        scan(file + "/" + name, "source", name + "\n" + strFromU8(bytes));
    } else if (
      !/\.(glb|png|webp|avif|jpe?g|woff2?|ttf|tsbuildinfo|ico|pyc|webm|mp4)$/.test(file) &&
      // Packed CAD triangles contain arbitrary bytes, not UTF-8 text.
      !/^public\/models\/bricks\/[a-z0-9-]+\.bin$/.test(file) &&
      // Compiled ESP32 images are binary. The adjacent manifests and licenses are text.
      !/^public\/flash\/firmware\/app-pixels\/app-pixels-[a-z0-9-]+-v\d+\.\d+\.\d+\.bin$/.test(file) &&
      !entry.name.startsWith(".env")
    )
      scan(file, "source");
  }
}
fs.mkdirSync("verification", { recursive: true });
walk(".");
walk(".next/server/app", true);
walk(".next/static/chunks", true);
fs.writeFileSync("verification/unicode.json", JSON.stringify(report, null, 2));
console.log(report);
assert.ok(report.html > 400 && report.exports > 10);
assert.equal(report.hits.length, 0);
