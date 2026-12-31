import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";

const cache = ".next/server/route-cache";
const outputs = new Map();
if (existsSync(cache)) {
  for (const file of readdirSync(cache, { recursive: true })) {
    const [kind, , marker, ...parts] = file.split(sep);
    if (marker !== "$") continue;
    if (
      !(kind === "APP_PAGE" && file.endsWith(".html")) &&
      !(kind === "APP_ROUTE" && /\.(xml|txt)\.body$/.test(file))
    )
      continue;
    const key = parts.join("/");
    assert.ok(!outputs.has(key), "Ambiguous prerender: " + key);
    outputs.set(key, join(cache, file));
  }
}
export function read(file) {
  const key = file.replace(/^\//, "");
  const output = outputs.get(key) ?? join(".next/server/app", key);
  assert.ok(
    existsSync(output),
    "Missing prerender in app or route-cache: " + key,
  );
  return readFileSync(output, "utf8");
}
