import sharp from "sharp";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const load = (name) => JSON.parse(readFileSync("data/" + name + ".json"));
const boards = load("products"),
  repos = load("software"),
  projects = load("projects");
const hashes = new Set(),
  pixels = new Set();
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
assert(boards.length >= 118 && repos.length >= 162);
const domains = {
  "Brilliant Labs": "brilliant.xyz",
  PINE64: "pine64.org",
  Espruino: "espruino.com",
  "Pollen Robotics": "pollen-robotics.com",
  Espressif: "espressif.com",
  "Ai-Thinker": "ai-thinker.com",
  Waveshare: "waveshare.com",
  "Raspberry Pi": "raspberrypi.com",
  "Seeed Studio": "seeedstudio.com",
  Adafruit: "adafruit.com",
  Arduino: "arduino.cc",
  M5Stack: "m5stack.com",
  LILYGO: "lilygo.cc",
  Pimoroni: "pimoroni.com",
  "Unexpected Maker": "unexpectedmaker.com",
  SparkFun: "sparkfun.com",
  PJRC: "pjrc.com",
  "Cytron Technologies": "cytron.io",
  "Flipper Devices": "flipperzero.one",
  NVIDIA: "nvidia.com",
  "Orange Pi": "orangepi.org",
};
const githubOwners = {
  "AI Maker Lab": "ai-maker-lab",
  "Pollen Robotics": "pollen-robotics",
  "Antoine Pirrone": "apirrone",
  "Luwu Dynamics": "luwudynamics",
  Espressif: "espressif",
  LILYGO: "xinyuan-lilygo",
};
function manufacturer(p) {
  const url = new URL(p.officialUrl);
  const domain = domains[p.brand];
  if (
    domain &&
    (url.hostname === domain || url.hostname.endsWith("." + domain))
  )
    return true;
  if (githubOwners[p.brand] && url.hostname === "github.com")
    return url.pathname
      .toLowerCase()
      .startsWith("/" + githubOwners[p.brand] + "/");
  // This model's original PDF survives in a public archive. Require the precise document.
  return (
    p.brand === "Sunton" &&
    p.slug === "sunton-esp32-2432s028-cheap-yellow-display-cyd" &&
    p.referenceNote &&
    p.officialUrl ===
      "https://raw.githubusercontent.com/witnessmenow/ESP32-Cheap-Yellow-Display/main/OriginalDocumentation/2-Specification/ESP32-2432S028%20Specifications-EN.pdf"
  );
}
function required(row, field) {
  const value = row[field];
  assert(
    typeof value === "string" &&
      value.trim() &&
      !/\b(?:unknown|tbd|todo|placeholder)\b|^n\/?a$|^CircuitPython aliases:/i.test(
        value.trim(),
      ),
    row.slug + " " + field,
  );
}
for (const [rows, fields] of [
  [boards, ["summary", "vibeCodingNotes", "knownGotchas"]],
  [repos, ["usage"]],
]) {
  for (const field of fields) {
    const seen = new Set();
    for (const row of rows) {
      required(row, field);
      const normalized = row[field].toLowerCase().replace(/\s+/g, " ").trim();
      assert(!seen.has(normalized), "Duplicate " + field + " on " + row.slug);
      seen.add(normalized);
    }
  }
}
for (const rows of [boards, repos])
  assert.equal(new Set(rows.map((r) => r.slug)).size, rows.length);
