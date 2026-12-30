import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import hub from "../data/flash-hub.json";
import queueRows from "../data/flash-review.json";
import { flashBoards } from "../lib/flash-boards";
import { purchase } from "../lib/purchase";
import { GET } from "../app/api/flash-binary/route";
import {
  appPath,
  groupApps,
  pixelShelves,
  releasePart,
  projects,
  methods,
  issueDraft,
  vendors,
} from "../lib/flash";
import {
  chipIds,
  parseOffset,
  verifyDigest,
  unpack,
  validateImages,
  verifyLocalFile,
} from "../lib/flash-validation";
import {
  sourceReader,
  licensedRepo,
  waveLinks,
  githubRepos,
  mergeQueue,
  inspect,
  assetsFor,
  candidates,
} from "./sync-flash-hub.mjs";

import { readmeMedia } from "./flash-media.mjs";
import sharp from "sharp";
import { promote } from "./promote-flash.mjs";
const direct = hub.entries.filter((e) => e.mode === "direct");
const parts = direct.flatMap((e) => e.parts!);
test("unique reviewed targets, explicit installation paths and hardware references", () => {
  assert.equal(
    new Set(flashBoards.map((b) => b.slug)).size,
    flashBoards.length,
  );
  assert.equal(
    new Set(hub.entries.map((e) => [e.board, e.project, e.variant].join("/")))
      .size,
    hub.entries.length,
  );
  assert.equal(new Set(parts.map((p) => p.id)).size, parts.length);
  assert.deepEqual(
    new Set(
      direct.map((e) => flashBoards.find((b) => b.slug === e.board)!.vendor),
    ),
    new Set(Object.keys(vendors)),
  );
  for (const b of flashBoards) {
    assert(hub.entries.some((e) => e.board === b.slug));
    assert(Object.hasOwn(chipIds, b.chip));
    assert(existsSync("public" + b.image));
    assert.match(b.source, /^https:\/\//);
    const product = { ...b, slug: b.product ?? b.slug };
    const row = purchase(product, "flash");
    assert.equal(
      new URL(row.amazon!).searchParams.get("tag"),
      "shvetasonta0d-20",
    );
    assert.equal(
      row.sponsored,
      b.vendor === "seeed-studio" || b.vendor === "lilygo",
    );
    if (b.vendor === "waveshare") assert.equal(purchase(product).amazon, null);
  }
  for (const e of hub.entries) {
    const project = projects[e.project];
    assert(
      project.creator &&
        project.summary &&
        project.license !== "NOASSERTION" &&
        project.license,
    );
    assert.match(project.repo, /^https:\/\/github\.com\/[\w-]+\/[\w.-]+$/);
    assert(flashBoards.some((b) => b.slug === e.board) && methods[e.mode]);
    assert.equal(e.mode === "direct", !!e.parts);
    if (!e.parts) continue;
    assert(e.evidence && e.flashMB);
    if (e.project === "tas")
      assert.match(
        e.url,
        /^https:\/\/github.com\/tasmota\/install\/releases\/tag\//,
      );
    else assert.equal(e.url, project.release);
    assert.equal(
      e.parts[0].offset,
      e.board === "generic-esp32" && e.project === "micro" ? 4096 : 0,
    );
    for (const part of e.parts) {
      assert.deepEqual(releasePart(part.id), part);
      assert.match(part.sha256, /^[\da-f]{64}$/);
      assert(
        part.size > 0 &&
          (part.role === "archive"
            ? part.size <= 64 * 1048576
            : part.size + part.offset <= e.flashMB * 1048576),
      );
      assert(!part.url.endsWith(".ota.bin"));
    }
  }
});
test("binary endpoint rejects unknown, ambiguous and injected destinations before fetch", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", () => {
    throw Error("unexpected request");
  });
  for (const q of [
    "",
    "id=constructor",
    "id=__proto__",
    "id=https://github.com/a",
    "id=" + parts[0].id + "&id=x",
    "id=" + parts[0].id + "&url=evil",
  ]) {
    assert.equal(
      (await GET(new Request("https://shipatoms.com/api/flash-binary?" + q)))
        .status,
      404,
    );
  }
  assert.equal(fetch.mock.callCount(), 0);
});
test("only GitHub release storage redirects are allowed, and changed lengths fail", async (t) => {
  const req = new Request(
    "https://shipatoms.com/api/flash-binary?id=" + parts[0].id,
  );
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.redirect(
      "https://release-assets.githubusercontent.com.example.com/bad",
    ),
  );
  assert.equal((await GET(req)).status, 502);
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(fetch.mock.calls[0].arguments[0], parts[0].url);
  fetch.mock.mockImplementation(
    async () => new Response("x", { headers: { "content-length": "1" } }),
  );
  assert.equal((await GET(req)).status, 502);
  fetch.mock.mockImplementation(
    async () => new Response(new Uint8Array(parts[0].size)),
  );
  const response = await GET(req);
  assert.equal(response.status, 200);
  assert.equal((await response.arrayBuffer()).byteLength, parts[0].size);
  // Fetch exposes the decoded body with the compressed Content-Length.
  fetch.mock.mockImplementation(
    async () =>
      new Response(new Uint8Array(parts[0].size), {
        headers: { "content-encoding": "gzip", "content-length": "128" },
      }),
  );
  assert.equal(
    (await (await GET(req)).arrayBuffer()).byteLength,
    parts[0].size,
  );
  fetch.mock.mockImplementation(async () => new Response(new Uint8Array(16)));
  await assert.rejects((await GET(req)).arrayBuffer(), /Incomplete/);
});
function fixture(app: boolean, id = 9) {
  const bytes = new Uint8Array(48);
  bytes.set([233, 1]);
  bytes[12] = id;
  bytes[28] = 4;
  if (app) bytes.set([50, 84, 205, 171], 32);
  bytes[47] = bytes.slice(32, 36).reduce((a, b) => a ^ b, 239);
  return bytes;
}
test("reject invalid offsets, wrong chips, OTA at zero, missing or undersized partitions and corruption", async () => {
  for (const bad of ["-1", "0x8000", "0x10junk", "12", "0x8000000", "0x11000"])
    assert.throws(() => parseOffset(bad));
  assert.equal(parseOffset("0x20000"), 131072);
  const dev = { chip: "ESP32-S3", mb: 8 };
  const data = fixture(true);
  const table = new Uint8Array(3072);
  table.set([170, 80, 0, 0, 0, 0, 1, 0, 0, 0, 1]);
  const app = [{ address: 65536, data }];
  assert.throws(() => validateImages([{ address: 0, data }], dev));
  assert.throws(() => validateImages(app, dev));
  assert.throws(() =>
    validateImages(app, { ...dev, chip: "ESP32-C3" }, undefined, table),
  );
  assert.throws(() =>
    validateImages(app, dev, { entry: direct[0], chip: "ESP32-S3" }),
  );
  validateImages(app, dev, undefined, table);
  const local = new Uint8Array(80);
  local.set(data);
  local[23] = 1;
  const image = { address: 65536, data: local };
  await assert.rejects(verifyLocalFile(image, dev, table), /SHA-256/);
  local.set(createHash("sha256").update(local.subarray(0, 48)).digest(), 48);
  await verifyLocalFile(image, dev, table);
  local[15] = 2;
  assert.throws(
    () => validateImages([image], { ...dev, revision: 1 }, undefined, table),
    /revision/,
  );
  const merged = new Uint8Array(65536 + data.length);
  merged.set(fixture(false));
  merged.set(table, 32768);
  merged.set(data, 65536);
  validateImages([{ address: 0, data: merged }], dev);
  table[10] = 0;
  assert.throws(() => validateImages(app, dev, undefined, table));
  merged[65536 + 47] ^= 1;
  assert.throws(() => validateImages([{ address: 0, data: merged }], dev));
  await assert.rejects(
    verifyDigest(data, { ...parts[0], size: data.length }),
    /SHA-256/,
  );
});
test("discovery deduplicates, rejects mismatches and never promotes changes", async () => {
  assert.deepEqual(
    waveLinks(
      '<a href="/projects/WS-ABC?device=x"><a href="/projects/WS-ABC">',
    ),
    ["/projects/WS-ABC"],
  );
  assert.deepEqual(
    githubRepos(
      '<a href="https://github.com/org/repo/tree/main"><a href="https://github.com/org/repo">',
    ),
    ["org/repo"],
  );
  assert.deepEqual(
    candidates([
      { full_name: "o/r", license: { spdx_id: "MIT" } },
      { full_name: "x/y", private: true },
    ]),
    ["o/r"],
  );
  assert.deepEqual(
    assetsFor("o/r", {
      tag_name: "v1",
      assets: [
        {
          name: "x.bin",
          size: 52,
          browser_download_url: "https://evil.test/x.bin",
        },
      ],
    }),
    [],
  );
  const part = parts[0],
    buf = fixture(true);
  const sha256 = createHash("sha256").update(buf).digest("hex");
  const record = await inspect(new Response(buf), {
    url: part.url,
    size: buf.length,
    digest: "sha256:" + sha256,
  });
  await assert.rejects(
    inspect(new Response(buf), { size: buf.length, digest: "sha256:wrong" }),
  );
  const queue = mergeQueue([], [record, record], hub);
  assert.equal(queue.length, 1);
  assert.equal(queue[0].status, "changed");
  assert.deepEqual(mergeQueue(queue, [record], hub), queue);
  assert.deepEqual(mergeQueue(queue, [part], hub), []);
  assert.deepEqual(
    mergeQueue([], [{ url: part.url, digest: "sha256:" + part.sha256 }], hub),
    [],
  );
  assert.equal(releasePart(part.id)?.sha256, part.sha256);
});
test("submission only prepares a public issue on ShipAtoms", () => {
  const draft = (repo: string, link: string) =>
    issueDraft(repo, "A & B", "ESP32", link);
  assert.throws(() =>
    draft("https://github.com.evil/x/r", "https://app.example"),
  );
  assert.throws(() => draft("https://github.com/x/r", "javascript:alert(1)"));
  const link = new URL(draft("https://github.com/x/r", "https://app.example"));
  assert.equal(link.pathname, "/sontakey/ShipAtoms/issues/new");
  assert(link.searchParams.get("body")?.includes("A & B"));
});
test(
  "verify downloaded release set against the browser validator",
  { skip: !process.env.FLASH_ASSETS },
  async () => {
    for (const entry of direct) {
      const chip = hub.boards.find((b) => b.slug === entry.board)!.chip;
      const files = await Promise.all(
        entry.parts!.map(async (p) => {
          const data = new Uint8Array(
            readFileSync(
              p.url.startsWith("/")
                ? "public" + p.url
                : process.env.FLASH_ASSETS + "/" + p.url.split("/").at(-1),
            ),
          );
          return unpack(entry, p, data);
        }),
      );
      validateImages(
        files.flat(),
        { chip, mb: entry.flashMB! },
        { chip, entry },
      );
    }
  },
);

