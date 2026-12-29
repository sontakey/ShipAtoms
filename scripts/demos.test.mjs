import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { validate } from "./add-x-demo.mjs";
import rows from "../data/x-demos.json" with { type: "json" };

test("X videos have unique posts, exact attribution, valid destinations and local JPEGs", async () => {
  assert.equal(new Set(rows.map((d) => d.postId)).size, rows.length);
  for (const d of rows) {
    assert.deepEqual(validate(d), d);
    const info = await sharp("public" + d.poster).metadata();
    assert.equal(info.format, "jpeg");
    assert.equal(info.height > info.width, d.height > d.width);
  }
  for (const patch of [
    { mediaType: "animated_gif" },
    { videoUrl: undefined },
    { videoFallbackUrl: rows[0].videoUrl },
    { orientation: "portrait" },
    { creatorHandle: "other" },
    { projects: ["missing"] },
    { sourcePosterUrl: "https://example.com/poster" },
  ])
    assert.throws(() => validate({ ...rows[0], ...patch }));
});

const { selectHomeDemos, homeDemos } = await import("../lib/demos.ts");

test("homepage demos are the newest additions, one per project, mixed orientations", () => {
  const latest = rows.map((d) => d.addedAt || d.metricsCapturedAt).sort().at(-1);
  const newest = rows.filter((d) => (d.addedAt || d.metricsCapturedAt) === latest && !d.unavailable);
  for (const d of newest)
    if (!newest.some((o) => o !== d && o.projects.some((p) => d.projects.includes(p))))
      assert.ok(homeDemos.some((h) => h.id === d.id), d.title + " missing from homepage");
  const projects = homeDemos.flatMap((d) => d.projects);
  assert.equal(new Set(projects).size, projects.length);
  assert.equal(homeDemos[0].orientation, "landscape");
  assert.ok(homeDemos.some((d) => d.orientation === "portrait"));

  const base = { projects: [], videoUrl: "v", poster: "p", metricsCapturedAt: "2026-01-01" };
  const sample = [
    { ...base, id: "a", orientation: "landscape", postedAt: "2026-01-05" },
    { ...base, id: "b", orientation: "landscape", postedAt: "2026-01-04" },
    { ...base, id: "c", orientation: "landscape", postedAt: "2026-01-03", unavailable: true },
    { ...base, id: "d", orientation: "landscape", postedAt: "2026-01-02", projects: ["same"] },
    { ...base, id: "e", orientation: "landscape", postedAt: "2026-01-01", projects: ["same"] },
    { ...base, id: "f", orientation: "portrait", postedAt: "2025-12-01" },
    { ...base, id: "g", orientation: "portrait", postedAt: "2025-11-01" },
  ];
  const picked = selectHomeDemos(sample, 4).map((d) => d.id);
  assert.deepEqual(picked, ["a", "b", "f", "g"]);
});
