import { devices } from "../lib/construction";
import { hardwareModel, showPhotoCaption } from "../lib/hardwareModels";
import test from "node:test";
import assert from "node:assert/strict";
import registry from "../data/3d-models-registry.json";
import { verify, shoppingErrors } from "./verify-integrity.mjs";

test("live tree passes both integrity gates", () =>
  assert.deepEqual(verify(), []));
test("rejects unregistered meshes and procedural products", () => {
  const errors = verify(registry, {
    "components/Example.tsx":
      'import * as T from "three"; load("/fake.glb"); new T.BoxGeometry()',
  });
  for (const reason of [
    "unregistered model",
    "unregistered Three.js",
    "procedural product",
  ])
    assert.ok(
      errors.some((e: string) => e.includes(reason)),
      reason,
    );
});
test("rejects incomplete verification or swapped evidence", () => {
  const broken = structuredClone(registry);
  const model = broken.find((m) => m.kind === "product")!;
  model.verification!.status = "pending";
  model.officialReferenceUrls = [];
  model.sha256 = "changed";
  model.verification!.referenceImagePath = "missing.png";
  const errors = verify(broken).join("\n");
  for (const reason of [
    "unverified",
    "officialReferenceUrls",
    "assetPath",
    "referenceImagePath",
  ])
    assert.ok(errors.includes(reason), reason);
  const single = structuredClone(registry);
  single.find((m) => m.kind === "product")!.verification!.anglesChecked = 1;
  assert.match(verify(single).join("\n"), /two angles/);
});
test("rejects shopping language, navigation and nested prices", () => {
  for (const input of [
    "<a>Visit store · $399</a>",
    "<a>Store</a>",
    '<a href="#store">Go</a>',
    '{label: "Store"}',
    '<Link href="/">Inspect <span>$399</span></Link>',
    "<button>Buy now</button>",
    "<a>Shop now</a>",
    "<button>Add to cart</button>",
  ])
    assert.ok(shoppingErrors(input).length, input);
  assert.deepEqual(shoppingErrors("<a>Read guide</a><p>Budget $130</p>"), []);
});

test("photo captions stay on static products and off all five model pages", () => {
  const products = registry.filter((m) => m.kind === "product");
  assert.equal(products.length, 5);
  for (const model of products) assert.equal(showPhotoCaption(model.slug), false);
  for (const slug of [
    "raspberry-pi-pico-2-w",
    "xgo-duck",
  ]) assert.equal(showPhotoCaption(slug), true, slug);
});

test("verified products require exact, documented sources", () => {
  const broken = structuredClone(registry);
  const model = broken.find((m) => m.kind === "product")!;
  for (const [field, value] of [
    ["exactProductMatch", false],
    ["exactProductMatch", "true"],
    ["sourceProductVariant", " "],
    ["sourceArtifacts", []],
    ["sourceArtifacts", ["mesh.glb", " "]],
    ["modifications", null],
  ] as const) {
    const prior = model[field];
    Object.assign(model, { [field]: value });
    assert.ok(verify(broken).join("\n").includes(field), field);
    Object.assign(model, { [field]: prior });
  }
});

test("rejects substitute disclosures in either provenance text", () => {
  for (const phrase of ["form factor", "not a Pico 2 W assembly", "different variant", "Substitute"]) {
    for (const field of ["attribution", "comparisonNotes"] as const) {
      const broken = structuredClone(registry);
      const model = broken.find((m) => m.kind === "product")!;
      if (field === "attribution") model.attribution = phrase;
      else model.verification!.comparisonNotes = phrase;
      assert.match(verify(broken).join("\n"), /variant mismatch/);
    }
  }
});

test("withdrawn hardware stays on credited official photos", () => {
  for (const slug of [
    "open-duck-mini",
    "flipper-zero",
    "m5stack-m5dial",
    "seeed-studio-xiao-esp32s3-sense",
  ]) {
    assert.equal(hardwareModel(slug), undefined);
    assert.equal(showPhotoCaption(slug), true);
    assert.ok(verify([...registry, { ...registry[0], slug }]).includes(
      slug + ": official photo required, model withdrawn",
    ));
  }
});

import { pages, pageInfo } from "../lib/index";

test("indexed page metadata is distinct and ready for search and sharing", () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const { href } of pages) {
    const { title, description, openGraph, twitter } = pageInfo(href);
    assert.ok(title.length >= 15 && title.length <= 60, href + " " + title);
    assert.ok(description.length >= 55 && description.length <= 155, href);
    assert.ok(!titles.has(title.toLowerCase()), href + " " + title);
    assert.ok(!descriptions.has(description.toLowerCase()), href + " " + description);
    titles.add(title.toLowerCase());
    descriptions.add(description.toLowerCase());
    assert.equal(openGraph.url, "https://shipatoms.com" + href);
    assert.ok(openGraph.title && openGraph.description && openGraph.images[0].url, href);
    assert.ok(twitter.card && twitter.title && twitter.description && twitter.images[0], href);
    assert.doesNotMatch([title, description, openGraph.title].join(" "), /[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u20E3]/u);
  }
});

