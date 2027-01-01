// Pack exactly the site's drawing functions and sets into a network-free
// page. Type-only imports disappear, so project data stays on the Node side.
import { readFileSync } from "node:fs";
import { buildSync } from "esbuild";

export const dataUrl = (type, bytes) =>
  "data:" + type + ";base64," + Buffer.from(bytes).toString("base64");

export function localModule(name) {
  if (!/^motion[A-Za-z]+$/.test(name)) throw Error("Invalid motion module");
  // Bundle shared camera, drawing and rig modules once, even when several
  // sets import them. The browser runs the same source as the site.
  const { outputFiles } = buildSync({
    entryPoints: ["lib/" + name + ".ts"],
    bundle: true,
    platform: "browser",
    format: "esm",
    target: "es2022",
    minify: true,
    write: false,
  });
  return dataUrl("text/javascript", outputFiles[0].contents);
}

export function localSets(scenes) {
  const assets = new Set(scenes.map((s) => s.backdrop));
  return Object.fromEntries(
    [...assets].map((path) => {
      if (!/^\/motion\/sets\/[a-z]+\.webp$/.test(path))
        throw Error("Invalid project backdrop");
      return [path, dataUrl("image/webp", readFileSync("public" + path))];
    }),
  );
}
