import fs from "node:fs";
import sharp from "sharp";
import assert from "node:assert/strict";
const read = (f) => JSON.parse(fs.readFileSync(f));
const projects = read("data/projects.json"),
  images = read("data/images.json"),
  snapshots = read("data/captures.json");
const audit = {
  images: {},
  logos: [],
  snapshots: { real: [], blocked: {} },
  broken: [],
  pages: 0,
  types: {},
  links: 0,
  sections: {},
  endpoints: {},
  errors: [],
};
const root = process.env.BASE || "http://127.0.0.1:3328";
const tested = new Set();
async function image(url) {
  if (tested.has(url)) return;
  tested.add(url);
  try {
    const file = url === "/icon.svg" ? "app/icon.svg" : "public" + url;
    await sharp(file).resize(12).png().toBuffer();
  } catch {
    audit.broken.push(url);
  }
}
for (const p of projects) {
  if (fs.existsSync("public/platforms/" + p.slug + ".svg")) {
    (audit.images.platform ??= []).push(p.slug);
    await image("/platforms/" + p.slug + ".svg");
    continue;
  }
  const img = images[p.slug];
  (audit.images[img.kind] ??= []).push(p.slug);
  await image(
    img.kind === "fallback" ? "/silicon.webp" : "/projects/" + p.slug + ".webp",
  );
}
for (const [name, record] of Object.entries(snapshots))
  if (record.error) audit.snapshots.blocked[name] = record.error;
  else {
    await image("/snapshots/" + name + ".webp");
    audit.snapshots.real.push(name);
  }
for (const f of fs
  .readdirSync("public/logos")
  .filter((f) => f.endsWith(".svg"))) {
  audit.logos.push(f);
  await image("/logos/" + f);
}
for (const f of [
  "silicon.webp",
  "body.webp",
  "insert.webp",
  "board-0.webp",
  "board-1.webp",
  "board-2.webp",
  "layers.webp",
  "brand/shipatoms-mark.svg",
  "brand/shipatoms-lockup.svg",
  "opengraph-image.png",
])
  await image("/" + f);
async function readPage(url) {
  const r = await fetch(root + url, { redirect: "manual" });
  assert.equal(r.status, 200, url + " " + r.status);
  return r.text();
}
const locs = (xml) =>
  [...xml.matchAll(/<loc>https:\/\/shipatoms.com([^<]*)<\/loc>/g)].map(
    (x) => x[1],
  );
const urls = [];
for (const file of locs(await readPage("/sitemap.xml"))) {
  const entries = locs(await readPage(file));
  audit.sections[file] = entries.length;
  urls.push(...entries);
}
assert.ok(urls.length > 390);
assert.equal(urls.length, new Set(urls).size);
const anchors = new Map(),
  references = [],
  assets = new Set();
const titles = new Set(),
  descriptions = new Set();
const pending = [...urls],
  links = new Set(),
  copy = [];
