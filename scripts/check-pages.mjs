import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";

// Read production output offline so this check cannot send analytics or forms.
// Next 16 adapter builds store prerenders under KIND/<source hash>/$/<file>.
// Index the emitted files once, without recreating Next's private hash algorithm.
const cache = ".next/server/route-cache";
const outputs = new Map();
if (existsSync(cache)) {
  for (const file of readdirSync(cache, { recursive: true })) {
    const [kind, , marker, ...parts] = file.split(sep);
    if (marker !== "$") continue;
    if (
      !(kind === "APP_PAGE" && file.endsWith(".html")) &&
      !(kind === "APP_ROUTE" && file.endsWith(".xml.body"))
    )
      continue;
    const key = parts.join("/");
    assert.ok(!outputs.has(key), "Ambiguous prerender: " + key);
    outputs.set(key, join(cache, file));
  }
}
function read(file) {
  const key = file.replace(/^\//, "");
  const output = outputs.get(key) ?? join(".next/server/app", key);
  assert.ok(
    existsSync(output),
    "Missing prerender in app or route-cache: " + key,
  );
  return readFileSync(output, "utf8");
}
function locations(path) {
  return Array.from(
    read(path + ".body").matchAll(/<loc>([^<]+)<\/loc>/g),
    ([, raw]) => {
      const url = new URL(raw);
      assert.equal(url.origin, "https://shipatoms.com");
      return url.pathname;
    },
  );
}
const maps = locations("/sitemap.xml");
const paths = maps.flatMap(locations);
assert.ok(paths.length);
assert.equal(new Set(paths).size, paths.length, "Duplicate sitemap URL");
// Catch new static pages accidentally omitted from the sitemap and its checks.
const manifest = JSON.parse(
  readFileSync(".next/prerender-manifest.json", "utf8"),
);
const indexed = new Set(paths);
for (const [path, route] of Object.entries(manifest.routes)) {
  if (path.startsWith("/_") || path === "/newsletter/preferences") continue;
  if (route.routeType === "page") {
    assert.ok(
      indexed.has(path),
      path + " needs sitemap coverage or an explicit exclusion",
    );
  }
}
const counts = {};
for (const path of paths) {
  const html = read((path === "/" ? "index" : path) + ".html");
  assert.equal((html.match(/<h1\b/g) || []).length, 1, path);
  if (path === "/" || path === "/platforms") {
    const photos = JSON.parse(readFileSync("data/platform-photos.json", "utf8"));
    for (const [slug, photo] of Object.entries(photos)) {
      const card = html.split('data-platform="' + slug + '"')[1]?.split("</span>")[0];
      assert(card?.includes('src="' + photo.path + '"'), path + " missing " + slug);
      assert(photo.source.startsWith("https://") && readFileSync("public" + photo.path).length);
    }
  }
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, path);
  assert.equal(
    new URL(canonical).href,
    new URL(path, "https://shipatoms.com").href,
    path,
  );
  assert.doesNotMatch(html, /(?:src|href)="\/internal\//, path);
  const kind =
    html.match(
      /class="[^"]*\b(page-hero|detail-intro|nl-cover|note-card)\b/,
    )?.[1] ?? "specialized";
  const dedicated = ["/", "/showcase", "/microduck"].includes(path);
  if (
    !dedicated &&
    path !== "/newsletter" &&
    !path.startsWith("/newsletter/issues/")
  ) {
    assert.ok(
      kind === "page-hero" || kind === "detail-intro",
      path + " needs a shared introduction",
    );
  }
  counts[kind] = (counts[kind] || 0) + 1;
}
assert.match(read("_not-found.html"), /Page not found/);
assert.match(read("_not-found.html"), /<title>Page not found[^<]*<\/title>/);
console.log(maps.length, "sitemaps,", paths.length, "pages", counts);
