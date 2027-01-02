import { browseErrors } from "./browse-guard.mjs";
import fs from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";

const read = (p) => fs.readFileSync(p, "utf8");
const valid = (s) => typeof s === "string" && s.trim().length > 0;
const file = (p) =>
  valid(p) &&
  !p.split("/").includes("..") &&
  !p.startsWith("/") &&
  fs.statSync(p, { throwIfNoEntry: false })?.isFile();
const hash = (p) =>
  createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const mesh = /\.(glb|gltf|stl)$/i;

// Registered entry points for the original sets, diagrams and sculptures. This list
// never authorizes new product geometry, CAD files or Three.js imports.
const motionModules = new Map([
  ["project-illustrations", "lib/motionArt.ts"],
  ["project-sets", "scripts/motion/sets.py"],
  ["film-ruvnet--ruview", "scripts/motion/ruview.py"],
  ["film-ahujasid--mcp-for-blender", "scripts/motion/sculpture.py"],
]);

const abstractModules = new Map([
  ...motionModules,
  ["pcb-art-studio", "lib/pcbBoard3D.ts"],
  ["footer-cast", "scripts/footer-cast.py"],
]);

export function motionErrors(
  registry,
  films = JSON.parse(read("data/project-films.json")),
) {
  const errors = [];
  const projects = new Map(
    JSON.parse(read("data/projects.json")).map((p) => [p.slug, p.repo]),
  );
  const approved = new Set();
  const check = (name, digest) => {
    const path = "public/motion/" + name;
    if (!file(path) || hash(path) !== digest)
      errors.push(path + ": missing or changed motion asset");
    approved.add(name);
  };
  for (const [id, modulePath] of motionModules) {
    const registered = registry.find((m) => m.slug === id);
    if (
      registered?.kind !== "abstract-brand" ||
      registered.modulePath !== modulePath
    )
      errors.push(id + ": unregistered motion illustration");
    if (id.startsWith("film-") && !Object.hasOwn(films, id.slice(5)))
      errors.push(id + ": missing film review");
  }
  const art = registry.find((m) => m.slug === "project-illustrations");
  const sets = registry.find((m) => m.slug === "project-sets");
  const stills = art?.posters ?? {};
  const files = sets?.files ?? {};
  const manifest = "data/motion-stages.json";
  const proof = "docs/model-verification/project-motion-review.webp";
  const reviewed = (record) =>
    valid(record?.reviewedAt) &&
    Number.isFinite(Date.parse(record.reviewedAt)) &&
    valid(record.comparisonNotes);
  if (!reviewed(art)) errors.push("missing illustration review");
  if (!reviewed(sets)) errors.push("missing set review");
  if (!file(proof) || hash(proof) !== art?.comparisons?.[proof])
    errors.push(proof + ": missing or changed motion comparison");
  if (!file(manifest) || hash(manifest) !== sets?.manifestSha256)
    errors.push(manifest + ": missing or changed motion stage manifest");
  const stages = file(manifest) ? JSON.parse(read(manifest)) : {};
  if (!Object.keys(stages).length) errors.push("missing motion environments");
  for (const [name, spec] of Object.entries(stages)) {
    const camera = spec?.camera;
    if (
      !/^[a-z]+$/.test(name) ||
      !valid(spec?.stage) ||
      !Number.isInteger(spec?.variant) ||
      spec.variant < 0 ||
      !Array.isArray(camera) ||
      camera.length !== 4 ||
      !camera.every(Number.isFinite) ||
      camera[1] <= 0 ||
      camera[1] >= 90 ||
      camera[2] <= 0
    )
      errors.push(name + ": invalid motion stage or camera");
    if (!Object.hasOwn(stills, name + ".webp"))
      errors.push(name + ": missing matching illustration");
    if (!Object.hasOwn(files, name + ".webp"))
      errors.push(name + ": missing matching backdrop");
  }
  const listed = (name) =>
    /^[a-z]+\.webp$/.test(name) && Object.hasOwn(stages, name.slice(0, -5));
  for (const [name, digest] of Object.entries(stills)) {
    if (listed(name)) check("illustrations/" + name, digest);
    else errors.push("invalid illustration poster: " + name);
  }
  for (const [name, digest] of Object.entries(files)) {
    if (listed(name)) check("sets/" + name, digest);
    else errors.push("invalid project backdrop: " + name);
  }
  for (const [slug, film] of Object.entries(films)) {
    if (
      !motionModules.has("film-" + slug) ||
      !projects.has(slug) ||
      projects.get(slug) !== film.repo ||
      !/^[a-f0-9]{40}$/.test(film.revision) ||
      !valid(film.title) ||
      !valid(film.description) ||
      !valid(film.reviewedAt) ||
      !Number.isFinite(Date.parse(film.reviewedAt))
    ) {
      errors.push(slug + ": invalid project film review");
      continue;
    }
    for (const name of ["product.mp4", "product.webm", "poster.webp"])
      check(slug + "/" + name, film.files?.[name]);
  }
  for (const name of fs.readdirSync("public/motion", { recursive: true }))
    if (
      file("public/motion/" + name) &&
      !approved.has(name.replaceAll("\\", "/"))
    )
      errors.push(name + ": unregistered motion asset");
  return errors;
}

