import fs from "node:fs";
import sharp from "sharp";
const read = (f) => JSON.parse(fs.readFileSync(f));
const projects = read(process.argv[2] || "data/projects.json");
const path = "data/images.json";
const manifest = fs.existsSync(path) ? read(path) : {};
async function get(url) {
  const target = new URL(url);
  if (
    target.protocol !== "https:" ||
    ![
      "github.com",
      "raw.githubusercontent.com",
      "opengraph.githubassets.com",
      "user-images.githubusercontent.com",
      "private-user-images.githubusercontent.com",
      "repository-images.githubusercontent.com",
    ].includes(target.hostname)
  )
    throw Error("outside image hosts");
  const r = await fetch(url, { signal: AbortSignal.timeout(16000) });
  if (!r.ok || +(r.headers.get("content-length") || 0) > 15000000)
    throw Error("fetch " + r.status);
  return Buffer.from(await r.arrayBuffer());
}
function save() {
  fs.writeFileSync(
    path,
    JSON.stringify(
      Object.fromEntries(Object.entries(manifest).sort()),
      null,
      2,
    ),
  );
}
let n = 0;
async function worker() {
  while (projects.length) {
    const { repo, slug } = projects.shift();
    const file = "public/projects/" + slug + ".webp";
    if (
      manifest[slug] &&
      manifest[slug].kind !== "fallback" &&
      fs.existsSync(file) &&
      !process.env.REFRESH
    )
      continue;
    const candidates = [];
    try {
      const html = (await get("https://github.com/" + repo)).toString();
      const preview = html.match(/property="og:image" content="([^"]+)/)?.[1];
      const article = html.match(/<article[^>]*>(.*?)<\/article>/s)?.[1] || "";
      for (const [, url] of article.matchAll(/<img[^>]*? src="([^"]+)"/g)) {
        if (
          /badge|logo|icon|shields|statistics|\.svg|flag|avatar|sponsor|buymeacoffee|counter|\.gif/i.test(
            url,
          )
        )
          continue;
        const u = new URL(url, "https://github.com/" + repo + "/").href
          .replace(
            "github.com/" + repo + "/blob/",
            "raw.githubusercontent.com/" + repo + "/",
          )
          .replaceAll("&amp;", "&");
        if (/github(usercontent)?\.com\//.test(u))
          candidates.push(["README", u]);
        if (candidates.length >= 3) break;
      }
      if (preview) candidates.push(["OpenGraph", preview]);
    } catch {}
    candidates.push([
      "OpenGraph",
      "https://opengraph.githubassets.com/shipatoms/" + repo,
    ]);
    manifest[slug] = { kind: "fallback", url: "https://github.com/" + repo };
    for (const [kind, url] of candidates) {
      try {
        const img = sharp(await get(url), { limitInputPixels: 50000000 });
        const { width, height, format } = await img.metadata();
        if (
          !width ||
          width < 360 ||
          height < 210 ||
          width / height > 2.6 ||
          width / height < 0.58 ||
          format === "svg"
        )
          continue;
        await img
          .resize(880, 800, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82 })
          .toFile(file);
        manifest[slug] = { kind, url: url.split("?")[0] };
        break;
      } catch {}
    }
    if (++n % 10 === 0) {
      save();
      console.log(n, projects.length);
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
save();
console.log(Object.keys(manifest).length, "assets");
