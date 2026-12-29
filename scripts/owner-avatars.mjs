import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

// Cache public GitHub owner avatars independently of author profile pages.
// Run: npm run avatars (add -- --refresh to replace cached images).
const root = process.cwd();
const read = (file) =>
  JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const exists = (file) => fs.existsSync(path.join(root, file));
const manifestPath = "data/owner-avatars.json";
const refresh = process.argv.includes("--refresh");

export function repositoryOwners(dailyOnly = false) {
  const owners = new Map();
  const add = (repo) => {
    if (!repo) return;
    repo = repo.replace(/^https:\/\/github\.com\//i, "");
    const [owner, name] = repo.split("/");
    if (!name || !/^[a-z0-9][a-z0-9_.-]*$/i.test(owner)) return;
    const key = owner.toLowerCase();
    if (!owners.has(key)) owners.set(key, { owner, repos: new Set() });
    owners.get(key).repos.add(repo);
  };
  for (const edition of read("data/daily/editions.json"))
    for (const item of edition.items) add(item.repo);
  if (dailyOnly) return owners;
  for (const file of ["projects", "software", "discoveries"])
    for (const entry of read("data/" + file + ".json")) add(entry.repo);
  for (const entry of Object.values(read("data/flash-hub.json").projects))
    if (/^https:\/\/github\.com\//i.test(entry.repo)) add(entry.repo);
  for (const repo of Object.keys(read("data/wearable-media.json")))
    if (repo.startsWith("https://github.com/")) add(repo);
  return owners;
}

async function get(url) {
  const target = new URL(url);
  if (
    target.protocol !== "https:" ||
    ![
      "github.com",
      "avatars.githubusercontent.com",
      "raw.githubusercontent.com",
    ].includes(target.hostname)
  )
    throw new Error("Unexpected image host: " + target.hostname);
  let error;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(target, {
        signal: AbortSignal.timeout(20000),
      });
      const final = new URL(response.url || target);
      if (
        ![
          "github.com",
          "avatars.githubusercontent.com",
          "raw.githubusercontent.com",
        ].includes(final.hostname)
      )
        throw new Error("Unexpected redirect host");
      if (response.status === 404 || response.status === 410) {
        const missing = new Error("HTTP " + response.status);
        missing.missing = true;
        throw missing;
      }
      if (!response.ok) throw new Error("HTTP " + response.status);
      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.length > 15000000) throw new Error("Image too large");
      return { buffer, url: final.href };
    } catch (e) {
      error = e;
      if (e.missing) break;
      await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
    }
  }
  throw error;
}

async function main() {
  const manifest = exists(manifestPath) ? read(manifestPath) : {};
  const authors = read("data/authors.json");
  const media = read("data/card-media.json");
  const wearables = read("data/wearable-media.json");
  const owners = repositoryOwners(process.argv.includes("--daily"));
  fs.mkdirSync(path.join(root, "public/owner-avatars"), { recursive: true });

  async function save(key, buffer, source) {
    const file = "public/owner-avatars/" + key + ".webp";
    await sharp(buffer, { limitInputPixels: 50000000 })
      .resize(160, 160, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(path.join(root, file));
    manifest[key] = { path: "/owner-avatars/" + key + ".webp", source };
  }

  const queue = [...owners.entries()];
  const failures = {};
  let done = 0;
  async function worker() {
    while (queue.length) {
      const [key, { owner, repos }] = queue.shift();
      try {
        if (!refresh && manifest[key] && exists("public" + manifest[key].path))
          continue;

        // Reuse an official owner avatar already cached by the site.
        const local = "public/card-media/" + key + ".webp";
        if (!refresh && Object.hasOwn(media.logos, key) && exists(local)) {
          manifest[key] = {
            path: "/card-media/" + key + ".webp",
            source: media.logos[key],
          };
          continue;
        }

        const candidates = [];
        if (Object.hasOwn(authors, key) && authors[key].avatar_url) {
          const u = new URL(authors[key].avatar_url);
          u.searchParams.set("s", "160");
          candidates.push(u.href);
        }
        const github =
          "https://github.com/" + encodeURIComponent(owner) + ".png?size=160";
        candidates.push(github);
        const errors = [];
        let success = false;
        for (const url of candidates) {
          try {
            const result = await get(url);
            await save(key, result.buffer, result.url);
            success = true;
            break;
          } catch (e) {
            errors.push(e.missing ? e.message : "transient: " + e.message);
            // Both GitHub URLs resolve to the same account.
            if (e.missing) break;
          }
        }
        if (success) continue;

        // If the account image is unavailable, use an official logo already
        // recorded from one of the owner's repositories.
        for (const repo of repos) {
          const wearable = Object.entries(wearables).find(
            ([url]) =>
              url.toLowerCase() ===
              ("https://github.com/" + repo).toLowerCase(),
          )?.[1];
          if (
            wearable?.logo?.startsWith("/") &&
            exists("public" + wearable.logo)
          ) {
            manifest[key] = {
              path: wearable.logo,
              source: wearable.logoSource || "https://github.com/" + repo,
            };
            success = true;
            break;
          }
        }
        if (!success) {
          for (const repo of [...repos].slice(0, 2)) {
            try {
              const page = await get(
                "https://raw.githubusercontent.com/" + repo + "/HEAD/README.md",
              );
              const text = page.buffer.toString("utf8");
              const links = [
                ...text.matchAll(/!\[[^\]]*\]\(\s*<?([^\s)>]+)/g),
                ...text.matchAll(/<img\b[^>]*?\bsrc=["']([^"']+)["']/gi),
              ].map((m) => m[1]);
              for (const link of links) {
                if (!/logo|wordmark|brand/i.test(link)) continue;
                const blob = link.replace(
                  /^https:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\//i,
                  "https://raw.githubusercontent.com/$1/",
                );
                const url = new URL(
                  blob,
                  "https://raw.githubusercontent.com/" + repo + "/HEAD/",
                );
                const prefixes = ["/" + repo.toLowerCase() + "/"];
                if (
                  url.hostname !== "raw.githubusercontent.com" ||
                  !prefixes.some((p) =>
                    decodeURIComponent(url.pathname)
                      .toLowerCase()
                      .startsWith(p),
                  )
                )
                  continue;
                try {
                  const result = await get(url.href);
                  await save(key, result.buffer, url.href);
                  success = true;
                  break;
                } catch {}
              }
              if (success) break;
            } catch {}
          }
        }
        if (!success) failures[key] = errors;
      } catch (e) {
        failures[key] = [e.message];
      } finally {
        if (++done % 100 === 0) console.log(done + "/" + owners.size);
      }
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  fs.writeFileSync(
    path.join(root, manifestPath),
    JSON.stringify(
      Object.fromEntries(
        Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)),
      ),
      null,
      2,
    ) + "\n",
  );
  console.log(
    JSON.stringify(
      { owners: owners.size, cached: Object.keys(manifest).length, failures },
      null,
      2,
    ),
  );
  if (
    Object.values(failures).some((errors) =>
      errors.some((e) => e.startsWith("transient:")),
    )
  )
    process.exitCode = 1;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
)
  await main();