test("upstream failures preserve independent discoveries and stop requests to a limited source", async () => {
  const reader = sourceReader(() => {});
  const blocked = async () => {
    throw Error("HTTP 429");
  };
  await reader.read("github-search", "repo", blocked);
  await reader.read("github-search", "repo", blocked);
  const saved = await reader.read("github-api", "releases", async () => [
    "release",
  ]);
  assert.equal(reader.failures, 1);
  assert.deepEqual(saved, ["release"]);
  const repo = {
    full_name: "dev/app",
    private: false,
    license: { spdx_id: "MIT" },
  };
  assert.equal(licensedRepo("dev/app", repo), "MIT");
  for (const patch of [
    { private: true },
    { archived: true },
    { full_name: "other/app" },
    { license: null },
    { license: { spdx_id: "NOASSERTION" } },
    { license: { spdx_id: "LicenseRef-commercial" } },
  ])
    assert.equal(licensedRepo("dev/app", { ...repo, ...patch }), undefined);
});
test("promotion requires reviewed hardware, matching release, factory manifest and valid bytes, then converges", async () => {
  const bytes = new Uint8Array(65536 + 48);
  bytes.set(fixture(false));
  bytes.set([170, 80, 0, 0, 0, 0, 1, 0, 0, 0, 1], 32768);
  bytes.set(fixture(true), 65536);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const root = "https://github.com/example/project/releases/download/v1/";
  const review = {
    board: "m5stack-cardputer",
    model: "Cardputer",
    chip: "ESP32-S3",
    flashMB: 8,
    project: "test-only",
    name: "Test",
    creator: "example",
    summary: "Fixture",
    category: "Utilities",
    repo: "example/project",
    license: "MIT",
    version: "v1",
    binary: "factory.bin",
    manifest: "manifest.json",
    sha256,
    offset: 0,
    warning: "Original only",
    reviewedLicense: true,
    reviewedHardwareAndRevision: true,
    reviewedFactoryLayout: true,
  };
  const queue = [
    {
      status: "review",
      url: root + review.binary,
      license: "MIT",
      size: bytes.length,
      sha256,
    },
  ];
  const api = async (endpoint: string) =>
    endpoint.includes("/releases/")
      ? {
          tag_name: "v1",
          assets: [review.binary, review.manifest].map((name) => ({
            name,
            browser_download_url: root + name,
            size: bytes.length,
            digest: "sha256:" + sha256,
          })),
        }
      : { full_name: review.repo, private: false, license: { spdx_id: "MIT" } };
  const data =
    (name = "Cardputer", offset = 0, bin = bytes) =>
    async (asset: { url: string }) =>
      asset.url.endsWith(".bin")
        ? bin
        : Buffer.from(
            JSON.stringify({
              name,
              builds: [
                {
                  chipFamily: review.chip,
                  parts: [{ path: review.binary, offset }],
                },
              ],
            }),
          );
  const promoted = await promote(hub, queue, review, api, data());
  assert.equal(promoted.entries.length, hub.entries.length + 1);
  assert.equal(promoted.projects[review.project].slug, review.project);
  const editorial = promoted.projects[review.project];
  editorial.about = "Preserve the guide";
  editorial.media = [{ image: "fixture" }];
  assert.equal(await promote(promoted, queue, review, api, data()), promoted);
  assert.equal(editorial.about, "Preserve the guide");
  for (const patch of [
    { model: "Cardputer-Adv" },
    { chip: "ESP32" },
    { reviewedLicense: false },
    { offset: 65536 },
    { sha256: "0".repeat(64) },
  ])
    await assert.rejects(
      promote(hub, queue, { ...review, ...patch }, api, data()),
    );
  for (const bad of [
    data("Cardputer-Adv"),
    data("Cardputer", 65536),
    data("Cardputer", 0, new Uint8Array(bytes.length)),
  ])
    await assert.rejects(promote(hub, queue, review, api, bad));
  await assert.rejects(
    promote(hub, queue, review, async () => undefined, data()),
  );
});