test("new directories must use the shared browsing controls", () => {
  const path = "app/new-directory/page.tsx";
  const errors = verify(registry, {
    [path]: '<input type="search" /><select /><button>Clear all</button>',
  });
  for (const part of ["SearchField", "FilterSelect", "FilterBar"])
    assert.ok(errors.some((e:string) => e.includes(path) && e.includes(part)));
});

test("page shell markup stays in its shared component", () => {
  const path = "app/example/page.tsx";
  const errors = verify(registry, {
    [path]: '<header/><nav aria-label="Breadcrumb"/><a className="btn primary"/><a className="card"/><div className="resource-grid"/><footer/>',
  });
  for (const owner of ["Navigation", "Footer", "PageKit", "ShellKit", "Cards", "LibraryKit"])
    assert.ok(errors.some((e: string) => e.includes(path) && e.includes(owner)));
});

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import thumbnails from "../data/thumbnails.json";
import { thumbnailProps } from "../lib/thumbnails";
import { cardMedia } from "../lib/cardMedia";
import voice from "../data/voice.json";
import media from "../data/card-media.json";

test("card derivatives track their source and preserve its proportions", async () => {
  for (const [src, {hash, small, width, height}] of Object.entries(thumbnails)) {
    const data = readFileSync("public" + src);
    assert.equal(createHash("sha256").update(data).digest("hex").slice(0, 12), hash, src);
    const original = await sharp(data).metadata();
    const thumb = await sharp("public/thumbs/" + hash + ".webp").metadata();
    assert.equal(thumb.width, small);
    assert.equal(original.width, width);
    assert.equal(original.height, height);
    assert.ok(Math.abs(thumb.height - original.height * small / original.width) <= 1, src);
    assert.equal(thumbnailProps(src).srcSet, "/thumbs/" + hash + ".webp " + small + "w, " + src + " " + width + "w");
  }
  assert.deepEqual(thumbnailProps("/unlisted.webp"), {});
});

test("voice cards resolve actual catalog destinations and pinned repository media", () => {
  const destinations = new Set(pages.map((p) => p.href));
  for (const entry of voice) {
    assert.ok(destinations.has(entry.href), entry.repo);
    const url = media.projects[entry.slug as keyof typeof media.projects];
    if (!url || !/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/[a-f0-9]{40}\//.test(url)) continue;
    assert.ok(url.startsWith("https://raw.githubusercontent.com/" + entry.repo + "/" + entry.revision + "/"), entry.repo);
    assert.equal(cardMedia(entry.href), "/card-media/" + entry.slug + ".webp");
  }
});

import index from "../data/card-index.json";
import { directory, overview } from "../lib/voiceDirectory";

test("compact browser media index matches provenance (node scripts/card-index.mjs)", () => {
  assert.deepEqual(index, {
    projects: Object.keys(media.projects),
    logos: Object.keys(media.logos),
    previews: [...new Set([...media.repositoryPreviews, ...media.githubCards])],
    devices: media.devices,
    links: media.links,
  });
});

test("on-demand voice directory preserves order, initial totals and exact project images", () => {
  assert.deepEqual(directory.map(row => row.href), voice.map(row => row.href));
  for (const facet of [overview.license, overview.group, overview.processing])
    assert.equal(Object.values(facet).reduce((n, count) => n + count, 0), voice.length);
  const dotty = voice.find(row => row.slug === "brettkinny--dotty-stackchan")!;
  assert.equal(cardMedia(dotty.href), "/products/m5stack-stackchan.webp");
  for (const slug of ["huangjunsen0406--py-xiaozhi", "akdeb--elatoai"]) {
    const entry = voice.find(row => row.slug === slug)!;
    assert.equal(cardMedia(entry.href), "/card-media/" + slug + ".webp");
  }
});

test("hero bricks cover distinct cells of the registered devices", () => {
  const models = registry.filter((m) => m.heroBricks);
  assert.deepEqual(
    models.map((m) => m.slug).sort(),
    devices.map(([slug]) => slug).sort(),
  );
  for (const model of models) {
    const bytes = new Int8Array(readFileSync(model.heroBricks!.assetPath));
    assert.equal(bytes.length % 7, 0);
    const cells = new Set<string>();
    for (let i = 0; i < bytes.length; i += 7) {
      const [x, y, z, color, w, h, d] = bytes.subarray(i, i + 7);
      assert.ok(color >= 0 && color <= 7 && w > 0 && h > 0 && d > 0);
      for (let a = x; a < x + w; a++)
        for (let b = y; b < y + h; b++)
          for (let c = z; c < z + d; c++) {
            const key = [a, b, c].join();
            assert.ok(!cells.has(key), model.slug + " overlaps at " + key);
            cells.add(key);
          }
    }
    assert.ok(cells.size > 0);
  }
});