// The Physical AI exercise uses a separate cutout of the Reachy Mini photo.
assert.equal(
  hash(readFileSync("public/products/reachy-mini-cutout.webp")),
  "bad9d40d9fa71487f759fc783f22b0e48c9c73e1ca86b2d878412f65baa614de",
  "Review the Physical AI cutout when its source changes",
);
assert.deepEqual(
  readdirSync("public/products").sort(),
  [...boards.map((p) => p.slug + ".webp"), "reachy-mini-cutout.webp"].sort(),
);
for (const p of boards) {
  for (const key of [
    "chip",
    "cpu",
    "ram",
    "flash",
    "psram",
    "wireless",
    "usb",
    "gpioAndInterfaces",
    "display",
    "camera",
    "audio",
    "sensors",
    "powerAndBattery",
    "dimensions",
    "variants",
    "buildTarget",
    "officialUrl",
    "docsUrl",
  ])
    required(p, key);
  for (const key of [
    "officialUrl",
    "docsUrl",
    "pinSource",
    "drawingUrl",
    "schematicUrl",
    "memorySource",
    "setupUrl",
  ]) {
    if (!p[key]) continue;
    const url = new URL(p[key]);
    assert(
      ((url.protocol === "https:" ||
        (url.protocol === "http:" && url.hostname === "www.orangepi.org")) &&
        url.pathname !== "/") ||
        (url.href === "https://flipperzero.one/" &&
          p.brand === "Flipper Devices"),
      p.slug + " " + key,
    );
  }
  assert(manufacturer(p), p.slug + " manufacturer URL");
  assert(
    p.faqs.length &&
      p.faqs.every((faq) => faq.question.trim() && faq.answer.trim()),
    p.slug,
  );
  const file = "public/products/" + p.slug + ".webp",
    bytes = readFileSync(file),
    img = sharp(bytes, { failOn: "warning" }),
    meta = await img.metadata();
  assert.equal(p.image.path, "/" + file.slice(7));
  assert.equal(
    hash(bytes),
    p.image.sha256,
    "Changed since photo review: " + file,
  );
  assert.equal(meta.format, "webp", file);
  assert(
    meta.width >= 200 &&
      meta.height >= 100 &&
      meta.width === p.image.width &&
      meta.height === p.image.height,
    file,
  );
  const raw = await img.clone().removeAlpha().raw().toBuffer();
  const stats = await img.stats();
  assert(stats.entropy > 1 && stats.channels.some((c) => c.stdev > 10), file);
  for (const [seen, digest] of [
    [hashes, hash(bytes)],
    [pixels, hash(raw)],
  ]) {
    assert(!seen.has(digest), "Duplicate " + file);
    seen.add(digest);
  }
  for (const k of ["sourceUrl", "author", "license", "alt", "verifiedDate"])
    assert(p.image[k], p.slug + " " + k);
  // A standalone firmware page can be the device's only build reference.
  assert(p.relatedProjects.length || repos.some((r) =>
    !r.projectSlug && r.url === p.setupUrl && p.compatibleSoftware.includes(r.slug)
  ), p.slug + " missing project or direct firmware reference");
  assert(p.compatibleSoftware.length);
  for (const id of p.compatibleSoftware)
    assert(
      repos.some((r) => r.slug === id && r.compatibleHardware.includes(p.slug)),
      p.slug + " " + id,
    );
  for (const id of p.relatedProjects)
    assert(
      projects.some((r) => r.slug === id),
      id,
    );
}
assert.equal(
  new Set(repos.map((r) => r.repo.toLowerCase())).size,
  repos.length,
);
for (const r of repos) {
  required(r, "description");
  assert(
    r.guideSections.length && r.guideSections.every((t) => t.trim()),
    r.slug,
  );
  assert(
    r.compatibleHardware.length || r.compatibilityNote?.trim(),
    r.slug + " missing compatibility rationale",
  );
  for (const id of r.compatibleHardware)
    assert(
      boards.some(
        (p) => p.slug === id && p.compatibleSoftware.includes(r.slug),
      ),
      id,
    );
  assert.equal(
    r.projectSlug,
    projects.find((p) => p.repo.toLowerCase() === r.repo.toLowerCase())?.slug ??
      null,
    r.repo,
  );
}
console.log(
  hashes.size,
  "unique WebPs,",
  repos.length,
  "repositories. All product relationships verified.",
);