test("the tracked review queue stays separate from trusted downloads", () => {
  assert.equal(new Set(queueRows.map((r) => r.url)).size, queueRows.length);
  for (const row of queueRows) {
    assert(row.license && row.license !== "NOASSERTION");
    assert(["review", "changed"].includes(row.status));
    if (row.url.endsWith(".bin")) assert.match(row.sha256!, /^[a-f0-9]{64}$/);
    assert.equal(releasePart(row.url), undefined);
  }
  assert.deepEqual(mergeQueue(queueRows, queueRows, hub), queueRows);
});

test("group after matching, count boards once, keep the installation method and variant", () => {
  const groups = groupApps(hub.entries.map((entry) => ({ entry })));
  assert.equal(groups.length, Object.keys(projects).length);
  for (const group of groups) {
    const first = group[0].entry;
    assert(group.every((r) => r.entry.project === first.project));
    assert.equal(
      first.mode === "direct",
      group.some((r) => r.entry.mode === "direct"),
    );
    const path = new URL(
      appPath(projects[first.project], first),
      "https://shipatoms.com",
    );
    assert.equal(path.searchParams.get("board"), first.board);
    assert.equal(path.searchParams.get("variant"), first.variant ?? null);
  }
  const tab = groups.find(
    (g) => g[0].entry.project === "M5-Tab5-ESPHome-LVGL",
  )!;
  assert.equal(new Set(tab.map((r) => r.entry.board)).size, 2);
  const onlyWeb = groupApps(
    hub.entries.filter((e) => e.mode === "web").map((entry) => ({ entry })),
  );
  assert(
    onlyWeb.some(
      (g) =>
        g[0].entry.project === "mesh" &&
        g.every((r) => r.entry.board !== "t-beam"),
    ),
  );
});

