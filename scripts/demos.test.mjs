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
