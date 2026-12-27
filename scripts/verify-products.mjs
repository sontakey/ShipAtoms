import sharp from "sharp";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const load = (name) => JSON.parse(readFileSync("data/" + name + ".json"));
const boards = load("products"),
  repos = load("software"),
  projects = load("projects");
const hashes = new Set(),
  pixels = new Set();
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
assert(boards.length >= 100 && repos.length >= 100);
for (const rows of [boards, repos])
  assert.equal(new Set(rows.map((r) => r.slug)).size, rows.length);
assert.equal(readdirSync("public/products").length, boards.length);
for (const p of boards) {
  const file = "public/products/" + p.slug + ".webp",
    bytes = readFileSync(file),
    img = sharp(bytes, { failOn: "warning" }),
    meta = await img.metadata();
  assert.equal(p.image.path, "/" + file.slice(7));
  assert.equal(
    hash(bytes),
    p.image.sha256,
    "Changed since photo review: " + file,
  );
  assert.equal(meta.format, "webp", file);
  assert(
    meta.width >= 200 &&
      meta.height >= 100 &&
      meta.width === p.image.width &&
      meta.height === p.image.height,
    file,
  );
  const raw = await img.clone().removeAlpha().raw().toBuffer();
  const stats = await img.stats();
  assert(stats.entropy > 1 && stats.channels.some((c) => c.stdev > 10), file);
  for (const [seen, digest] of [
    [hashes, hash(bytes)],
    [pixels, hash(raw)],
  ]) {
    assert(!seen.has(digest), "Duplicate " + file);
    seen.add(digest);
  }
  for (const k of ["sourceUrl", "author", "license", "alt", "verifiedDate"])
    assert(p.image[k], p.slug + " " + k);
  assert(p.relatedProjects.length);
  assert(p.compatibleSoftware.length);
  for (const id of p.compatibleSoftware)
    assert(
      repos.some((r) => r.slug === id && r.compatibleHardware.includes(p.slug)),
      p.slug + " " + id,
    );
  for (const id of p.relatedProjects)
    assert(
      projects.some((r) => r.slug === id),
      id,
    );
}
assert.equal(
  new Set(repos.map((r) => r.repo.toLowerCase())).size,
  repos.length,
);
for (const r of repos) {
  assert(r.compatibleHardware.length);
  for (const id of r.compatibleHardware)
    assert(
      boards.some(
        (p) => p.slug === id && p.compatibleSoftware.includes(r.slug),
      ),
      id,
    );
  assert.equal(
    r.projectSlug,
    projects.find((p) => p.repo.toLowerCase() === r.repo.toLowerCase())?.slug ??
      null,
    r.repo,
  );
}
console.log(
  hashes.size,
  "unique WebPs,",
  repos.length,
  "repositories. All product relationships verified.",
);