test("app URLs are unique and every gallery, cover and poster has local files and attribution", async () => {
  const apps = Object.values(projects);
  assert.equal(new Set(apps.map((p) => p.slug)).size, apps.length);
  async function webp(file: string) {
    assert.match(file, /^\/flash\/media\/[a-z0-9-]+\.webp$/);
    const meta = await sharp("public" + file).metadata();
    assert.equal(meta.format, "webp");
    return meta;
  }
  for (const p of apps) {
    assert.match(p.slug, /^[a-z0-9-]+$/);
    assert(p.about.length > 0);
    assert.equal(appPath(p), "/flash/apps/" + p.slug);
    if (!p.media) {
      assert(!p.cover && !p.coverImages);
      continue;
    }
    assert(p.media.length && p.cover && p.coverImages?.length);
    assert(
      p.coverImages.every((image) => p.media!.some((m) => m.image === image)),
    );
    const cover = await webp(p.cover);
    assert.equal(cover.width * 9, cover.height * 16);
    assert.equal(new Set(p.media.map((m) => m.image)).size, p.media.length);
    for (const m of p.media) {
      assert(m.credit && m.alt);
      assert.equal(new URL(m.source).protocol, "https:");
      if (m.page) assert.equal(new URL(m.page).protocol, "https:");
      assert.equal((await webp(m.image)).pages ?? 1, 1);
      if (p.media.length > 1) await webp(m.thumb!);
      assert([m.video, m.youtube, m.motion].filter(Boolean).length <= 1);
      if (m.youtube) {
        assert.match(m.youtube, /^[\w-]{11}$/);
        assert.equal(m.source, "https://www.youtube.com/watch?v=" + m.youtube);
        assert(
          m.posterSource?.startsWith(
            "https://i.ytimg.com/vi/" + m.youtube + "/",
          ),
        );
      }
      if (m.video) {
        assert.equal(m.source, m.video);
        assert.match(
          m.video,
          /^https:\/\/(raw\.githubusercontent\.com\/|github\.com\/user-attachments\/assets\/)/,
        );
      }
      if (m.motion) assert(((await webp(m.motion)).pages ?? 1) > 1);
    }
  }
});

