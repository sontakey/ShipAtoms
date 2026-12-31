// Pack exactly the site's drawing functions and sets into a network-free
// page. Type-only imports disappear, so project data stays on the Node side.
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

export const dataUrl = (type, bytes) =>
  "data:" + type + ";base64," + Buffer.from(bytes).toString("base64");

export function localModule(name) {
  const source = stripTypeScriptTypes(
    readFileSync("lib/" + name + ".ts", "utf8"),
  );
  return dataUrl(
    "text/javascript",
    source.replace(
      /from\s+["']\.\/(motion[A-Za-z]+)["']/g,
      (_, module) => "from " + JSON.stringify(localModule(module)),
    ),
  );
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
