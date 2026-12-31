// Package a local review copy of the catalog. Keep the site and the offline
// player on one set of drawing and playback functions.
import { stripTypeScriptTypes } from "node:module";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { tsImport } from "tsx/esm/api";
import { motionErrors } from "../verify-integrity.mjs";

const read = (path) => readFileSync(path, "utf8");
const errors = motionErrors(JSON.parse(read("data/3d-models-registry.json")));
if (errors.length) throw new Error(errors.join("\n"));

const { motionFor } = await tsImport(
  "../../lib/projectMotion.ts",
  import.meta.url,
);
const projects = JSON.parse(read("data/projects.json"));
const data = (mime, bytes) =>
  "data:" + mime + ";base64," + Buffer.from(bytes).toString("base64");
const file = (mime, path) => data(mime, readFileSync(path));
const lineup = [
  "ruvnet--ruview",
  "ahujasid--mcp-for-blender",
  "78--xiaozhi-esp32",
  "keven-crick--esp32-space-observatory",
  "meshtastic--firmware",
  "espressif--esp-sr",
  "pollen-robotics--microduck",
  "orcaslicer--orcaslicer",
  "wled--wled",
  "scottbez1--smartknob",
];
const order = (p) =>
  lineup.includes(p.slug) ? lineup.indexOf(p.slug) : lineup.length;
const library = projects
  .sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name, "en"))
  .map((p) => {
    const { title, description, scene, film } = motionFor(p);
    const base = {
      slug: p.slug,
      repo: p.repo,
      name: p.name,
      title,
      description,
    };
    if (!film) return { ...base, scene };
    const path = "public/motion/" + p.slug + "/";
    return {
      ...base,
      poster: file("image/webp", path + "poster.webp"),
      webm: file("video/webm", path + "product.webm"),
    };
  });
const start = process.argv[2] ?? library[0].slug;
if (!library.some((p) => p.slug === start))
  throw new Error("Unknown project: " + start);

// Use a data URL for the only relative import, so the module also works
// directly from a file URL with no server, network or build directory.
const js = (name) => stripTypeScriptTypes(read("lib/" + name + ".ts"));
const drawing = data("text/javascript", js("motionArt"));
const playback = js("motionPlayback").replace(
  '"./motionArt"',
  JSON.stringify(drawing),
);
const text = read("scripts/motion/gallery.html")
  .replace("SWITZER_FILE", file("font/woff2", "public/fonts/switzer-600.woff2"))
  .replace("PLEX_FILE", file("font/woff2", "public/fonts/field-mono.woff2"))
  .replace(
    "PLEX_LICENSE",
    data("text/plain", read("public/fonts/IBM-Plex-Mono-LICENSE.txt")),
  )
  .replace("PLAYBACK_MODULE", data("text/javascript", playback))
  .replace("CATALOG_DATA", () =>
    JSON.stringify({ library, start }).replaceAll("<", "\\u003c"),
  );
mkdirSync("verification/motion", { recursive: true });
const path = resolve("verification/motion/watch.html");
writeFileSync(path, text);
console.log("Saved", library.length, "project animations to", path);
