// Offline renderer for the exact same canvas code used on a project page.
// Run from the repo root. No server, fetches, wall clock or browser recording.
import { stripTypeScriptTypes } from "node:module";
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
const js = stripTypeScriptTypes(readFileSync("lib/motionArt.ts", "utf8"));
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
  const { subjects, duration } = await page.evaluate(
    async (src) => {
      const art = await import(src);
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
        art.drawFrame(ctx, scene, time, labels ? fonts : undefined);
        return canvas.toDataURL("image/png").split(",")[1];
      };
      window.checkScene = (scene) => {
        const pixels = (time) => {
          art.drawFrame(ctx, scene, time);
          return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        };
        // Check the artwork itself. Labels are deliberately off for this pass.
        const first = pixels(0);
        const middle = pixels(2.37);
        const loop = pixels(art.duration);
        let changed = 0,
          bright = 0;
        for (let i = 1; i < first.length; i += 4) {
          if (first[i] !== loop[i])
            throw new Error("Loop does not close for " + scene.name);
          if (first[i] > 93) bright++;
          if (Math.abs(first[i] - middle[i]) > 10) changed++;
        }
        if (changed < 15 || bright < 100)
          throw new Error("Blank or frozen scene for " + scene.name);
      };
      return { subjects: art.subjects, duration: art.duration };
    },
    url("text/javascript", js),
  );
  async function render(scene, time) {
    const encoded = await page.evaluate(
      (args) => window.frame(...args),
      [scene, time, command !== "posters"],
    );
    return Buffer.from(encoded, "base64");
  }
  if (command === "check") {
    const scenes = catalog.flatMap(([, motion]) =>
      motion.scene ? [motion.scene] : [],
    );
    await page.evaluate((all) => all.forEach(window.checkScene), scenes);
    console.log(
      "Verified artwork, movement and loop closure for",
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
  } else {
    for (const subject of subjects) {
      const example = catalog.find(
        ([, motion]) => motion.scene?.subject === subject,
      );
      const scene = example?.[1].scene ?? {
        subject,
        name: "ShipAtoms",
        label: subject,
        seed: 1,
      };
      if (command === "posters") {
        const art = { subject, name: "ShipAtoms", label: "", seed: 0x6789abcd };
        await sharp(await render(art, 0))
          .webp({ quality: 85 })
          .toFile(join(output, subject + ".webp"));
      } else {
        for (const t of [0, 2.37, 4.91, 6.8]) {
          await sharp(await render(scene, t))
            .resize(800)
            .jpeg({ quality: 95 })
            .toFile(join(output, subject + "-" + t + ".jpg"));
        }
      }
    }
  }
} finally {
  await browser.close();
}
