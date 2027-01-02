import { createRequire } from "node:module";
import { readFile, writeFile, rename } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { z } from "zod";
import "tsx/cjs";
const require = createRequire(import.meta.url);
const { index } = require("../lib/index.ts");
const { categoryResource, projectResource } = require("../lib/demos.ts");
const label = z.string().trim().min(1);
const number = z.number().int().nonnegative();
const tags = z.array(label).transform((values) => [...new Set(values)]);
const mp4 = z
  .url({ protocol: /^https$/, hostname: /^video\.twimg\.com$/ })
  .refine((url) => new URL(url).pathname.endsWith(".mp4"));
const schema = z.strictObject({
  postId: z.string().regex(/^\d+$/),
  creatorHandle: z.string().regex(/^\w{1,15}$/),
  creatorName: label,
  creatorAvatarUrl: z.url({
    protocol: /^https$/,
    hostname: /^pbs\.twimg\.com$/,
  }).or(z.literal("https://abs.twimg.com/sticky/default_profile_images/default_profile_normal.png")),
  sourcePosterUrl: z.url({
    protocol: /^https$/,
    hostname: /^pbs\.twimg\.com$/,
  }),
  videoUrl: mp4,
  videoFallbackUrl: mp4,
  videoHdUrl: mp4.optional(),
  orientation: z.enum(["portrait", "landscape", "square"]).optional(),
  mediaType: z.literal("video"),
  title: label,
  summary: label,
  detail: label.optional(),
  durationSec: number.positive(),
  width: number.positive(),
  height: number.positive(),
  likes: number,
  reposts: number.optional(),
  bookmarks: number.optional(),
  views: number,
  postedAt: z.iso.datetime(),
  metricsCapturedAt: z.iso.date(),
  featured: z.boolean().default(false),
  addedAt: z.iso.date().optional(),
  unavailable: z.boolean().optional(),
  projects: tags,
  categories: tags,
  platforms: tags,
  id: label.optional(),
  url: label.optional(),
  creatorUrl: label.optional(),
  poster: label.optional(),
});
const localPhoto = z.string().regex(/^[/]demos[/][0-9]+(?:-[0-9]+)?[.](?:jpg|webp)$/);
const photoSchema = schema.extend({
  mediaType: z.literal("photo"),
  videoUrl: z.never().optional(),
  videoFallbackUrl: z.never().optional(),
  videoHdUrl: z.never().optional(),
  durationSec: z.literal(0),
  poster: localPhoto,
  photos: z.array(z.strictObject({
    src: localPhoto,
    webp: localPhoto,
    alt: label,
    width: number.positive(),
    height: number.positive(),
  })).min(1),
});
export function validate(input) {
  const d = input?.mediaType === "photo" ? photoSchema.parse(input) : schema.parse(input);
  const creatorUrl = "https://x.com/" + d.creatorHandle;
  if (d.mediaType !== "photo" && d.videoUrl === d.videoFallbackUrl)
    throw Error("Choose a distinct fallback");
  const fields = {
    orientation:
      d.width === d.height
        ? "square"
        : d.width > d.height
          ? "landscape"
          : "portrait",
    id: "x-" + d.postId,
    creatorUrl,
    url: creatorUrl + "/status/" + d.postId,
    poster: d.poster && d.poster.startsWith("https://pbs.twimg.com/") ? d.poster : "/demos/" + d.postId + ".jpg",
  };
  for (const [key, value] of Object.entries(fields))
    if (d[key] !== undefined && d[key] !== value)
      throw Error("Inconsistent " + key);
  d.projects.forEach(projectResource);
  d.categories.forEach(categoryResource);
  for (const k of d.platforms)
    if (!index.has("/platforms/" + k)) throw Error("Unknown platform " + k);
  return { ...d, ...fields };
}
async function save(path, bytes) {
  const temp = path + "." + process.pid + ".tmp";
  await writeFile(temp, bytes);
  await rename(temp, path);
}
async function run(file) {
  const path = "data/x-demos.json";
  const rows = JSON.parse(await readFile(path, "utf8"));
  const byId = new Map(rows.map((d) => [d.postId, d]));
  const data = JSON.parse(await readFile(file, "utf8"));
  for (const d of [data].flat().map(validate)) {
    for (const url of new Set(
      [d.videoUrl, d.videoFallbackUrl, d.videoHdUrl].filter(Boolean),
    )) {
      const response = await fetch(url, {
        redirect: "error",
        headers: { Range: "bytes=0-1023" },
        signal: AbortSignal.timeout(20000),
      });
      await response.body?.cancel();
      if (
        !response.ok ||
        !response.headers.get("content-type")?.startsWith("video/mp4")
      )
        throw Error("Invalid MP4 " + response.status + " " + url);
    }
    if (d.poster.startsWith("https://pbs.twimg.com/")) {
      const pRes = await fetch(d.poster, { method: "HEAD", redirect: "error", signal: AbortSignal.timeout(20000) });
      if (!pRes.ok || !pRes.headers.get("content-type")?.startsWith("image/"))
        throw Error("Remote poster fetch failed " + pRes.status);
      byId.set(d.postId, d);
      continue;
    }
    const poster = "public" + d.poster;
    if (d.mediaType === "photo") {
      for (const photo of d.photos) {
        await readFile("public" + photo.src);
        await readFile("public" + photo.webp);
      }
      byId.set(d.postId, {
        ...byId.get(d.postId),
        ...d,
        addedAt: byId.get(d.postId)?.addedAt || d.addedAt || new Date().toISOString().slice(0, 10),
      });
      continue;
    }
    const cached = await readFile(poster).catch(() => null);
    if (!cached || byId.get(d.postId)?.sourcePosterUrl !== d.sourcePosterUrl) {
      const response = await fetch(d.sourcePosterUrl, {
        redirect: "error",
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw Error("Poster fetch failed " + response.status);
      const image = sharp(Buffer.from(await response.arrayBuffer()), {
        limitInputPixels: 25000000,
      });
      const { format } = await image.metadata();
      if (!["jpeg", "webp", "png"].includes(format))
        throw Error("Invalid poster");
      const buf = await image
        .resize({ width: 1280, withoutEnlargement: true })
        .jpeg({ quality: 88 })
        .toBuffer();
      await save(poster, buf);
      const webpPoster = poster.replace(/\.jpg$/, ".webp");
      await save(
        webpPoster,
        await sharp(buf)
          .resize({ width: 720, height: 1280, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 76, effort: 5 })
          .toBuffer(),
      );
    }
    const previous = byId.get(d.postId);
    // Keep the day a demo first joined, so homepage freshness stays stable on re-ingest.
    const addedAt =
      previous?.addedAt ||
      previous?.metricsCapturedAt ||
      d.addedAt ||
      new Date().toISOString().slice(0, 10);
    byId.set(d.postId, { ...previous, ...d, addedAt });
  }
  const result = [...byId.values()];
  if (JSON.stringify(rows) !== JSON.stringify(result))
    await save(path, JSON.stringify(result, null, 2) + "\n");
  console.log(result.length + " unique video posts");
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await run(process.argv[2]);
