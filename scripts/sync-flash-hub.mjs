// Public discovery only. The web app never imports the review queue.
import { readmeMedia } from "./flash-media.mjs";
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { createHash } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFile } from "node:child_process";
import { promisify, parseArgs } from "node:util";

export function waveLinks(html) {
  return [
    ...new Set(
      [...html.matchAll(/href="(\/projects\/WS-[A-Z0-9]+)(?=["?])/g)].map(
        (m) => m[1],
      ),
    ),
  ];
}
export function githubRepos(html) {
  return [
    ...new Set(
      [
        ...html.matchAll(
          /href="https:\/\/github\.com\/([\w-]+\/[\w.-]+)(?=["/#?])/g,
        ),
      ]
        .map((m) => m[1])
        .filter(
          (repo) => !repo.startsWith("waveshareteam/") && !repo.includes(".."),
        ),
    ),
  ];
}
export function assetsFor(repo, release) {
  if (
    !Array.isArray(release?.assets) ||
    typeof release.tag_name !== "string" ||
    release.draft ||
    release.prerelease ||
    !/^[\w.-]+$/.test(release.tag_name) ||
    release.tag_name.includes("..")
  )
    return [];
  const root =
    "https://github.com/" +
    repo +
    "/releases/download/" +
    release.tag_name +
    "/";
  return release.assets
    .filter(
      (a) =>
        a?.browser_download_url === root + a?.name &&
        /^(?:[\w.-]+\.(?:bin|zip)|[\w.-]*manifest[\w.-]*\.json)$/i.test(
          a.name,
        ) &&
        Number.isSafeInteger(a.size) &&
        a.size > 0 &&
        a.size <= 64 * 1024 * 1024 &&
        !/debug|[._-](ota|update|windows|macos|linux)[._-]|esp8266/i.test(
          a.name,
        ),
    )
    .map((a) => ({
      repo,
      version: release.tag_name,
      url: a.browser_download_url,
      size: a.size,
      digest: a.digest ?? null,
    }));
}
function publishedMedia(hub) {
  return new Set(
    Object.values(hub.projects ?? {}).flatMap((p) =>
      (p.media ?? []).map((m) => m.source),
    ),
  );
}
export function mergeQueue(previous, incoming, hub) {
  const live = new Map(
    hub.entries.flatMap((e) => e.parts ?? []).map((p) => [p.url, p.sha256]),
  );
  const reviewed = publishedMedia(hub);
  const rows = new Map();
  for (const item of [...previous, ...incoming]) {
    if (item.kind && reviewed.has(item.url)) continue;
    if (
      /[._-](ota|update|windows|macos|linux)[._-]/i.test(
        item.url.split("/").pop(),
      )
    )
      continue;
    const known = live.get(item.url);
    if (
      known &&
      (item.sha256 === known ||
        (!item.sha256 && item.digest === "sha256:" + known))
    ) {
      rows.delete(item.url);
      continue;
    }
    rows.set(item.url, { ...item, status: known ? "changed" : "review" });
  }
  return [...rows.values()].sort((a, b) => a.url.localeCompare(b.url));
}
let requests = 0;
const last = new Map();
async function get(url) {
  const host = new URL(url).hostname;
  const api = host === "api.github.com";
  const gap = !api
    ? 350
    : url.includes("/search/")
      ? process.env.GITHUB_TOKEN
        ? 2200
        : 6200
      : 1100;
  await pause(Math.max(0, (last.get(host) ?? 0) + gap - Date.now()));
  last.set(host, Date.now());
  requests++;
  const headers = { "User-Agent": "ShipAtoms-firmware-review" };
  if (api && process.env.GITHUB_TOKEN)
    headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
  if (
    res.status === 429 ||
    res.status === 403 ||
    res.headers.has("retry-after")
  ) {
    await res.body?.cancel();
    throw Error(
      "Source limit or access restriction at " +
        host +
        ". Retry after " +
        (res.headers.get("retry-after") ??
          res.headers.get("x-ratelimit-reset") ??
          "checking upstream policy"),
    );
  }
  if (!res.ok) {
    await res.body?.cancel();
    if (res.status !== 404) throw Error("HTTP " + res.status);
    return null;
  }
  return res;
}
export async function inspect(res, asset) {
  if (
    !res?.body ||
    res.status !== 200 ||
    /text\/html/i.test(res.headers.get("content-type") ?? "")
  )
    throw Error("Invalid asset response");
  let size = 0;
  const hash = createHash("sha256");
  for await (const chunk of res.body) {
    size += chunk.length;
    if (size > (asset.size ?? 64 * 1024 * 1024))
      throw Error("Oversized download");
    hash.update(chunk);
  }
  const sha256 = hash.digest("hex");
  if (
    size < 24 ||
    (asset.size && asset.size !== size) ||
    (asset.digest && asset.digest !== "sha256:" + sha256)
  )
    throw Error("Size or digest mismatch");
  return { ...asset, size, sha256 };
}
export function candidates(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter(
      (r) =>
        r &&
        !r.archived &&
        !r.private &&
        r.license?.spdx_id &&
        r.license.spdx_id !== "NOASSERTION" &&
        /^[\w-]+\/[\w.-]+$/.test(r.full_name),
    )
    .map((r) => r.full_name);
}
export async function github(endpoint, cli) {
  if (!cli) return (await get("https://api.github.com/" + endpoint))?.json();
  await pause(endpoint.startsWith("search/") ? 2200 : 1100);
  requests++;
  try {
    const { stdout } = await promisify(execFile)(
      "gh",
      ["api", "--hostname", "github.com", endpoint],
      { maxBuffer: 8 * 1024 * 1024, timeout: 30000 },
    );
    return JSON.parse(stdout);
  } catch (err) {
    if (err.stderr?.includes("HTTP 404")) return;
    throw err;
  }
}
function priority(url) {
  const name = url.split("/").pop();
  if (
    /m5stack|lilygo|xiao|waveshare|cardputer|atoms3|tab5|stickc|tbeam|t-deck|watcher|cores3|papers3/i.test(
      name,
    )
  )
    return 0;
  return /esp32/i.test(name) ? 1 : 2;
}
// Keep each provider independent. In particular GitHub Search has a
// separate quota from repository metadata and release reads.
export function sourceReader(warn = console.warn) {
  const blocked = new Set();
  let failures = 0;
  return {
    get failures() {
      return failures;
    },
    async read(provider, label, load) {
      if (blocked.has(provider)) return;
      try {
        return await load();
      } catch (error) {
        failures++;
        const limited =
          /source limit|rate limit|HTTP (403|429)|retry-after/i.test(
            error.message,
          );
        if (limited) blocked.add(provider);
        warn(
          limited ? "Paused " + provider : "Skipped",
          label,
          error.message.split("\n")[0],
        );
      }
    },
  };
}
const licenses = new Set([
  "MIT",
  "Apache-2.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "MPL-2.0",
  "GPL-2.0",
  "GPL-3.0",
  "LGPL-2.1",
  "LGPL-3.0",
  "AGPL-3.0",
  "EUPL-1.2",
  "EUPL-1.2-or-later",
  "Unlicense",
  "ISC",
  "CC0-1.0",
  "0BSD",
]);
export function licensedRepo(repo, metadata) {
  return metadata &&
    !metadata.archived &&
    metadata.private === false &&
    metadata.full_name?.toLowerCase() === repo.toLowerCase() &&
    licenses.has(metadata.license?.spdx_id)
    ? metadata.license.spdx_id
    : undefined;
}
export const queuePath = "data/flash-review.json";
export async function saveJson(out, rows) {
  await mkdir(dirname(out), { recursive: true });
  const tmp = out + "." + process.pid + ".tmp";
  await writeFile(tmp, JSON.stringify(rows, null, 2) + "\n", { flag: "wx" });
  await rename(tmp, out);
}
async function main() {
  const { values } = parseArgs({
    options: {
      gh: { type: "boolean" },
      "dry-run": { type: "boolean" },
      "media-only": { type: "boolean" },
      output: { type: "string", default: queuePath },
      limit: { type: "string", default: "4" },
    },
  });
  const limit = Number(values.limit);
  if (!Number.isInteger(limit) || limit < 1 || limit > 30)
    throw Error("Use --limit 1 to 30 per source.");
  const out = resolve(values.output);
  if (
    !out.endsWith(".json") ||
    (out !== resolve(queuePath) && !out.startsWith(resolve(".cache") + "/")) ||
    out.includes("/../")
  )
    throw Error("Use the tracked review queue or a JSON path under .cache/");
  const hub = JSON.parse(await readFile("data/flash-hub.json", "utf8"));
  const previous = JSON.parse(
    await readFile(out, "utf8").catch((err) => {
      if (err.code === "ENOENT") return "[]";
      throw err;
    }),
  );
  const source = sourceReader();
  const api = (endpoint) =>
    source.read(
      endpoint.startsWith("search/") ? "github-search" : "github-api",
      endpoint,
      () => github(endpoint, values.gh),
    );
  const htmlAt = (url) =>
    source.read(new URL(url).hostname, url, async () =>
      (await get(url))?.text(),
    );
  const found = [],
    seen = new Set();
  const check = async (asset) => {
    if (seen.has(asset.url)) return;
    seen.add(asset.url);
    if (
      /\.bin$/i.test(asset.url) ||
      hub.entries.some((e) => e.parts?.some((p) => p.url === asset.url))
    ) {
      const verified = await source.read(
        new URL(asset.url).hostname,
        asset.url,
        async () => inspect(await get(asset.url), asset),
      );
      if (verified) found.push(verified);
    } else found.push(asset);
  };
  const approved = new Map(
    Object.values(hub.projects).map((p) => [p.repo.slice(19), p.license]),
  );
  const published = publishedMedia(hub);
  const repos = new Set(approved.keys());
  if (!values["media-only"]) {
    repos.add("tasmota/install");
    for (const entry of hub.entries.filter((e) => e.project === "wled")) {
      for (const part of entry.parts ?? []) {
        if (part.url.startsWith("https://install.wled.me/bin/boot/"))
          await check({
            url: part.url,
            repo: "wled/WLED",
            license: approved.get("wled/WLED"),
            source: entry.evidence,
          });
      }
    }
    const wave = "https://hub.waveshare.com";
    const wavePages = new Set();
    for (const suffix of [
      "",
      ...hub.boards
        .filter((b) => b.vendor === "waveshare")
        .map((b) => "/devices/" + b.name),
    ]) {
      const page = await htmlAt(wave + suffix);
      if (page) for (const link of waveLinks(page)) wavePages.add(link);
    }
    for (const link of wavePages) {
      const page = await htmlAt(wave + link);
      if (page) for (const repo of githubRepos(page)) repos.add(repo);
    }
    console.log(
      "WaveHub project pages",
      wavePages.size,
      "repositories including curated sources",
      repos.size,
    );
    for (const project of ["micro", "cp"]) {
      for (const entry of hub.entries
        .filter((e) => e.project === project)
        .slice(0, limit)) {
        const source =
          project === "micro"
            ? (entry.evidence ?? entry.url)
            : (entry.installer ?? entry.url);
        const html = await htmlAt(source);
        if (!html) continue;
        const link = [...html.matchAll(/href="([^"]+\.bin)"/g)]
          .filter((m) => URL.canParse(m[1], source))
          .map((m) => new URL(m[1], source))
          .find(
            (u) =>
              [
                "https://micropython.org",
                "https://downloads.circuitpython.org",
              ].includes(u.origin) &&
              !/preview|alpha|beta|nightly/i.test(u.href),
          );
        if (link)
          await check({
            repo: hub.projects[project].repo.slice(19),
            license: hub.projects[project].license,
            url: link.href,
            source,
          });
      }
    }
    const searchTerms = [
      "topic:waveshare esp32",
      "topic:m5stack firmware",
      "topic:cardputer display",
      "Waveshare ESPHome AMOLED",
      "Waveshare ESP32-S3-Touch-LCD",
      "M5Stack PaperS3",
      "M5Stack Tab5 LVGL",
      "Waveshare PhotoPainter",
      "Waveshare round ESP32 display",
      "Waveshare ESP32-P4 LVGL",
      "M5Stack AtomS3",
      "topic:esp32 lilygo display",
      "XIAO ESP32C6 firmware",
    ];
    for (const term of searchTerms) {
      const params = new URLSearchParams({
        q: term + " archived:false is:public",
        sort: "updated",
        per_page: "20",
      });
      const results = await api("search/repositories?" + params);
      for (const repo of candidates(results?.items ?? []).slice(0, limit))
        repos.add(repo);
    }
    console.log("Including GitHub search and topics", repos.size);
  }
  for (const repo of new Map(
    [...repos].map((r) => [r.toLowerCase(), r]),
  ).values()) {
    if (!/^[\w-]+\/[\w.-]+$/.test(repo) || repo.includes("..")) continue;
    // WaveHub links are discovery hints. Check public metadata before
    // querying any assets from a repository outside the reviewed catalog.
    const license =
      approved.get(repo) ?? licensedRepo(repo, await api("repos/" + repo));
    if (!license) continue;
    const readme = await api("repos/" + repo + "/readme");
    const media = readmeMedia(repo, license, readme).filter(
      (item) => !published.has(item.url),
    );
    found.push(...media.slice(0, limit));
    if (values["media-only"]) continue;
    const release = await api("repos/" + repo + "/releases/latest");
    if (!release) continue;
    const assets = assetsFor(repo, release).sort(
      (a, b) => priority(a.url) - priority(b.url),
    );
    for (const asset of assets.slice(0, limit))
      await check({ ...asset, license });
  }
  const queue = mergeQueue(previous, found, hub);

  console.log({
    requests,
    failures: source.failures,
    assets: found.filter((a) => !a.kind).length,
    media: found.filter((a) => a.kind).length,
    hashed: found.filter((a) => a.sha256).length,
    queued: queue.length,
    changed: queue.filter((a) => a.status === "changed").length,
    dryRun: !!values["dry-run"],
  });
  if (!values["dry-run"]) await saveJson(out, queue);
  if (source.failures) process.exitCode = 2;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
