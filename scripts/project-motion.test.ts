import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import films from "../data/project-films.json";
import registry from "../data/3d-models-registry.json";
import { projectLabel, projects } from "../lib/catalog";
import { sources } from "../lib/source";
import { voiceBySlug } from "../lib/voice";
import { currentFilm, motionFor } from "../lib/projectMotion";
import { subjects } from "../lib/motionArt";
import { motionErrors } from "./verify-integrity.mjs";

test("every catalog project gets one stable animation with its own reference", () => {
  const recipes = new Set();
  for (const p of projects) {
    const motion = motionFor(p);
    assert.deepEqual(motion, motionFor(p));
    assert.ok(motion.description.trim() && motion.title.trim(), p.slug);
    assert.ok(
      motion.reference === p.url ||
        motion.reference.startsWith(p.url + "/blob/"),
      p.slug,
    );
    assert.equal("scene" in motion, !("film" in motion));
    if ("scene" in motion) {
      assert.ok(subjects.includes(motion.scene.subject), p.slug);
      assert.equal(motion.scene.name, projectLabel(p.repo) ? p.repo : p.name);
      assert.ok(Number.isInteger(motion.scene.seed));
      assert.ok(!recipes.has(JSON.stringify(motion.scene)), p.slug);
      recipes.add(JSON.stringify(motion.scene));
      const voice = voiceBySlug.get(p.slug);
      if (voice) {
        assert.ok(motion.reference.includes("/" + voice.revision + "/"));
        assert.ok(motion.scene.label.includes(voice.processing));
      }
    } else {
      for (const url of Object.values(motion.film)) {
        assert.ok(url.startsWith("/motion/" + p.slug + "/"));
        assert.match(url, /\?v=[a-f0-9]{12}$/);
      }
    }
  }
});

test("future entries need no special film, product model, network access or per-slug configuration", () => {
  const future = {
    name: "New example",
    repo: "demo/future",
    url: "https://github.com/demo/future",
    slug: "demo--future",
    category: "Other",
    groups: [],
    capabilities: [],
    summary: "A new project.",
  };
  const generic = motionFor(future);
  assert.ok("scene" in generic);
  assert.equal(generic.scene.subject, "bits");
  assert.equal(generic.reference, future.url);
  const addition = motionFor({ ...future, category: "PCB design" });
  assert.ok("scene" in addition);
  assert.equal(addition.scene.subject, "traces");
  const changed = motionFor({ ...future, slug: "demo--different" });
  assert.ok("scene" in changed);
  assert.notEqual(changed.scene.seed, generic.scene.seed);
});

test("a project's purpose takes priority over incidental hardware examples", () => {
  const examples = {
    "meshtastic--firmware": "mesh",
    "expresslrs--expresslrs": "radio",
    "espressif--esp-sr": "wake",
    "espressif--esp-who": "pixels",
    "dalathegreat--battery-emulator": "scope",
    "pollen-robotics--microduck": "joints",
    "keven-crick--esp32-space-observatory": "orbit",
    "orcaslicer--orcaslicer": "layers",
  };
  for (const [slug, subject] of Object.entries(examples)) {
    const p = projects.find((p) => p.slug === slug)!;
    const motion = motionFor(p);
    if ("film" in motion) continue;
    assert.equal(motion.scene.subject, subject, slug);
  }
});

test("a film is used only for the reviewed repository and revision", () => {
  for (const [slug, film] of Object.entries(films)) {
    const project = projects.find((p) => p.slug === slug)!;
    assert.equal(currentFilm(project, film.revision), film);
    assert.equal(
      currentFilm({ ...project, repo: "another/repo" }, film.revision),
      undefined,
    );
    assert.equal(currentFilm(project, "0".repeat(40)), undefined);
    assert.equal(currentFilm(project, undefined), undefined);
    const current = sources[slug].sha === film.revision;
    assert.equal("film" in motionFor(project), current);
  }
});

test("the approval gate catches missing reviews, changed video and a swapped illustration module", () => {
  assert.deepEqual(motionErrors(registry, films), []);
  const changed = structuredClone(films);
  changed["ruvnet--ruview"].files["product.mp4"] = "0".repeat(64);
  changed["ahujasid--mcp-for-blender"].repo = "demo/new";
  const altered = structuredClone(registry);
  altered.find((m) => m.slug === "project-illustrations")!.modulePath =
    "lib/daylight.ts";
  const errors = motionErrors(altered, changed).join("\n");
  assert.match(errors, /changed motion asset/);
  assert.match(errors, /invalid project film review/);
  assert.match(errors, /unregistered motion illustration/);
  assert.match(motionErrors(registry, {}).join("\n"), /missing film review/);
});

test("all fallback stills and film posters decode at 16:9", async () => {
  const stills = registry.find(
    (m) => m.slug === "project-illustrations",
  )!.posters!;
  assert.deepEqual(
    Object.keys(stills).sort(),
    subjects.map((s) => s + ".webp").sort(),
  );
  for (const name of [
    ...subjects.map((s) => "illustrations/" + s + ".webp"),
    ...Object.keys(films).map((slug) => slug + "/poster.webp"),
  ]) {
    const { info } = await sharp("public/motion/" + name)
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.ok(info.width >= 768, name);
    assert.equal(info.width * 9, info.height * 16);
  }
});
