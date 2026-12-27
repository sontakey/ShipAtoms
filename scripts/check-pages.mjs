import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Read production output offline so this check cannot send analytics or forms.
const read = (file) => readFileSync(join(".next/server/app", file), "utf8");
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
for (const path of Object.keys(manifest.routes)) {
  if (path.startsWith("/_") || path === "/newsletter/preferences") continue;
  if (existsSync(join(".next/server/app", path + ".html"))) {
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
  if (!dedicated && !path.startsWith("/newsletter")) {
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
