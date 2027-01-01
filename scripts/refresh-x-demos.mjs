import { readFile, writeFile, rename } from "node:fs/promises";
import { resolve } from "node:path";

/**
 * Merges fresh X engagement metrics into data/x-demos.json without altering curated fields.
 * Input JSON: array of { postId, likes, reposts?, bookmarks?, views, metricsCapturedAt? }
 * or raw X API v2 post objects with { id, public_metrics: { like_count, retweet_count, bookmark_count, impression_count } }.
 * Usage: node scripts/refresh-x-demos.mjs <metrics.json>
 */
const inputFile = process.argv[2];
if (!inputFile) {
  console.error("Usage: node scripts/refresh-x-demos.mjs <metrics.json>");
  process.exit(1);
}

const demosPath = resolve("data/x-demos.json");
const rows = JSON.parse(await readFile(demosPath, "utf8"));
const updates = JSON.parse(await readFile(resolve(inputFile), "utf8"));
const today = new Date().toISOString().slice(0, 10);

const byId = new Map();
for (const u of [updates].flat()) {
  const id = String(u.postId || u.id || "");
  if (!id) continue;
  const pm = u.public_metrics || {};
  byId.set(id, {
    likes: Number.isFinite(Number(u.likes)) ? Number(u.likes) : Number(pm.like_count ?? 0),
    reposts: Number.isFinite(Number(u.reposts)) ? Number(u.reposts) : Number(pm.retweet_count ?? pm.repost_count ?? 0),
    bookmarks: Number.isFinite(Number(u.bookmarks)) ? Number(u.bookmarks) : Number(pm.bookmark_count ?? 0),
    views: Number.isFinite(Number(u.views)) ? Number(u.views) : Number(pm.impression_count ?? 0),
    metricsCapturedAt: u.metricsCapturedAt || today,
  });
}

let updated = 0;
const nextRows = rows.map((d) => {
  const m = byId.get(d.postId);
  if (!m) return d;
  updated++;
  return {
    ...d,
    likes: Math.max(0, Math.round(m.likes)),
    reposts: Math.max(0, Math.round(m.reposts)),
    bookmarks: Math.max(0, Math.round(m.bookmarks)),
    views: Math.max(d.views || 0, Math.round(m.views)),
    addedAt: d.addedAt || d.metricsCapturedAt,
    metricsCapturedAt: m.metricsCapturedAt,
  };
});

const tmp = demosPath + "." + process.pid + ".tmp";
await writeFile(tmp, JSON.stringify(nextRows, null, 2) + "\n");
await rename(tmp, demosPath);
console.log("Refreshed metrics for", updated, "of", nextRows.length, "clips.");
