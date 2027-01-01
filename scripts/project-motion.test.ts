import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import films from "../data/project-films.json";
import registry from "../data/3d-models-registry.json";
import { projectLabel, projects } from "../lib/catalog";
import { sources } from "../lib/source";
import { voiceBySlug } from "../lib/voice";
import { currentFilm, motionFor } from "../lib/projectMotion";
import { renderers, subjects } from "../lib/motionArt";
import { sets } from "../lib/motionDirection";
import stages from "../data/motion-stages.json";
import { storyFor } from "../lib/motionStory";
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
      const { cues, set, backdrop, rhythm } = motion.scene;
      assert.ok(sets.includes(set), p.slug);
      const { stage, variant, camera } = motion.scene;
      assert.equal(typeof renderers[stage], "function", p.slug);
      assert.deepEqual({ stage, variant, camera }, stages[set], p.slug);
      assert.equal(backdrop, "/motion/sets/" + set + ".webp");
      assert.ok(cues.length >= 2 && cues.length <= 4, p.slug);
      assert.ok(
        cues.every((c) => c.label.trim()),
        p.slug,
      );
      assert.ok(rhythm.length && rhythm.every((n) => n > 0 && n <= 14), p.slug);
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
  assert.equal(generic.scene.stage, "bytes");
  assert.equal(generic.reference, future.url);
  const addition = motionFor({ ...future, category: "PCB design" });
  assert.ok("scene" in addition);
  assert.equal(addition.scene.subject, "traces");
  assert.equal(addition.scene.stage, "circuit");
  assert.ok(sets.includes(addition.scene.set));
  const changed = motionFor({ ...future, slug: "demo--different" });
  assert.ok("scene" in changed);
  assert.notEqual(changed.scene.seed, generic.scene.seed);
});

test("updating the same entry changes its artwork and shot order from project evidence", () => {
  const scene = (summary: string) => {
    const motion = motionFor({
      name: "Test bench",
      repo: "demo/test",
      slug: "demo--test",
      url: "https://github.com/demo/test",
      category: "Other",
      summary,
      groups: [],
      capabilities: [],
    });
    assert.ok("scene" in motion);
    return [motion.scene.stage, ...motion.scene.cues.map((c) => c.kind)];
  };
  assert.deepEqual(scene("LoRa mesh network with position sharing."), [
    "landscape",
    "mesh",
    "locate",
    "reroute",
  ]);
  assert.deepEqual(scene("Sky map for satellite LTE and terrestrial towers."), [
    "landscape",
    "orbit",
    "pass",
    "ground",
  ]);
  assert.deepEqual(
    scene(
      "Earphone sensors measure motion, pulse, skin temperature and pressure.",
    ),
    ["instrument", "tilt", "pulse", "heat", "pressure"],
  );
  assert.deepEqual(scene("Haptic knob with virtual detents and end stops."), [
    "control",
    "dial",
    "detents",
    "stops",
  ]);
  assert.deepEqual(scene("Addressable RGB LEDs over Wi-Fi."), [
    "light",
    "radio",
    "light",
    "pixels",
  ]);
});

test("speech triggers and processing locations affect the sequence", () => {
  const voice = (summary: string, processing: string) =>
    storyFor("voice", "Speech", {
      name: "Speaker",
      groups: [],
      capabilities: [],
      summary,
      voice: { summary, processing, group: "Assistants", explanation: "" },
    }).cues.map((c) => c.kind);
  assert.deepEqual(voice("Wake word and an OLED display.", "On device"), [
    "wake",
    "local",
    "pixels",
  ]);
  assert.deepEqual(
    voice("Push to talk with Whisper and Piper.", "Local server"),
    ["press", "text", "server", "spectrum"],
  );
  assert.deepEqual(voice("Microphone input and spoken replies.", "Cloud"), [
    "voice",
    "cloud",
    "voice",
  ]);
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
  for (const [slug, kinds] of Object.entries({
    "rzeldent--esp32cam-rtsp": ["focus", "pixels", "stream"],
    "crosspoint-reader--crosspoint-reader": ["pixels", "text"],
  })) {
    const motion = motionFor(projects.find((p) => p.slug === slug)!);
    if ("scene" in motion)
      assert.deepEqual(
        motion.scene.cues.map((c) => c.kind),
        kinds,
      );
  }
});

