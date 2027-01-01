// Offline renderer for the exact same canvas code used on a project page.
// Run from the repo root. No server, fetches, wall clock or browser recording.
import { localModule, localSets } from "./modules.mjs";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tsImport } from "tsx/esm/api";
import { chromium } from "playwright";
import sharp from "sharp";

const { motionFor } = await tsImport(
  "../../lib/projectMotion.ts",
  import.meta.url,
);
const projects = JSON.parse(readFileSync("data/projects.json", "utf8"));

const stages = JSON.parse(readFileSync("data/motion-stages.json", "utf8"));

// The stills must be reproducible even if the catalog changes order or the
// last project using a set is retired. Give each set a neutral performance.
function posterScene(set) {
  const spec = stages[set];
  const defaults = {
    speech: "voice spectrum",
    record: "voice spectrum",
    network: "stream server",
    room: "voice server",
    companion: "voice joints",
    captions: "voice text",
    fabrication: "profile layers",
    design: "sketch profile",
    robot: "tilt gait joints",
    landscape: "radio link",
    circuit: "pads traces digital",
    control: "dial stops",
    instrument: "scope digital",
    power: "scope charge",
    display: "press pixels",
    vision: "focus pixels scan",
    light: "light pixels",
    bytes: "text bits",
  };
  const overrides = {
    onair: "voice server pixels",
    library: "press cloud pixels",
    broadcast: "voice cloud",
    console: "wake server",
    booth: "wake spectrum",
    home: "radio scope",
    flat: "radio lamp",
    reader: "text spectrum",
    narrator: "text spectrum",
    plotter: "digital travel",
    layout: "grid profile",
    blueprint: "honeycomb profile",
    linkage: "joints tilt",
    assembly: "joints tilt",
    valley: "mesh reroute",
    ridge: "radio tilt",
    sky: "orbit pass ground",
    forecast: "weather route",
    streets: "locate route",
    lake: "locate route",
    dial: "dial detents stops",
    sensor: "pulse heat",
    probe: "tilt pressure",
    solar: "sun charge",
    paper: "pixels text",
    ink: "pixels text",
    clock: "pixels clock",
    timepiece: "pixels clock",
    capture: "focus pixels stream",
    logic: "digital bits",
  };
  const kinds = (overrides[set] ?? defaults[spec.stage]).split(" ");
  return {
    ...spec,
    set,
    backdrop: "/motion/sets/" + set + ".webp",
    name: "ShipAtoms",
    label: "",
    seed: 0x6789abcd,
    rhythm: [2, 3, 5, 8, 13, 8, 5, 3],
    cues: kinds.map((kind) => ({ kind, label: "" })),
  };
}

const [command, output, slug] = process.argv.slice(2);
if (
  command !== "check" &&
  (!["frames", "posters", "review"].includes(command) || !output)
) {
  throw new Error(
    "Usage: node scripts/motion/illustrate.mjs check | frames|posters|review OUTPUT [SLUG]",
  );
}
const catalog = projects.map((p) => [p.slug, motionFor(p)]);
const item = catalog.find(([key]) => key === slug)?.[1];
if (command === "frames") {
  if (!item) throw new Error("Unknown project: " + slug);
  if (item.film) throw new Error("Use the reviewed film for " + slug);
}
if (output) mkdirSync(output, { recursive: true });
const url = (mime, data) =>
  "data:" + mime + ";base64," + Buffer.from(data).toString("base64");
const font = (name) =>
  url("font/woff2", readFileSync("public/fonts/" + name + ".woff2"));
const js = localModule("motionArt");
const scenes = catalog.flatMap(([, m]) => (m.scene ? [m.scene] : []));
const stills = Object.keys(stages).map(posterScene);
const plates = item?.scene
  ? [item.scene]
  : command === "check"
    ? scenes
    : stills;
