import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { products, software } from "../lib/bench";
import research from "../data/research.json";
import { rows, files, fields, studies } from "../lib/public-catalog";
import { sources } from "../lib/source";
import { projects } from "../lib/catalog";
import { items, related } from "../lib/unified";
import { base, index } from "../lib/index";
test("research records point to indexed tools and identify sources", () => {
  assert.equal(new Set(research.map((r) => r.slug)).size, research.length);
  assert.equal(new Set(research.map((r) => r.kind)).size, 4);
  for (const r of research) {
    assert(index.has("/research/" + r.slug));
    assert(r.authors.length && r.paperLicense && r.date);
    assert.equal(Boolean(r.code), Boolean(r.codeLicense));
    assert.equal(Boolean(r.dataset), Boolean(r.dataLicense));
    for (const slug of r.projects) assert(index.has("/projects/" + slug));
  }
});
test("catalog downloads use the reviewed schema and stable checksums", () => {
  assert.deepEqual(
    rows.map((row) => row.repository),
    projects.filter((p) => sources[p.slug]).map((p) => p.url),
  );
  assert.deepEqual(
    projects.filter((p) => !sources[p.slug]),
    projects.filter((p) => p.robotArt),
  );
  for (const p of projects.filter((p) => p.license.includes("mixed"))) {
    assert.equal(rows.find((r) => r.repository === p.url)?.license, p.license);
  }
  assert.equal(
    rows.find((r) => r.repository === "https://github.com/resnbl/YAFC")
      ?.license,
    "Not stated",
  );
  assert.equal(rows.filter((r) => r.designChecked).length, 13);
  for (const r of rows) assert.deepEqual(Object.keys(r), Object.keys(fields));
  for (const f of files) {
    assert.equal(createHash("sha256").update(f.body).digest("hex"), f.sha);
    if (f.file === "unified.json") {
      const records = JSON.parse(f.body);
      assert.equal(records.length, items.length);
      for (const [i, item] of items.entries()) {
        assert.equal(records[i].url, base + item.href);
        assert.deepEqual(
          records[i].related,
          related(item.href).map((r) => base + r.href),
        );
      }
    } else if (f.file.endsWith("json"))
      assert.deepEqual(
        JSON.parse(f.body),
        f.file.startsWith("research")
          ? studies
          : f.file.startsWith("products")
            ? products
            : f.file.startsWith("software")
              ? software
              : rows,
      );
    else assert.equal(f.body.trim().split("\r\n").length, f.count + 1);
  }
});
test("featured assets contain no external resources or scripts", () => {
  for (const variant of ["dark", "light"]) {
    const svg = readFileSync("public/badges/" + variant + ".svg", "utf8");
    assert.match(svg, /Featured on ShipAtoms/);
    assert.doesNotMatch(svg, /script|href|image|foreignObject|url\(/i);
  }
});

test("published research keeps DOI, proceedings and preprint links in exports", () => {
  const paper = (slug: string) => studies.find((r) => r.entry.endsWith("/" + slug))?.paper;
  assert.equal(paper("omnisch"), "https://doi.org/10.1007/978-3-032-37044-0_38");
  assert.equal(paper("lmm4-ic4k"), "https://proceedings.mlr.press/v306/wang26fg.html");
  assert.equal(paper("omnicad"), "https://arxiv.org/abs/2608.22637");
});
