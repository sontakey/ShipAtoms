// Exercise the production route, including redirects and complete streamed bodies.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const base = process.env.BASE ?? "http://127.0.0.1:3000";
const hub = JSON.parse(readFileSync("data/flash-hub.json", "utf8"));
const pending = hub.entries.flatMap((entry) => entry.parts ?? []);
const results = [];

async function verify() {
  while (pending.length) {
    const part = pending.shift();
    const response = await fetch(base + "/api/flash-binary?id=" + part.id);
    const bytes = Buffer.from(await response.arrayBuffer());
    const valid =
      response.ok &&
      bytes.length === part.size &&
      createHash("sha256").update(bytes).digest("hex") === part.sha256;
    if (!valid) console.error(part.id, response.status, bytes.length);
    results.push({
      id: part.id,
      size: bytes.length,
      valid,
      status: response.status,
    });
  }
}
await Promise.all([verify(), verify()]);
if (process.env.SCENE_SHOTS)
  writeFileSync(
    process.env.SCENE_SHOTS + "/api.json",
    JSON.stringify(results, null, 2),
  );
console.log(
  results.length,
  "assets checked,",
  results.filter((x) => !x.valid).length,
  "failures",
);
assert(results.length && results.every((x) => x.valid));
for (const path of ["/llms.txt", "/llms-full.txt", "/sitemap/flash.xml"]) {
  const response = await fetch(base + path);
  const body = await response.text();
  assert(response.ok);
  for (const b of hub.boards)
    assert(body.includes("/flash/" + b.slug), path + " missing " + b.slug);
  for (const p of Object.values(hub.projects))
    assert(body.includes("/flash/apps/" + p.slug), path + " missing " + p.slug);
  console.log(
    path,
    hub.boards.length,
    "boards and",
    Object.keys(hub.projects).length,
    "apps listed",
  );
}
