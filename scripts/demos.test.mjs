import { existsSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { validate } from "./add-x-demo.mjs";
import rows from "../data/x-demos.json" with { type: "json" };

test("X videos have unique posts, exact attribution, valid destinations and verified posters", async () => {
  assert.equal(new Set(rows.map((d) => d.postId)).size, rows.length);
  for (const d of rows) {
    assert.deepEqual(validate(d), d);
    if (d.poster.startsWith("/demos/")) {
      const info = await sharp("public" + d.poster).metadata();
      assert.equal(info.format, "jpeg");
      assert.equal(info.height > info.width, d.height > d.width);
    } else {
      assert.match(d.poster, /^https:\/\/pbs\.twimg\.com\/.*format=webp/);
    }
  }
  for (const patch of [
    { mediaType: "animated_gif" },
    { videoUrl: undefined },
    { videoFallbackUrl: rows[0].videoUrl },
    { orientation: "portrait" },
    { creatorHandle: "other" },
    { projects: ["missing"] },
    { creatorAvatarUrl: "https://abs.twimg.com/other.png" },
    { sourcePosterUrl: "https://example.com/poster" },
  ])
    assert.throws(() => validate({ ...rows[0], ...patch }));
});

const { selectHomeDemos, homeDemos } = await import("../lib/demos.ts");

test("homepage demos are the newest additions, one per project, mixed orientations", () => {
  const curated = rows.filter((d) => d.poster.startsWith("/demos/"));
  const latest = curated.map((d) => d.addedAt || d.metricsCapturedAt).sort().at(-1);
  const newest = curated.filter((d) => (d.addedAt || d.metricsCapturedAt) === latest && !d.unavailable);
  for (const d of newest)
    if (d.projects.length > 0 && !newest.some((o) => o !== d && o.projects.some((p) => d.projects.includes(p))))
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

const {
  getStaticReels,
  getReelsPage,
  sortReels,
  reelHotScore,
  reelPopularityScore,
  isNewToday,
  reelSeoTitle,
  reelSeoDescription,
  reelVideoSchema,
} = await import("../lib/reels.ts");

test("reels feed includes every active demo with valid SEO, schema, posters, ranking and pagination", () => {
  const now = Date.parse("2026-12-31T18:00:00Z");
  const reels = getStaticReels(now);
  const active = rows.filter((d) => !d.unavailable && (d.videoUrl || d.mediaType === "photo") && d.poster);
  assert.equal(reels.length, active.length);
  for (const r of reels) {
    const title = reelSeoTitle(r);
    const desc = reelSeoDescription(r);
    assert.ok(title.length >= 15 && title.length <= 60, "title length " + r.id + ": " + title);
    assert.ok(desc.length >= 110 && desc.length <= 158, "desc length " + r.id + ": " + desc);
    if (r.posterWebp.startsWith("/demos/")) {
      assert.ok(existsSync("public" + r.posterWebp), "missing webp poster " + r.posterWebp);
    } else {
      assert.match(r.posterWebp, /^https:\/\/pbs\.twimg\.com\/.*format=webp/);
    }
    const schema = reelVideoSchema(r, "/reels/" + r.id);
    assert.equal(schema["@graph"][1]["@type"], r.photos?.length ? "ImageObject" : "VideoObject");
    for (const photo of r.photos ?? []) {
      assert.ok(existsSync("public" + photo.src), "missing photo " + photo.src);
      assert.ok(existsSync("public" + photo.webp), "missing photo " + photo.webp);
    }
    assert.equal(schema["@graph"][1].creator.alternateName, "@" + r.creatorHandle);
  }

  // Ranking checks
  const newest = sortReels(reels, "newest", now);
  assert.ok(newest[0].postedAt >= newest[1].postedAt);
  const popular = sortReels(reels, "popular", now);
  assert.ok(reelPopularityScore(popular[0]) >= reelPopularityScore(popular[1]));
  const hot = sortReels(reels, "hot", now);
  assert.ok(reelHotScore(hot[0], now) >= reelHotScore(hot[1], now));

  // Cursor pagination checks
  const p1 = getReelsPage(reels, { sort: "hot", cursor: 0, limit: 12, nowMs: now });
  const p2 = getReelsPage(reels, { sort: "hot", cursor: p1.nextCursor ?? 0, limit: 24, nowMs: now });
  assert.equal(p1.items.length, 12);
  assert.equal(p1.nextCursor, 12);
  assert.equal(p2.items.length, Math.min(24, reels.length - 12));
  assert.notEqual(p1.items[0].id, p2.items[0].id);

  assert.equal(
    isNewToday({ postedAt: "2026-12-31T12:00:00Z" }, now),
    true,
  );
  assert.equal(
    isNewToday({ postedAt: "2026-12-20T12:00:00Z", addedAt: "2026-12-20" }, now),
    false,
  );
});
