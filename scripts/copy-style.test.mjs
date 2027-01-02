import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { NOT_RENDERED, VERBATIM, check, scan, total } from "./copy-style.mjs";

const script = path.resolve("scripts/copy-style.mjs");
const long = Array(70).fill("solder").join(" ") + ".";

// A throwaway tree with app/ files, checked by the real CLI.
function fixture(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "copy-style-"));
  for (const [f, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), body);
  }
  return dir;
}
const run = (dir, ...args) => spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: "utf8" });
const page = (...paragraphs) => `export default function Page() { return <main>${paragraphs.map((p) => `<p>${p}</p>`).join("")}</main>; }\n`;

test("the repository has no copy style violations", () => {
  const current = scan(".");
  assert.deepEqual(Object.entries(current).flatMap(([f, r]) => r.hits.map((h) => `${f}:${h.line} ${h.rule}`)), []);
});

test("any violation fails the check, and a clean tree passes", () => {
  const dir = fixture({ "app/a/page.tsx": page("Plain words about the board."), "lib/b.ts": "export const s = 1;\n" });
  const clean = run(dir);
  assert.equal(clean.status, 0);
  assert.match(clean.stdout, /Copy style clean/);

  fs.writeFileSync(path.join(dir, "app/a/page.tsx"), page("One — dash."));
  const dash = run(dir);
  assert.equal(dash.status, 1);
  assert.match(dash.stderr, /app\/a\/page\.tsx:1 \[em-dash/);

  fs.writeFileSync(path.join(dir, "app/a/page.tsx"), page("Plain words about the board."));
  fs.writeFileSync(path.join(dir, "lib/b.ts"), `export const s = { body: "We delve into the board layout today." };`);
  const tell = run(dir);
  assert.equal(tell.status, 1);
  assert.match(tell.stderr, /lib\/b\.ts:1 \[ai-tell/);

  fs.writeFileSync(path.join(dir, "lib/b.ts"), `export const s = { body: "${long}" };`);
  assert.equal(run(dir).status, 1);
});

test("there is no baseline to hide violations", () => {
  assert.equal(fs.existsSync("data/copy-style-baseline.json"), false);
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.equal(pkg.scripts["copy:baseline"], undefined);
  assert.match(pkg.scripts.check, /copy-style\.mjs/);
  // The old update flag no longer writes anything; it just runs the check.
  const dir = fixture({ "app/a/page.tsx": page("One — dash.") });
  assert.equal(run(dir, "--update").status, 1);
  assert.equal(fs.existsSync(path.join(dir, "data/copy-style-baseline.json")), false);
});

test("total counts violations per rule", () => {
  assert.deepEqual(total({ "a.ts": { counts: { "ai-tell": 1, "long-paragraph": 2, "em-dash": 0 } }, "b.ts": { counts: { "ai-tell": 0, "long-paragraph": 1, "em-dash": 3 } } }), { "ai-tell": 1, "long-paragraph": 3, "em-dash": 3 });
});

test("each rule finds its violation in JSX, TypeScript data and JSON", () => {
  assert.deepEqual(check("a.tsx", page(`Intro <a href="/x">link</a> ${long}`)).counts, { "ai-tell": 0, "long-paragraph": 1, "em-dash": 0 });
  assert.deepEqual(check("a.tsx", page("Short text — with a dash.")).counts, { "ai-tell": 0, "long-paragraph": 0, "em-dash": 1 });
  assert.deepEqual(check("a.ts", `export const s = { body: "We delve into the board layout today." };`).counts, { "ai-tell": 1, "long-paragraph": 0, "em-dash": 0 });
  assert.deepEqual(check("a.json", JSON.stringify({ note: "A seamless flow for makers and their boards." })).counts, { "ai-tell": 1, "long-paragraph": 0, "em-dash": 0 });
  // Code, class lists and proper names are not copy.
  assert.deepEqual(check("a.tsx", `const c = <div className="a b c d e f g h">x</div>; const f = "Unleashed Firmware by DarkFlippers";`).counts, { "ai-tell": 0, "long-paragraph": 0, "em-dash": 0 });
});

test("escaped em dashes count as em dashes", () => {
  assert.equal(check("a.tsx", page("One &mdash; two &#8212; three.")).counts["em-dash"], 2);
  assert.equal(check("a.ts", `export const s = "Plain \\u2014 words here.";`).counts["em-dash"], 1);
  assert.equal(check("a.json", JSON.stringify({ note: "Fast &mdash; and &#x2014; small." })).counts["em-dash"], 2);
});

test("only listed verbatim fields in listed files skip the rules", () => {
  const quote = "Building a robot lamp — a stunning year-end project and more...";
  // Exempt: an imported X post excerpt, which the importer truncates with an ellipsis.
  assert.deepEqual(check("data/x-demos.json", JSON.stringify([{ summary: quote }])).counts, { "ai-tell": 0, "long-paragraph": 0, "em-dash": 0 });
  // Not exempt: a summary ShipAtoms wrote (no ellipsis), or the same text as a title.
  assert.equal(check("data/x-demos.json", JSON.stringify([{ summary: "A robot lamp — built in a week." }])).counts["em-dash"], 1);
  assert.equal(check("data/x-demos.json", JSON.stringify([{ title: quote }])).counts["em-dash"], 1);
  // Not exempt: the same key in another file, or an editorial key in the same file.
  assert.equal(check("data/software.json", JSON.stringify([{ summary: quote }])).counts["em-dash"], 1);
  assert.equal(check("data/x-demos.json", JSON.stringify([{ summary: quote, note: "Our note — with a dash." }])).counts["em-dash"], 1);
  // A description that embeds the verbatim bio is checked without it, so its own dash still counts.
  const bio = "Building AI that reads the physical world — Cogitating.";
  assert.equal(check("data/authors.json", JSON.stringify({ a: { bio, description: "Raullen works on ESP32 boards. " + bio } })).counts["em-dash"], 0);
  assert.equal(check("data/authors.json", JSON.stringify({ a: { bio, description: "Raullen works on ESP32 boards — mostly. " + bio } })).counts["em-dash"], 1);
  // The list stays narrow: data files only, a few keys each.
  for (const [file, keys] of Object.entries(VERBATIM)) {
    assert.match(file, /^data\/[\w-]+\.json$/);
    assert.ok(Object.keys(keys).length === 1 && ["title", "summary", "bio"].includes(Object.keys(keys)[0]), file);
  }
});

test("each FAQ, table and list line in Markdown copy is scored on its own", () => {
  const faq = Array.from({ length: 4 }, (_, i) => `? Question ${i} about the board? | A short answer with about twenty plain words that explains one thing about soldering the header.`).join("\n");
  assert.equal(check("a.ts", "export default `## faq | Questions\n\n" + faq + "`;").counts["long-paragraph"], 0);
  assert.equal(check("a.ts", "export default `? One long answer | " + long + "`;").counts["long-paragraph"], 1);
  const prose = "Plain sentence about the board.\n" + long;
  assert.equal(check("a.ts", "export default `" + prose + "`;").counts["long-paragraph"], 1);
});

test("example prompt lines skip only the length rule", () => {
  assert.deepEqual(check("a.ts", "export default `Intro sentence here.\n\n> " + long + "`;").counts, { "ai-tell": 0, "long-paragraph": 0, "em-dash": 0 });
  assert.equal(check("a.ts", "export default `> Draft a seamless board — with two headers.`;").counts["em-dash"], 1);
  assert.equal(check("a.ts", "export default `> Draft a seamless board with two headers.`;").counts["ai-tell"], 1);
});

test("numbered list lines are scored on their own", () => {
  const steps = Array.from({ length: 5 }, (_, i) => `${i + 1}. Step ${i} checks one plain thing about the printed part before you go on.`).join("\n");
  assert.equal(check("a.ts", "export default `" + steps + "`;").counts["long-paragraph"], 0);
  assert.equal(check("a.ts", "export default `1. " + long + "`;").counts["long-paragraph"], 1);
});

test("only named records that no page renders skip the rules", () => {
  const long = Array(70).fill("solder").join(" ") + ".";
  assert.equal(check("data/vibe-platforms.json", JSON.stringify({ platforms: [{ notable_news: long }] })).counts["long-paragraph"], 0);
  assert.equal(check("data/vibe-platforms.json", JSON.stringify({ platforms: [{ verdict: long }] })).counts["long-paragraph"], 1);
  assert.equal(check("data/software.json", JSON.stringify([{ notable_news: long }])).counts["long-paragraph"], 1);
  for (const [file, keys] of Object.entries(NOT_RENDERED)) {
    assert.match(file, /^data\/[\w-]+\.json$/);
    assert.ok(keys.length <= 2, file);
  }
});