test("the motion follows the mechanism even when projects share a category", () => {
  const examples = {
    "pollen-robotics--reachy_mini": ["companion", "gesture"],
    "peng-zhihui--electronbot": ["companion", "gesture"],
    "pollen-robotics--microduck": ["robot", "gait"],
    "snakers4--silero-vad": ["captions", "activity"],
    "reaganhoo--esp32-gemini-stt-guide": ["captions", "text"],
    "ricardoquesada--bluepad32": ["display", "press"],
    "openstickcommunity--gp2040-ce": ["display", "press"],
    "espressif--esp-who": ["vision", "focus"],
    "orcaslicer--orcaslicer": ["fabrication", "layers"],
    "wled--wled": ["light", "light"],
  };
  for (const [slug, [stage, action]] of Object.entries(examples)) {
    const motion = motionFor(projects.find((p) => p.slug === slug)!);
    if ("film" in motion) continue;
    const { scene } = motion;
    assert.equal(scene.stage, stage, slug);
    assert.ok(
      scene.cues.some((c) => c.kind === action),
      slug,
    );
    if (action === "activity")
      assert.ok(!scene.cues.some((c) => c.kind === "text"));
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
  altered.find((m) => m.slug === "project-sets")!.files!["sky.webp"] =
    "0".repeat(64);
  const errors = motionErrors(altered, changed).join("\n");
  assert.match(errors, /changed motion asset/);
  assert.match(errors, /invalid project film review/);
  assert.match(errors, /unregistered motion illustration/);
  assert.match(errors, /sets\/sky\.webp: missing or changed motion asset/);
  assert.match(motionErrors(registry, {}).join("\n"), /missing film review/);
});

test("each environment has a renderer and a unique camera and set variant", () => {
  const used = new Set<string>();
  for (const set of sets) {
    const { stage, variant, camera } = stages[set];
    assert.ok(Object.hasOwn(renderers, stage), set);
    assert.equal(camera.length, 4, set);
    assert.ok(camera.every(Number.isFinite), set);
    assert.ok(camera[2] > 0 && camera[1] > 0 && camera[1] < 90, set);
    const key = stage + "/" + variant;
    assert.ok(!used.has(key), set);
    used.add(key);
  }
  assert.deepEqual(
    new Set(Object.values(stages).map((s) => s.stage)),
    new Set(Object.keys(renderers)),
  );
});

test("a stale film falls back to the relevant miniature", () => {
  const p = projects.find((p) => p.slug === "ruvnet--ruview")!;
  const fallback = motionFor({ ...p, slug: "demo--revised-ruview" });
  assert.ok("scene" in fallback);
  assert.equal(fallback.scene.stage, "room");
  assert.equal(fallback.scene.label, "Motion sensing");
});

test("backdrops, stills and their camera definitions are reviewed together", () => {
  const broken = structuredClone(registry);
  const art = broken.find((m) => m.slug === "project-illustrations")!;
  const sets = broken.find((m) => m.slug === "project-sets")!;
  Reflect.deleteProperty(art.posters!, "sky.webp");
  Reflect.deleteProperty(sets.files!, "home.webp");
  sets.manifestSha256 = "0".repeat(64);
  art.reviewedAt = "";
  art.comparisons!["docs/model-verification/project-motion-review.webp"] =
    "0".repeat(64);
  const errors = motionErrors(broken, films).join("\n");
  assert.match(errors, /sky: missing matching illustration/);
  assert.match(errors, /home: missing matching backdrop/);
  assert.match(errors, /changed motion stage manifest/);
  assert.match(errors, /missing illustration review/);
  assert.match(errors, /changed motion comparison/);
});

test("the full set of approved Vork backdrops decodes at 1440 × 810", async () => {
  const approved = registry.find((m) => m.slug === "project-sets")!.files!;
  assert.deepEqual(
    Object.keys(approved).sort(),
    sets.map((s) => s + ".webp").sort(),
  );
  for (const name of Object.keys(approved)) {
    const { info } = await sharp("public/motion/sets/" + name)
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(info.width, 1440, name);
    assert.equal(info.height, 810, name);
  }
});

test("all fallback stills and film posters decode at 16:9", async () => {
  const stills = registry.find(
    (m) => m.slug === "project-illustrations",
  )!.posters!;
  assert.deepEqual(
    Object.keys(stills).sort(),
    sets.map((s) => s + ".webp").sort(),
  );
  for (const name of [
    ...sets.map((s) => "illustrations/" + s + ".webp"),
    ...Object.keys(films).map((slug) => slug + "/poster.webp"),
  ]) {
    const { info } = await sharp("public/motion/" + name)
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.ok(info.width >= 768, name);
    assert.equal(info.width * 9, info.height * 16);
  }
});
