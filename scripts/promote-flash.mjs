// Deliberately narrow path from a reviewed release to a live entry.
import { readFile } from "node:fs/promises";
import { parseArgs, isDeepStrictEqual } from "node:util";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { z } from "zod";
import { validateImages, verifyDigest } from "../lib/flash-validation.ts";
import {
  assetsFor,
  github,
  licensedRepo,
  queuePath,
  saveJson,
} from "./sync-flash-hub.mjs";

const text = z.string().trim().min(1).max(400);
const reviewSchema = z.strictObject({
  board: text,
  model: text,
  chip: text,
  flashMB: z.union([z.literal(4), z.literal(8), z.literal(16), z.literal(32)]),
  project: z.string().regex(/^[a-z][a-z0-9-]+$/),
  name: text,
  creator: text,
  summary: text,
  category: text,
  repo: z.string().regex(/^[\w-]+\/[\w-][\w.-]+$/),
  license: text,
  version: z.string().regex(/^[\w-][\w.-]*$/),
  binary: z.string().regex(/^[\w-][\w.-]*\.bin$/),
  manifest: z.string().regex(/^[\w.-]*manifest[\w.-]*\.json$/i),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  offset: z.literal(0),
  warning: text,
  reviewedLicense: z.literal(true),
  reviewedHardwareAndRevision: z.literal(true),
  reviewedFactoryLayout: z.literal(true),
});

async function download(asset) {
  const response = await fetch(asset.url, {
    signal: AbortSignal.timeout(45000),
  });
  assert(response.status === 200 && response.body, "Release asset unavailable");
  const data = new Uint8Array(asset.size);
  let received = 0;
  for await (const chunk of response.body) {
    data.set(chunk, received);
    received += chunk.length;
  }
  assert.equal(received, asset.size);
  if (asset.digest)
    await verifyDigest(data, {
      size: asset.size,
      sha256: asset.digest.slice(7),
    });
  return data;
}

export async function promote(hub, queue, input, api, load = download) {
  const r = reviewSchema.parse(input);
  const board = hub.boards.find((b) => b.slug === r.board);
  assert(
    board && board.name === r.model && board.chip === r.chip,
    "Exact catalog board and chip required",
  );
  assert(!r.repo.includes("..") && !r.version.includes(".."));
  assert(
    Object.values(hub.projects).some((p) => p.category === r.category),
    "Unknown category",
  );
  const repo = "https://github.com/" + r.repo;
  const url = repo + "/releases/tag/" + r.version;
  const root = repo + "/releases/download/" + r.version + "/";
  const existing = hub.projects[r.project];
  const project = {
    ...existing,
    name: r.name,
    creator: r.creator,
    category: r.category,
    summary: r.summary,
    repo,
    license: r.license,
    release: url,
  };
  if (!existing) {
    assert(
      !Object.values(hub.projects).some((p) => p.slug === r.project),
      "Duplicate application slug",
    );
    project.slug = r.project;
    project.about = r.summary;
  }
  if (existing)
    assert(
      isDeepStrictEqual(existing, project),
      "Cannot replace a curated project",
    );
  else
    assert(
      !Object.values(hub.projects).some(
        (p) => p.repo.toLowerCase() === repo.toLowerCase(),
      ),
      "Use the existing project key",
    );
  const previous = hub.entries.find(
    (e) => e.board === r.board && e.project === r.project,
  );
  const candidate = queue.find((c) => c.url === root + r.binary);
  if (
    previous?.parts?.[0]?.url === root + r.binary &&
    previous.parts[0].sha256 === r.sha256 &&
    previous.evidence === root + r.manifest &&
    previous.flashMB === r.flashMB &&
    previous.warning === r.warning
  )
    return hub;
  assert(!previous, "An existing board mapping requires a manual review");
  assert(
    candidate?.status === "review" &&
      candidate.license === r.license &&
      candidate.sha256 === r.sha256,
    "Missing or changed review candidate",
  );
  const meta = await api("repos/" + r.repo);
  assert.equal(
    licensedRepo(r.repo, meta),
    r.license,
    "Unconfirmed repository license",
  );
  const release = await api("repos/" + r.repo + "/releases/tags/" + r.version);
  assert(
    release?.tag_name === r.version && !release.prerelease && !release.draft,
  );
  const assets = assetsFor(r.repo, release);
  const binary = assets.find((a) => a.url === candidate.url);
  const manifest = assets.find((a) => a.url === root + r.manifest);
  assert(
    binary &&
      binary.size === candidate.size &&
      binary.digest === "sha256:" + r.sha256 &&
      manifest &&
      manifest.size < 262144,
    "Release metadata mismatch",
  );
  const layout = JSON.parse(new TextDecoder().decode(await load(manifest)));
  const models = [board.name, board.brand + " " + board.name];
  if (layout.merged_firmware) {
    // WaveHub community projects such as Desk Buddy publish the full
    // release layout next to a separately packaged split build.
    const merged = layout.merged_firmware;
    assert(
      models.includes(layout.board) &&
        layout.version === r.version &&
        layout.chip === r.chip.toLowerCase().replaceAll("-", "") &&
        layout.flash_size === r.flashMB + "MB" &&
        merged.file === r.binary &&
        merged.size_bytes === binary.size &&
        merged.sha256 === r.sha256 &&
        merged.offset === "0x0",
      "Factory manifest does not match this board and image",
    );
  } else {
    assert(models.includes(layout.name), "Manifest must identify this board");
    assert(
      !layout.new_install_prompt_erase,
      "Review erase requirements manually",
    );
    const builds = layout.builds.filter((b) => b.chipFamily === r.chip);
    assert(
      builds.length === 1 && builds[0].parts.length === 1,
      "Expected one factory image for this chip",
    );
    const part = builds[0].parts[0];
    assert(
      part.offset === r.offset &&
        [r.binary, "./" + r.binary, binary.url].includes(part.path),
      "Unverified file or offset",
    );
  }
  const id = r.board + "-" + r.project;
  assert(
    !hub.entries.some((e) => e.parts?.some((p) => p.id === id)),
    "Duplicate asset ID",
  );
  const entry = {
    board: r.board,
    project: r.project,
    mode: "direct",
    url,
    evidence: manifest.url,
    flashMB: r.flashMB,
    warning: r.warning,
    parts: [
      {
        id,
        role: "merged",
        offset: r.offset,
        size: binary.size,
        sha256: r.sha256,
        url: binary.url,
      },
    ],
  };
  const data = await load(binary);
  await verifyDigest(data, entry.parts[0]);
  validateImages(
    [{ data, address: r.offset }],
    { chip: r.chip, mb: r.flashMB },
    { entry, chip: r.chip },
  );
  return {
    ...hub,
    projects: { ...hub.projects, [r.project]: project },
    entries: [...hub.entries, entry],
  };
}

async function main() {
  const { values, positionals } = parseArgs({
    options: { gh: { type: "boolean" }, "dry-run": { type: "boolean" } },
    allowPositionals: true,
  });
  assert(positionals.length === 1, "Supply one review JSON file");
  const read = async (path) => JSON.parse(await readFile(path, "utf8"));
  const path = "data/flash-hub.json";
  const hub = await read(path);
  const next = await promote(
    hub,
    await read(queuePath),
    await read(positionals[0]),
    (endpoint) => github(endpoint, values.gh),
  );
  if (next === hub) console.log("Already in catalog");
  else {
    console.log("Validated", next.entries.at(-1).parts[0].id);
    if (!values["dry-run"]) {
      assert(
        isDeepStrictEqual(hub, await read(path)),
        "Catalog changed during review. Retry.",
      );
      await saveJson(path, next);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