async function worker() {
  while (pending.length) {
    const path = pending.shift();
    try {
      const html = await readPage(path);
      assert.equal((html.match(/<h1[ >]/g) || []).length, 1, "h1");
      if (/^\/(projects|authors|tools)\//.test(path)) {
        for (const [set, value] of [
          [titles, html.match(/<title>(.*?)<\/title>/)?.[1]],
          [
            descriptions,
            html.match(/name="description" content="([^"]+)"/)?.[1],
          ],
        ]) {
          assert.ok(
            value && !set.has(value),
            "missing or duplicate metadata " + value,
          );
          set.add(value);
        }
      }
      const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
      assert.equal(
        new URL(canonical).href,
        "https://shipatoms.com" + path,
        "canonical",
      );
      for (const id of [
        "G-TY7HHWE8EP",
        "https://analytics.ahrefs.com/analytics.js",
        "cO8vWL/pKU+nSSDuT4ozqw",
      ])
        assert.ok(html.includes(id), id);
      const body = html
        .replace(/<script\b[^>]*>.*?<\/script>/gs, "")
        .replace(/<style\b[^>]*>.*?<\/style>/gs, "");
      const txt = body
        .replace(/<[^>]+>/g, " ")
        .replaceAll("&#x27;", "'")
        .replaceAll("&quot;", '"')
        .replaceAll("&amp;", "&")
        .replace(/\s+/g, " ");
      copy.push(path + " " + txt);
      if (path.startsWith("/projects/")) {
        const evidence = body
          .split('id="atom-ready"')[1]
          ?.split("</section>")[0];
        if (evidence) {
          const labels = [...evidence.matchAll(/<a\b[^>]*>(.*?)<\/a>/gs)].map(
            ([, content]) => content.replace(/<[^>]+>/g, "").trim(),
          );
          assert.equal(
            new Set(labels).size,
            labels.length,
            "Duplicate Atom-Ready label",
          );
        }
        const related = body.split('id="similar"')[1]?.split("</section>")[0];
        assert.ok(related?.includes('href="/projects/'), "No related build");
      }
      const schemas = [
        ...html.matchAll(
          /<script type="application\/ld\+json">(.*?)<\/script>/gs,
        ),
      ];
      assert.ok(schemas.length);
      const graph = schemas.flatMap((m) => JSON.parse(m[1])["@graph"]);
      if (path.startsWith("/projects/") && body.includes('id="architecture"')) {
        assert.ok(graph.some((x) => x["@type"] === "TechArticle"));
        assert.equal(
          graph.some((x) => x["@type"] === "FAQPage"),
          body.includes('id="faq"'),
        );
      }
      if (path.startsWith("/projects/"))
        assert.ok(
          graph.find((x) => x["@type"] === "SoftwareSourceCode")?.author
            ?.sameAs,
        );
      if (path.startsWith("/authors/"))
        assert.ok(
          graph.some(
            (x) => ["Organization", "Person"].includes(x["@type"]) && x.sameAs,
          ),
        );
      if (path.startsWith("/tools/"))
        assert.ok(graph.some((x) => x["@type"] === "SoftwareApplication"));
      if (/^\/(projects|tools|authors)\//.test(path))
        assert.ok(graph.some((x) => x["@type"] === "BreadcrumbList"));
      for (const match of schemas)
        for (const obj of JSON.parse(match[1])["@graph"]) {
          const type = obj["@type"];
          audit.types[type] = (audit.types[type] || 0) + 1;
          if (type === "FAQPage")
            for (const q of obj.mainEntity)
              for (const text of [q.name, q.acceptedAnswer.text])
                assert.ok(txt.includes(text.replace(/\s+/g, " ")), text);
          if (type === "SoftwareSourceCode")
            assert.ok(html.includes(obj.codeRepository));
        }
      for (const [, set] of body.matchAll(/\bsrcset="([^"]+)"/gi))
        for (const candidate of set.split(",")) {
          const url = candidate.trim().split(/\s+/)[0];
          if (url.startsWith("/")) {
            assets.add(url);
            await image(url);
          }
        }
      anchors.set(
        path,
        new Set([...body.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])),
      );
      for (const [, href] of body.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
        const link = new URL(href, "https://shipatoms.com" + path);
        if (link.origin !== "https://shipatoms.com") continue;
        if (link.hash)
          references.push([
            path,
            link.pathname,
            decodeURIComponent(link.hash.slice(1)),
          ]);
        links.add(link.pathname);
      }
      for (const [, src] of html.matchAll(
        /<(?:img|script|link)\b[^>]*?\b(?:src|href)="(\/[^"]+)"/g,
      ))
        if (!urls.includes(src)) assets.add(src);
      for (const [, src] of body.matchAll(/<img\b[^>]*?src="([^"]+)"/g))
        if (!src.startsWith("https://avatars.githubusercontent.com/"))
          await image(src);

      audit.pages++;
    } catch (e) {
      audit.errors.push(path + " " + e.message);
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
audit.links = links.size;
for (const [from, path, id] of references)
  if (!anchors.get(path)?.has(id))
    audit.errors.push(from + " missing " + path + "#" + id);
for (const link of links) if (!urls.includes(link)) assets.add(link);
for (const url of assets) {
  const response = await fetch(root + url, { redirect: "manual" });
  if (response.status !== 200)
    audit.errors.push("Asset " + url + " status " + response.status);
  if (url.startsWith("/blog/") && !/(webp|avif)$/.test(url))
    copy.push(await response.text());
  else await response.arrayBuffer();
}
audit.assets = assets.size;
audit.fragments = references.length;
for (const url of [
  "/aeb285819361652b7dc55039ad2ef825.txt",
  "/robots.txt",
  "/llms.txt",
  "/llms-full.txt",
  ...["esp32-projects", "vibe-tools"].flatMap((k) =>
    ["json", "csv"].map((ext) => "/api/data/" + k + "." + ext),
  ),
]) {
  const text = await readPage(url);
  audit.endpoints[url] = url.endsWith("json")
    ? JSON.parse(text).length
    : url.endsWith("csv")
      ? text.split("\r\n").length - 1
      : text.length;
  if (url === "/robots.txt")
    for (const key of [
      "GPTBot",
      "ClaudeBot",
      "OAI-SearchBot",
      "Claude-SearchBot",
      "ChatGPT-User",
      "Google-Extended",
      "PerplexityBot",
      "/sitemap.xml",
    ])
      assert.ok(text.includes(key));
  if (url.startsWith("/llms")) {
    assert.ok(text.startsWith("# ShipAtoms\n\n>"));
    copy.push(text);
  }
}
fs.writeFileSync(".cache/rendered.txt", copy.join("\n"));
audit.decoded = tested.size;
audit.bannedCopy = [];
for (const file of [
  ".cache/rendered.txt",
  "data/projects.json",
  "lib/blog/meta.json",
  "data/edits.json",
  "data/sites.json",
  ...["app", "components", "lib"].flatMap((dir) =>
    fs
      .readdirSync(dir, { recursive: true })
      .filter((f) => /\.tsx?$/.test(f))
      .map((f) => dir + "/" + f),
  ),
]) {
  const hits =
    fs
      .readFileSync(file, "utf8")
      .match(
        /revolutionary|cutting[ -]edge|seamless|unlock(?:s|ing|ed)?\s+(?:the\s+)?(?:potential|power|possibilities|value|capabilities|opportunities)|delve|fast.paced|game.chang(?:ing|er)|groundbreaking/gi,
      ) || [];
  if (hits.length) audit.bannedCopy.push({ file, hits });
}
if (audit.bannedCopy.length) audit.errors.push("Review copy");
fs.writeFileSync("verification/audit.json", JSON.stringify(audit, null, 2));
console.log({
  ...audit,
  images: Object.fromEntries(
    Object.entries(audit.images).map(([k, v]) => [k, v.length]),
  ),
  errors: audit.errors.slice(0, 4),
});
assert.equal(audit.errors.length + audit.broken.length, 0);