// The one exception: direct checkout for ShipAtoms' own PCB art. These files
// render only when NEXT_PUBLIC_CHECKOUT_ENABLED is "true", after a design's
// educational content. See AGENTS.md. No other path may sell.
export const checkoutPaths = /^app\/pcb-art\/checkout\/(?:[\w-]+\/)*[\w-]+\.tsx?$/;
const releases = [
  "fire-goat-card",
  "fire-goat-ornament",
  "crescent-moon-pagoda",
  "ginkgo-leaf-veins",
  "hill-country-ridges",
  "koi-lotus-pendant",
  "texas-bluebonnet-badge",
];
export function checkoutException(path) {
  return checkoutPaths.test(path);
}
export function shoppingErrors(source) {
  const errors = [];
  const text = source
    .replace(/<\/?(?:span|strong|em|b)\b[^>]*>/gi, "")
    .replace(/\s+/g, " ");
  if (
    />\s*Store\s*<|href\s*=\s*\{?\s*["'`](?:#store|\/store\/?)(?:["'`])|(?:\b(?:name|label|title)["']?\s*[:=]|\[)\s*["'`]Store["'`]/i.test(
      text,
    )
  )
    errors.push("Store navigation");
  if (
    /\b(?:visit (?:the )?store|buy now|buy from|shop now|add to cart)\b/i.test(
      text,
    )
  )
    errors.push("shopping CTA");
  if (
    /<(a|button|link|ButtonLink|CTA)\b(?:(?!<\/\1\s*>).)*?\$\s*\d/i.test(text)
  )
    errors.push("price in link or button");
  return errors;
}
// These are user-designed plates, not catalog hardware. Authorize only the
// CAM substrate, revolved plated drills and shadow plane in this one module.
const studioModule = "lib/pcbBoard3D.ts";
export function pcbArtErrors(registry) {
  const errors = [];
  const entry = registry.find((m) => m.slug === "pcb-art-studio");
  if (
    entry?.kind !== "abstract-brand" ||
    entry.modulePath !== studioModule ||
    !valid(entry.description) ||
    !Number.isFinite(Date.parse(entry.reviewedAt))
  )
    errors.push("pcb-art-studio: missing registered original artwork");
  const plates = [
    "business-card",
    "conference-badge",
    "coaster",
    "wall-art",
    "backlit-lamp",
  ];
  const landmarkPlates = ["texas-capitol", "mount-fuji", "lake-travis"];
  const templates = JSON.parse(read("data/pcb-art-templates.json"));
  const layers = JSON.parse(read("data/pcb-art-plates.json"));
  const route = "/pcb-art/marketplace";
  const images = JSON.parse(read("data/share-images.json"));
  const approved = new Set(templates.map((t) => t.id));
  if (
    approved.size !== templates.length ||
    Object.keys(layers).some((id) => !approved.has(id))
  )
    errors.push("pcb-art-studio: duplicate template ID or unlisted layer art");
  const features = templates
    .filter((t) => t.feature != null)
    .sort((a, b) => a.feature - b.feature);
  if (
    features.map((t) => t.feature).join() !== "1,2,3" ||
    features.some((t) => !t.zodiac) ||
    images[route] !== images[route + "/" + features[0]?.id]
  )
    errors.push(
      "pcb-art-studio: select three issued cards and share the lead image",
    );
  for (const { id, sha256 } of templates) {
    if (
      !/^[a-z0-9-]+$/.test(id) ||
      !layers[id]?.front ||
      images[route + "/" + id] !== route + "/" + id + "-og.jpg" ||
      (sha256 &&
        sha256 !== entry?.files?.["marketplace/gerbers/" + id + "-gerbers.zip"])
    )
      errors.push(
        "pcb-art-studio: missing layer art or archive mismatch for " + id,
      );
  }
  for (const path of [
    "data/pcb-art-templates.json",
    "data/pcb-art-plates.json",
  ])
    if (hash(path) !== entry?.plateSources?.[path])
      errors.push(path + ": unreviewed plate source");
  const expected = [
    ...["afterglow", "luna", "helios", "undercurrent", "nocturne"].flatMap(
      (id) =>
        ["front", "back"].map(
          (side) => "marketplace/" + id + "-" + side + ".webp",
        ),
    ),
    ...templates.map((t) => "marketplace/" + t.id + "-back.webp"),
    ...templates
      .filter((t) => t.sha256)
      .flatMap(({ id }) => [
        ...["", "-small", "-medium"].map((s) => "cards/" + id + s + ".webp"),
        ...["front.webp", "card.webp", "angled.webp", "og.jpg"].map(
          (s) => "marketplace/" + id + "-" + s,
        ),
        "marketplace/gerbers/" + id + "-gerbers.zip",
      ]),
    "og/trading-card.png",
    // Direct checkout JPEGs for Stripe and email, one per sellable design.
    ...[...templates.filter((t) => t.sha256).map((t) => t.id), ...releases].map(
      (slug) => "checkout/" + slug + ".jpg",
    ),
    // Approved releases: a front render, a card image and the checked ZIP.
    ...releases.flatMap((slug) => [
      "marketplace/" + slug + "-front.webp",
      "marketplace/" + slug + "-card.webp",
      "marketplace/gerbers/" + slug + "-gerbers.zip",
    ]),
    ...[
      "texas-capitol-first-frost",
      "mount-fuji-torii-reflection",
      "lake-travis-night-skyline",
    ].flatMap((slug) => [
      ...[
        "front.webp",
        "angled.webp",
        "card.webp",
        "light-sweep.mp4",
        "og.jpg",
      ].map((s) => "marketplace/" + slug + "-" + s),
      "marketplace/gerbers/" + slug + "-gerbers.zip",
    ]),
    ...[...plates, ...landmarkPlates].flatMap((slug) =>
      ["", "-medium", "-small"].map((s) => "cards/" + slug + s + ".webp"),
    ),
    ...[...plates, "studio", "converter", "guide-pillar"].map(
      (slug) => "og/" + slug + ".png",
    ),
  ];
  // Removing a template must also remove its files, social card and registry
  // entry. A stray file under public/ remains downloadable without a listing.
  const known = new Set(expected);
  const publicFiles = fs
    .readdirSync("public/pcb-art", { recursive: true })
    .filter((name) => file("public/pcb-art/" + name));
  for (const name of new Set([
    ...publicFiles,
    ...Object.keys(entry?.files ?? {}),
  ]))
    if (!known.has(name)) errors.push("Unlisted PCB artwork: " + name);
  for (const [key, value] of Object.entries(images)) {
    if (
      key.startsWith(route + "/") &&
      !approved.has(key.slice(route.length + 1)) &&
      !["afterglow", "luna", "helios", "undercurrent", "nocturne"].includes(
        key.slice(route.length + 1),
      )
    )
      errors.push("Unlisted PCB social page: " + key);
    if (
      value.startsWith("/pcb-art/") &&
      !known.has(value.slice("/pcb-art/".length))
    )
      errors.push("Unlisted PCB social image: " + value);
  }
  for (const name of expected) {
    const path = "public/pcb-art/" + name;
    if (!file(path) || hash(path) !== entry?.files?.[name])
      errors.push(path + ": missing or changed PCB artwork");
  }
  return errors;
}

export function verify(
  registry = JSON.parse(read("data/3d-models-registry.json")),
  extra = {},
) {
  const errors = [...motionErrors(registry), ...pcbArtErrors(registry)],
    modules = new Set(),
    assets = new Set(),
    slugs = new Set();
  for (const slug of [
    "open-duck-mini",
    "flipper-zero",
    "m5stack-m5dial",
    "seeed-studio-xiao-esp32s3-sense",
  ]) {
    if (registry.some((m) => m.slug === slug) ||
        file(`public/models/showcase/${slug}.glb`) ||
        !file(`public/products/${slug}.webp`))
      errors.push(slug + ": official photo required, model withdrawn");
  }
  const hero = registry.find((m) => m.slug === "construction");
  const movies = [
    "day.mp4",
    "day.webm",
    "night.mp4",
    "night.webm",
    "day-mobile.mp4",
    "day-mobile.webm",
    "night-mobile.mp4",
    "night-mobile.webm",
  ];
  const renders = [
    ...movies,
    "stackchan.webp",
    "stackchan-small.webp",
    "field.webp",
  ];
  if (
    hero?.modulePath !== "lib/heroBricks.ts" ||
    !valid(hero.comparisonNotes) ||
    !Number.isFinite(Date.parse(hero.reviewedAt))
  )
    errors.push("missing homepage animation review");
  for (const name of renders) {
    const path = "public/hero/" + name;
    if (!file(path) || hash(path) !== hero?.files?.[name])
      errors.push(path + ": missing or changed homepage render");
  }
  for (const name of ["page.webp", "angles.jpg"]) {
    const path = "docs/model-verification/bits-to-atoms-" + name;
    if (!file(path) || hash(path) !== hero?.comparisons?.[path])
      errors.push(path + ": missing or changed comparison sheet");
  }
  const cast = registry.find((m) => m.slug === "footer-cast");
  if (
    cast?.kind !== "abstract-brand" ||
    cast.modulePath !== abstractModules.get("footer-cast") ||
    !valid(cast.comparisonNotes) ||
    !Number.isFinite(Date.parse(cast.reviewedAt))
  )
    errors.push("missing footer animation review");
  const footerFiles = [
    "footer-cast.webp",
    ...movies.map((movie) => "footer-cast-" + movie),
  ];
  for (const name of footerFiles) {
    const path = "public/brand/" + name;
    if (!file(path) || hash(path) !== cast?.files?.[name])
      errors.push(path + ": missing or changed footer render");
  }
  for (const name of fs.readdirSync("public/brand"))
    if (name.startsWith("footer-cast") && !footerFiles.includes(name))
      errors.push(name + ": unregistered footer render");
  const proof = "docs/model-verification/footer-cast-review.webp";
  if (!file(proof) || hash(proof) !== cast?.comparisons?.[proof])
    errors.push(proof + ": missing or changed footer comparison");
  for (const m of registry) {
    const error = (msg) => errors.push(m.slug + ": " + msg);
    if (
      !valid(m.slug) ||
      slugs.has(m.slug) ||
      !valid(m.name) ||
      !file(m.modulePath)
    )
      error("invalid identity or modulePath");
    slugs.add(m.slug);
    modules.add(m.modulePath);
    if (m.kind === "abstract-brand") {
      const approved = abstractModules.has(m.slug)
        ? m.modulePath === abstractModules.get(m.slug)
        : /^lib\/(daylight|heroBricks|renderer|kinetic|voxelField|lostVoxel)\.ts$/.test(m.modulePath);
      if (!valid(m.description) || !approved)
        error("unapproved abstract-brand module");
      if (m.rendererPath) {
        if (m.rendererPath !== "lib/renderer.ts" || !file(m.rendererPath))
          error("invalid renderer");
        modules.add(m.rendererPath);
      }
      continue;
    }
    if (
      m.kind !== "product" ||
      !["official-mesh", "sota-3d"].includes(m.sourceType) ||
      !valid(m.license) ||
      !valid(m.attribution)
    )
      error("invalid product provenance");
    if (
      !Array.isArray(m.officialReferenceUrls) ||
      !m.officialReferenceUrls.length ||
      !m.officialReferenceUrls.every(
        (u) => URL.canParse(u) && new URL(u).protocol === "https:",
      )
    )
      error("missing officialReferenceUrls");
    const bricks = m.heroBricks;
    if (bricks) {
      if (bricks.assetPath !== "public/models/bricks/" + m.slug + ".bin" ||
          !file(bricks.assetPath) || hash(bricks.assetPath) !== bricks.sha256 ||
          !file(bricks.referenceImagePath) || hash(bricks.referenceImagePath) !== bricks.referenceSha256 ||
          !valid(bricks.notes) || !valid(bricks.sourceUrl) || !Array.isArray(bricks.views) || bricks.views.length < 2)
        error("missing or changed hero bricks or reference");
      else assets.add(bricks.assetPath);
    }
    const v = m.verification ?? {};
    if (m.exactProductMatch !== true) error("expected exactProductMatch true");
    if (!valid(m.sourceProductVariant)) error("invalid sourceProductVariant");
    if (
      !Array.isArray(m.sourceArtifacts) ||
      !m.sourceArtifacts.length ||
      !m.sourceArtifacts.every(valid)
    )
      error("invalid sourceArtifacts");
    if (!valid(m.modifications)) error("invalid modifications");
    const mismatch =
      /\b(?:form[\s-]+factor|not\s+an?\b[^.!?]*?\bassembly|(?:different|wrong|another|alternate|other)\s+(?:product\s+)?(?:variant|revision|model)|substitut\w*|stand[ -]?in|placeholder)\b/i;
    if ([v.comparisonNotes, m.attribution].some((s) => valid(s) && mismatch.test(s)))
      error("possible variant mismatch or substitute");
    if (
      v.status !== "verified" ||
      !Number.isInteger(v.anglesChecked) ||
      v.anglesChecked < 2 ||
      !valid(v.comparisonNotes) ||
      !valid(v.verifiedAt) ||
      !Number.isFinite(Date.parse(v.verifiedAt))
    )
      error("unverified model or fewer than two angles");
    if (
      !file(m.assetPath) ||
      !m.assetPath.startsWith("public/") ||
      !mesh.test(m.assetPath) ||
      hash(m.assetPath) !== m.sha256
    )
      error("missing or changed assetPath");
    else assets.add(m.assetPath);
    if (
      !file(v.referenceImagePath) ||
      !/\.(webp|png|jpe?g)$/i.test(v.referenceImagePath) ||
      hash(v.referenceImagePath) !== v.referenceSha256
    )
      error("missing or changed referenceImagePath");
  }
  const sources = { ...extra };
  for (const dir of ["app", "components", "lib", "public"]) {
    for (const name of fs.readdirSync(dir, { recursive: true })) {
      const path = dir + "/" + name;
      if ((mesh.test(name) || path.startsWith("public/models/bricks/")) && !assets.has(path) && file(path))
        errors.push(path + ": unregistered mesh");
      if (dir !== "public" && /\.[cm]?[jt]sx?$/.test(name))
        sources[path] = read(path);
    }
  }
  for (const [path, source] of Object.entries(sources)) {
    for (const msg of browseErrors(path, source)) errors.push(path + ": " + msg);
    if (/^(app|components)\//.test(path) && !checkoutException(path))
      for (const msg of shoppingErrors(source)) errors.push(path + ": " + msg);
    if (
      /(?:["'`](?:three(?:\/|["'`])|@react-three\/)|\b(?:THREE|T)\.|\bnew\s+\w*Geometry\s*\()/.test(
        source,
      ) &&
      (!modules.has(path) || path === "lib/motionArt.ts")
    )
      errors.push(path + ": unregistered Three.js module");
    const geometrySource = path === studioModule && modules.has(path)
      ? source.replace(/\bnew\s+THREE\.(?:Extrude|Lathe|Plane)Geometry\s*\(/g, "")
      : source;
    if (
      path === "lib/hardware.ts" ||
      (!["lib/heroBricks.ts", "lib/daylight.ts", "lib/renderer.ts", "lib/kinetic.ts", "lib/voxelField.ts", "lib/lostVoxel.ts"].includes(path) &&
        /\b(?:RoundedBoxGeometry|new\s+(?:\w+\.)?\w*Geometry\s*\()/.test(
          geometrySource,
        ))
    )
      errors.push(path + ": procedural product geometry");
    // Simulator material keys and the planner's fabrication suffix are not loaded meshes.
    let code = source;
    if (path === "app/microduck/variants.ts")
      code = code.replace(/"[\w.-]+\.stl":\s*v\.\w+/g, "");
    if (path === "lib/planner/examples.ts")
      code = code.replace('housing + name + ".stl"', "");
    for (const [ref] of code.matchAll(/[\w./-]*\.(?:glb|gltf|stl)\b/gi)) {
      if (
        /^(?:f|s\.files|\.files)\.STL$/.test(ref) &&
        ["components/Build.tsx", "components/Content.tsx"].includes(path)
      )
        continue;
      if (
        !registry.some(
          (m) =>
            m.kind === "product" &&
            m.modulePath === path &&
            assets.has(m.assetPath) &&
            m.assetPath.slice(6) === ref,
        )
      )
        errors.push(path + ": unregistered model " + ref);
    }
  }
  return errors;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const errors = verify();
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else console.log("Model and shopping integrity passed");
}