test("README media stays review-only, strips tracking and ignores unrelated hosts, comments and badges", () => {
  const repo = "team/project";
  const root = "https://raw.githubusercontent.com/" + repo + "/main/";
  const readme = {
    content: Buffer.from(
      [
        "![watch](docs/watch.jpg)",
        '<img src="https://github.com/team/project/blob/main/docs/watch.jpg?raw=true">',
        '<video src="docs/board demo.mp4"></video>',
        "https://youtu.be/abcdefghijk?si=discard",
        "https://www.youtube.com/watch?v=abcdefghijk&t=3",
        "https://github.com/user-attachments/assets/36ba497e-bb47-4dcb-b903-2ac15e874e8e",
        "![badge](docs/logo.png) <!-- ![skip](skip.png) -->",
        "https://youtube.com.invalid/watch?v=abcdefghijk",
        "https://raw.githubusercontent.com/team/other/main/pic.gif",
        "https://user:secret@github.com/team/project/blob/main/a.png",
        "![other](https://example.org/image.jpg)",
      ].join("\n"),
    ).toString("base64"),
    encoding: "base64",
    download_url: root + "README.md",
    html_url: "https://github.com/team/project/blob/main/README.md",
  };
  const items = readmeMedia(repo, "MIT", readme);
  assert.equal(items.length, 4);
  assert.deepEqual(items.map((m) => m.kind).sort(), [
    "attachment",
    "image",
    "video",
    "youtube",
  ]);
  assert(
    items.every((m) => m.source === readme.html_url && m.license === "MIT"),
  );
  assert(items.some((m) => m.url === root + "docs/board%20demo.mp4"));
  assert(
    items.some((m) => m.url === "https://www.youtube.com/watch?v=abcdefghijk"),
  );
  assert.deepEqual(readmeMedia("other/app", "MIT", readme), []);
  const published = {
    projects: { app: { media: [{ source: items[0].url }] } },
    entries: [],
  };
  const rows = mergeQueue([], items, published);
  assert.equal(rows.length, 3);
  assert.deepEqual(mergeQueue(rows, items, published), rows);
});

