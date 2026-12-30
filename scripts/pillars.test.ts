import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { pillars } from "../lib/pillars";
import { resources } from "../lib/resources";
import { base, index } from "../lib";
import { digest, mapSections } from "../lib/exports";
import { GET } from "../app/sitemap/[file]/route";

const emoji =
  /[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u20E3]/u;
const overlap =
  /\b(ppg|photoplethysm\w*|hrv|spo2|pulse oxim\w*|sleep stag\w*|blood pressure|afib|heart rate|bvp|physiology|clinical algorithms?)\b/i;
test("seven hardware guides have distinct subjects and reciprocal routes", async () => {
  assert.equal(pillars.length, 7);
  assert.equal(
    new Set(pillars.map((p) => p.keyword.trim().toLowerCase())).size,
    7,
  );
  assert.equal(new Set(pillars.map((p) => p.href)).size, 7);
  const paths = pillars.flatMap((p) => p.paths);
  assert.equal(new Set(paths).size, paths.length);
  const llms = await digest(false).text();
  assert.ok(mapSections.includes("guides"));
  const xml = await GET(new Request(base), {
    params: Promise.resolve({ file: "guides.xml" }),
  }).then((r) => r.text());
  for (const p of pillars) {
    const r = resources.find(
      (r) => r.section === "guides" && r.slug === p.slug,
    )!;
    assert.ok(index.has(p.href) && r, p.href);
    assert.ok(r.faq.length >= 5 && r.faq.length <= 7);
    assert.ok(xml.includes("<loc>" + base + p.href + "</loc>"));
    assert.ok(llms.includes(base + p.href));
    assert.ok(p.paths.length > 0);
    for (const path of p.paths)
      assert.ok(
        index.has(path) && !pillars.some((other) => other.href === path),
        path,
      );
    assert.ok(
      pillars.some(
        (other) => other !== p && JSON.stringify(r.notes).includes(other.href),
      ),
      p.href,
    );
    for (const rule of [emoji, overlap])
      assert.doesNotMatch(JSON.stringify({ p, r }), rule);
  }
  for (const dir of ["lib/pillars", "components"])
    for (const file of readdirSync(dir)) {
      if (dir === "components" && !file.startsWith("Pillar")) continue;
      for (const rule of [emoji, overlap])
        assert.doesNotMatch(readFileSync(dir + "/" + file, "utf8"), rule);
    }
});
