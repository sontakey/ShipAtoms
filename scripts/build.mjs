import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fingerprint, revision } from "./revisions.mjs";

const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: "inherit" });
const load = file => JSON.parse(readFileSync(file, "utf8"));
const dates = load("data/page-dates.json");
const hashes = load("data/page-hashes.json");
const next = {};
run("next", "build");
const { read } = await import("./prerenders.mjs");
const locations = path => Array.from(read(path + ".body").matchAll(/<loc>([^<]+)<\/loc>/g),
  ([, url]) => new URL(url).pathname);
const paths = locations("/sitemap.xml").flatMap(locations).sort();
// A content change is dated on its first rendered build, never on every build.
// Keep both files in source control so fresh deployments inherit the baseline.
const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" }).format(new Date());
let rebuild = false;
for (const path of paths) {
  if (path === "/new/feed.xml") continue;
  const html = read((path === "/" ? "index" : path) + ".html");
  const meta = key => html.match(new RegExp('property="article:' + key + '_time" content="([^"]+)"'))?.[1];
  const published = meta("published") ?? dates[path]?.[0];
  const modified = meta("modified") ?? dates[path]?.[1];
  if (!published || !modified) continue;
  next[path] = fingerprint(html);
  const updated = revision(hashes[path], next[path], modified, day);
  dates[path] = [published, updated];
  if (updated !== modified) rebuild = true;
}
for (const section of ["projects", "research", "products"]) {
  const prefix = "/" + section + "/";
  const latest = Object.keys(next).filter(path => path.startsWith(prefix))
    .map(path => dates[path][1]).sort().at(-1);
  if (latest) dates[prefix + "*"] = [latest, latest];
}
const lines = Object.entries(dates).map(([key, pair]) =>
  "  " + JSON.stringify(key) + ": " + JSON.stringify(pair).replace('","', '", "'));
writeFileSync("data/page-dates.json", "{\n" + lines.join(",\n") + "\n}\n");
if (rebuild) {
  run("next", "build");
  // Adapter output paths can change between passes.
  const second = await import("./prerenders.mjs?second");
  for (const [path, hash] of Object.entries(next))
    if (fingerprint(second.read(path + ".html")) !== hash)
      throw Error("Unstable rendered content: " + path);
}
run(process.execPath, "scripts/check-pages.mjs", "--pillars", "--revisions");
writeFileSync("data/page-hashes.json", JSON.stringify(next, null, 2) + "\n");