test("App Pixels manifests, served bytes and ESP32-S3 layouts agree", async (t) => {
  const apps = hub.entries.filter(
    (e) => projects[e.project].collection === "app-pixels",
  );
  assert.equal(apps.length, 24);
  assert.deepEqual(
    pixelShelves.flatMap((s) => s.ids).sort(),
    apps.map((e) => e.project).sort(),
  );
  assert(!projects["app-pixels-app-pack-2026-06"]);
  const fetch = t.mock.method(globalThis, "fetch", () => {
    throw Error("unexpected request");
  });
  for (const entry of apps) {
    const project = projects[entry.project];
    assert.equal(entry.board, "waveshare-amoled18");
    assert.match(project.commit!, /^[a-f0-9]{40}$/);
    assert.equal(entry.url, project.repo + "/tree/" + project.commit);
    assert.equal(
      project.upstream,
      "https://www.app-pixels.com/apps/" + project.slug.slice(11),
    );
    assert.equal(
      project.creator,
      project.slug === "app-pixels-orbital-arcade" ? "ppratik96" : "App Pixels",
    );
    assert.equal(entry.mode, "direct");
    const part = entry.parts![0];
    const basename = project.slug + "-" + project.version;
    assert.equal(part.url, "/flash/firmware/app-pixels/" + basename + ".bin");
    assert.equal(entry.evidence, part.url.replace(/\.bin$/, ".json"));
    assert.deepEqual(
      JSON.parse(readFileSync("public" + entry.evidence, "utf8")),
      {
        name: project.name,
        version: project.version,
        builds: [
          {
            chipFamily: "ESP32-S3",
            parts: [{ offset: 0, path: basename + ".bin" }],
          },
        ],
      },
    );
    const response = await GET(
      new Request("https://shipatoms.com/api/flash-binary?id=" + entry.project),
    );
    assert.equal(response.status, 200);
    const data = new Uint8Array(await response.arrayBuffer());
    const files = await unpack(entry, part, data);
    validateImages(
      files,
      { chip: "ESP32-S3", mb: 16 },
      { chip: "ESP32-S3", entry },
    );
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("local releases reject changed paths, sizes and hashes", async () => {
  const part = parts.find((p) => p.id.startsWith("app-pixels-"))!;
  const original = { ...part };
  const req = new Request(
    "https://shipatoms.com/api/flash-binary?id=" + part.id,
  );
  try {
    for (const path of [
      "../other.bin",
      "%2e%2e/other.bin",
      "unknown.bin",
      "other.bin?file=1",
    ]) {
      part.url = "/flash/firmware/app-pixels/" + path;
      assert.equal((await GET(req)).status, 404);
    }
    part.url = original.url;
    part.size++;
    assert.equal((await GET(req)).status, 502);
    part.size = original.size;
    part.sha256 = "0".repeat(64);
    assert.equal((await GET(req)).status, 502);
  } finally {
    Object.assign(part, original);
  }
});

test("each App Pixels page includes a distinct source render and setup guidance", async () => {
  const screens = new Set<string>();
  for (const app of Object.values(projects).filter(
    (p) => p.collection === "app-pixels",
  )) {
    const [board, screen] = app.media!;
    assert.equal(board.image, app.cover);
    assert.equal(screen.source, app.repo + "/tree/" + app.commit);
    assert.equal(
      screen.credit,
      "App screen rendered from " + app.creator + " source (MIT)",
    );
    const image = readFileSync("public" + screen.image);
    const { width, height } = await sharp(image).metadata();
    assert.deepEqual(
      [width, height],
      app.slug === "app-pixels-worldclock" ? [448, 368] : [368, 448],
    );
    screens.add(createHash("sha256").update(image).digest("hex"));
    assert(
      app.features && app.features.length >= 3 && app.features.length <= 5,
    );
    for (const key of app.requiredKeys ?? []) {
      assert(
        app.setup?.some((line) => line.startsWith(key + "=")),
        app.slug + " " + key,
      );
    }
    for (const [key, description] of app.settings ?? [])
      assert(key && description);
  }
  assert.equal(screens.size, 24);
});
