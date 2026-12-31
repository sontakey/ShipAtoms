// Render the exact WebGL hero at fixed times, without starting Next or
// downloading models. Inspect the sheets before copying approved media.
import { stripTypeScriptTypes } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
import sharp from "sharp";
import { tsImport } from "tsx/esm/api";

const { devices, beat, period, opening } = await tsImport(
  "../../lib/construction.ts",
  import.meta.url,
);
const [job, dest] = process.argv.slice(2);
if (
  !["review", "render"].includes(job) ||
  !dest ||
  (resolve(dest) + sep).startsWith(resolve("public") + sep)
)
  throw Error(
    "Usage: node scripts/motion/hero.mjs review|render NEW_DIRECTORY",
  );
const read = (path) => readFileSync(path, "utf8");
const registry = JSON.parse(read("data/3d-models-registry.json"));
const data = (text) =>
  "data:text/javascript;base64," + Buffer.from(text).toString("base64");
const js = (name) => stripTypeScriptTypes(read("lib/" + name + ".ts"));
const mesh = js("heroSurface")
  .replace(
    '"fflate"',
    JSON.stringify(data(read("node_modules/fflate/esm/browser.js"))),
  )
  .replace('"./construction"', JSON.stringify(data(js("construction"))));
const code = js("heroBricks")
  .replace('"./heroShaders"', JSON.stringify(data(js("heroShaders"))))
  .replace('"./construction"', JSON.stringify(data(js("construction"))));
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--disable-background-networking"],
});
try {
  mkdirSync(dest);
  const page = await browser.newPage();
  await page.route(/^https?:/, (req) => req.abort());
  const field = await page.evaluate(
    async ([src, model, review]) => {
      const { surface } = await import(model);
      window.surface = surface;
      const { createStage } = await import(src);
      const canvas = document.createElement("canvas");
      // Use the loose-particle pass alone for the full-viewport still.
      // Its alpha channel also surrounds the square fallback films.
      let field;
      if (review) {
        canvas.width = 1920;
        canvas.height = 1200;
        const background = createStage(canvas);
        background.add(
          {
            vertices: new Float32Array(),
            cloud: new Float32Array(),
            count: 0,
            cell: 0.028,
          },
          0,
        );
        background.draw(0.5, {
          x: 960,
          y: 540,
          radius: 470,
          dark: false,
          fullBleed: true,
        });
        field = canvas.toDataURL("image/png").split(",")[1];
        background.dispose();
      }
      const stage = createStage(canvas);
      window.stage = stage;
      window.frame = ({ time, width, dark, angle }) => {
        if (canvas.width !== width) canvas.width = canvas.height = width;
        stage.draw(
          time,
          { x: width / 2, y: width / 2, radius: 0.441 * width, dark },
          0,
          0,
          angle,
        );
        const context = canvas.getContext("webgl2");
        if (context.isContextLost() || context.getError())
          throw Error("Hero render failed");
        return canvas.toDataURL("image/png").split(",")[1];
      };
      return field;
    },
    [data(code), data(mesh), job === "review"],
  );
  for (const [i, [slug]] of devices.entries()) {
    const asset = registry.find((m) => m.slug === slug).heroBricks;
    const bytes = readFileSync(asset.assetPath);
    if (createHash("sha256").update(bytes).digest("hex") !== asset.sha256)
      throw Error(slug);
    await page.evaluate(
      ([i, b64]) =>
        stage.add(
          surface(
            Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)),
            i,
          ),
          i,
        ),
      [i, bytes.toString("base64")],
    );
  }
  async function frame(time, width = 960, dark = false, angle) {
    return Buffer.from(
      await page.evaluate((args) => window.frame(args), {
        time,
        width,
        dark,
        angle,
      }),
      "base64",
    );
  }
  if (job === "review") {
    await sharp(Buffer.from(field, "base64"))
      .resize(1280)
      .linear([0, 0, 0, 1], [0, 0, 0, 0])
      .webp({ alphaQuality: 26, effort: 6 })
      .toFile(join(dest, "field.webp"));
    const captures = [];
    for (const [index, [slug]] of devices.entries()) {
      const time = (index + 0.45) * beat - opening;
      const reference = registry.find((m) => m.slug === slug).heroBricks
        .referenceImagePath;
      const row = [readFileSync(reference), await frame(time)];
      for (const yaw of [0, -Math.PI / 4, Math.PI / 2, Math.PI])
        row.push(
          await frame(time, 850, false, [index === 1 ? 0.45 : 0, yaw, 0]),
        );
      for (const [i, input] of row.entries()) {
        const thumb = await sharp(input)
          .resize(440, 440, { fit: "contain", background: "#edf4f1" })
          .png()
          .toBuffer();
        captures.push({ input: thumb, left: 440 * i, top: 440 * index });
      }
      await sharp(row[1])
        .webp({ quality: 94 })
        .toFile(join(dest, slug + ".webp"));
    }
    await sharp({
      create: {
        width: 440 * 6,
        height: 440 * devices.length,
        channels: 3,
        background: "#edf4f1",
      },
    })
      .composite(captures)
      .jpeg({ quality: 94 })
      .toFile(join(dest, "angles.jpg"));
    const shots = [];
    for (let i = 0; i < 32; i++) {
      const time = (i * period) / 32;
      const dark = i % 2 === 1;
      const input = await frame(time, 672, dark);
      shots.push({
        input: await sharp(input)
          .resize(336)
          .flatten({ background: dark ? "#14322e" : "#d8f3e9" })
          .png()
          .toBuffer(),
        top: Math.floor(i / 4) * 336,
        left: (i % 4) * 336,
      });
    }
    await sharp({
      create: {
        width: 336 * 4,
        height: 336 * 8,
        channels: 3,
        background: "#f4f8f4",
      },
    })
      .composite(shots)
      .jpeg({ quality: 94 })
      .toFile(join(dest, "cycle.jpg"));
  } else {
    const poster = await frame(0, 2048);
    await sharp(poster)
      .resize(1440)
      .webp({ quality: 85, alphaQuality: 86 })
      .toFile(join(dest, "stackchan.webp"));
    await sharp(poster)
      .resize(720)
      .webp({ quality: 84, alphaQuality: 85 })
      .toFile(join(dest, "stackchan-small.webp"));
    // Keep transparent frames for the two theme composites.
    for (const theme of ["day", "night"]) {
      const frames = join(dest, theme);
      mkdirSync(frames);
      for (let i = 0; i < period * 30; i++) {
        const image = await frame(i / 30, 1056, theme === "night");
        writeFileSync(join(frames, String(i).padStart(4, "0") + ".png"), image);
        if (i % 96 === 0) console.log(theme, i, "of", period * 30);
      }
    }
  }
} finally {
  await browser.close();
}