const browser = await chromium.launch({
  args: ["--disable-background-networking"],
});
try {
  const page = await browser.newPage();
  await page.route(/^https?:/, (r) => r.abort());
  const width = command === "check" ? 384 : command === "posters" ? 768 : 1440;
  await page.setContent(`<style>
    @font-face{font-family:Switzer;src:url(${font("switzer-600")});font-weight:600}
    @font-face{font-family:Plex;src:url(${font("field-mono")});font-weight:500}
  </style><canvas width="${width}" height="${(width * 9) / 16}"></canvas>`);
  const duration = await page.evaluate(
    async ([src, plates]) => {
      const art = await import(src);
      const sets = {};
      await Promise.all(
        Object.entries(plates).map(async ([name, file]) => {
          const image = new Image();
          image.src = file;
          await image.decode();
          sets[name] = image;
        }),
      );
      const canvas = document.querySelector("canvas");
      const ctx = canvas.getContext("2d", {
        willReadFrequently: canvas.width === 384,
      });
      const fonts = { sans: "Switzer", mono: "Plex" };
      await Promise.all([
        document.fonts.load("600 36px Switzer"),
        document.fonts.load("500 22px Plex"),
      ]);
      window.frame = (scene, time, labels) => {
        art.drawFrame(
          ctx,
          scene,
          time,
          labels ? fonts : undefined,
          sets[scene.backdrop],
        );
        return canvas.toDataURL("image/png").split(",")[1];
      };
      const signatures = new Map();
      window.checkScene = (scene) => {
        const pixels = (time, isolate = false) => {
          art.drawFrame(
            ctx,
            scene,
            time,
            undefined,
            isolate ? undefined : sets[scene.backdrop],
          );
          return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        };
        const diff = (a, b) => {
          let sum = 0;
          for (let i = 0; i < a.length; i += 4) {
            sum +=
              Math.abs(a[i] - b[i]) +
              Math.abs(a[i + 1] - b[i + 1]) +
              Math.abs(a[i + 2] - b[i + 2]);
          }
          return sum / (a.length * 0.75);
        };
        // Check the actual splice at 30 fps against the frames on both sides.
        // Comparing just zero and duration would only test the clock's modulo.
        const frame = 1 / 30;
        const first = pixels(0),
          last = pixels(art.duration - frame);
        if (diff(first, pixels(art.duration)) !== 0)
          throw Error("Loop does not close for " + scene.name);
        const seam = diff(last, first);
        const before = diff(pixels(art.duration - 2 * frame), last);
        const after = diff(first, pixels(frame));
        const ratio = seam / Math.max(0.05, before, after);
        // Measure action on a solid background. Captions and camera movement
        // over the baked scenery cannot pass this test by themselves.
        const shots = scene.cues.map((_, i) =>
          pixels((art.duration * (i + 0.23)) / scene.cues.length, true),
        );
        const action = Math.max(
          ...shots.slice(1).map((s) => diff(shots[0], s)),
        );
        let bright = 0;
        for (let i = 0; i < first.length; i += 4)
          if (Math.max(first[i], first[i + 1], first[i + 2]) > 93) bright++;
        if (action < 0.2 || bright < 100)
          throw Error("Blank or frozen scene for " + scene.name);
        const signature = shots
          .map((pix) => {
            let n = 0;
            for (let i = 0; i < pix.length; i += 4)
              n = Math.imul(
                n ^ ((pix[i] << 16) | (pix[i + 1] << 8) | pix[i + 2]),
                16777619,
              );
            return n >>> 0;
          })
          .join("/");
        if (signatures.has(signature))
          throw Error(
            "Identical artwork: " +
              scene.name +
              " and " +
              signatures.get(signature),
          );
        signatures.set(signature, scene.name);
        // Minor discrete events (a byte or a camera sample) are expected.
        // A cut that dwarfs both adjoining steps indicates an unlooped rig.
        if (ratio > 3 && seam > 0.5)
          throw Error(
            "Abrupt transition at the loop boundary for " + scene.name,
          );
      };
      return art.duration;
    },
    [js, localSets(plates)],
  );
  async function render(scene, time) {
    const encoded = await page.evaluate(
      (args) => window.frame(...args),
      [scene, time, command !== "posters"],
    );
    return Buffer.from(encoded, "base64");
  }
  if (command === "check") {
    await page.evaluate((all) => all.forEach(window.checkScene), scenes);
    console.log(
      "Verified distinct artwork, movement and loop closure for",
      scenes.length,
      "project illustrations",
    );
  } else if (command === "frames") {
    for (let i = 0; i < duration * 30; i++) {
      writeFileSync(
        join(output, String(i).padStart(3, "0") + ".png"),
        await render(item.scene, i / 30),
      );
    }
  } else if (command === "review" && slug) {
    if (!item?.scene) throw Error("Unknown illustration: " + slug);
    for (const [i, cue] of item.scene.cues.entries()) {
      const time = ((i + 0.18) * duration) / item.scene.cues.length;
      await sharp(await render(item.scene, time))
        .resize(960)
        .jpeg({ quality: 95 })
        .toFile(join(output, slug + "-" + i + "-" + cue.kind + ".jpg"));
    }
  } else if (command === "posters") {
    for (const scene of stills) {
      // Freeze a complete line of type and a nearly finished print.
      const hold = { captions: 2.1, fabrication: 2.6 }[scene.stage] ?? 0;
      await sharp(await render(scene, hold))
        .webp({ quality: 88 })
        .toFile(join(output, scene.set + ".webp"));
    }
  } else {
    // Keep a single printable index as well as larger frames for inspection.
    const columns = 5,
      w = 480,
      h = 270;
    const index = [];
    for (const [i, fallback] of stills.entries()) {
      const scene = scenes.find((s) => s.set === fallback.set) ?? fallback;
      for (const t of [0, 2.37, 4.91, 6.8]) {
        const frame = await render(scene, t);
        await sharp(frame)
          .resize(960)
          .jpeg({ quality: 95 })
          .toFile(join(output, scene.set + "-" + t + ".jpg"));
        if (t === 0) {
          const left = (i % columns) * w,
            top = Math.floor(i / columns) * (h + 30);
          const label = Buffer.from(
            `<svg width="${w}" height="30"><text x="16" y="21" font-size="16" fill="#94eec8" font-family="monospace">${scene.stage} · ${scene.set}</text></svg>`,
          );
          index.push(
            { input: await sharp(frame).resize(w).png().toBuffer(), left, top },
            { input: label, left, top: top + h },
          );
        }
      }
    }
    await sharp({
      create: {
        width: columns * w,
        height: Math.ceil(stills.length / columns) * (h + 30),
        channels: 3,
        background: "#081419",
      },
    })
      .composite(index)
      .webp({ quality: 92 })
      .toFile(join(output, "project-motion-review.webp"));
  }
} finally {
  await browser.close();
}
