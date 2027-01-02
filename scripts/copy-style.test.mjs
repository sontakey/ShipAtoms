import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { BASELINE, NOT_RENDERED, VERBATIM, check, compare, ratchet, scan, total } from "./copy-style.mjs";

const script = path.resolve("scripts/copy-style.mjs");
const long = Array(70).fill("solder").join(" ") + ".";

// A throwaway tree with app/ files and its own baseline, checked by the real CLI.
function fixture(files, baseline) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "copy-style-"));
  for (const [f, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), body);
  }
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  if (baseline) fs.writeFileSync(path.join(dir, BASELINE), JSON.stringify(baseline));
  return dir;
}
const run = (dir, ...args) => spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: "utf8" });
const page = (...paragraphs) => `export default function Page() { return <main>${paragraphs.map((p) => `<p>${p}</p>`).join("")}</main>; }\n`;

test("the repository is within its copy style baseline", () => {
  const baseline = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
  const { over } = compare(scan("."), baseline);
  assert.deepEqual(over.map((o) => `${o.file} ${o.rule} ${o.count}>${o.cap}`), []);
  for (const [file, caps] of Object.entries(baseline)) {
    assert.ok(fs.existsSync(file), "baseline lists a missing file: " + file);
    assert.ok(Object.values(caps).every((n) => n > 0), "baseline keeps a zero cap: " + file);
  }
});

test("each rule finds its violation in JSX, TypeScript data and JSON", () => {
  assert.deepEqual(check("a.tsx", page(`Intro <a href="/x">link</a> ${long}`)).counts, { "ai-tell": 0, "long-paragraph": 1, "em-dash": 0 });
  assert.deepEqual(check("a.tsx", page("Short text — with a dash.")).counts, { "ai-tell": 0, "long-paragraph": 0, "em-dash": 1 });
  assert.deepEqual(check("a.ts", `export const s = { body: "We delve into the board layout today." };`).counts, { "ai-tell": 1, "long-paragraph": 0, "em-dash": 0 });
  assert.deepEqual(check("a.json", JSON.stringify({ note: "A seamless flow for makers and their boards." })).counts, { "ai-tell": 1, "long-paragraph": 0, "em-dash": 0 });
  // Code, class lists and proper names are not copy.
  assert.deepEqual(check("a.tsx", `const c = <div className="a b c d e f g h">x</div>; const f = "Unleashed Firmware by DarkFlippers";`).counts, { "ai-tell": 0, "long-paragraph": 0, "em-dash": 0 });
});

test("a new violation fails, in an existing file or a new one", () => {
  const dir = fixture({ "app/a/page.tsx": page("One — dash.") }, { "app/a/page.tsx": { "em-dash": 1 } });
  assert.equal(run(dir).status, 0);

  fs.writeFileSync(path.join(dir, "app/a/page.tsx"), page("One — dash.", "Two — dashes."));
  const over = run(dir);
  assert.equal(over.status, 1);
  assert.match(over.stderr, /app\/a\/page\.tsx: em-dash 2 > allowed 1/);

  fs.writeFileSync(path.join(dir, "app/a/page.tsx"), page("One — dash."));
  fs.writeFileSync(path.join(dir, "app/b.tsx"), page("We delve into the board layout."));
  const fresh = run(dir);
  assert.equal(fresh.status, 1);
  assert.match(fresh.stderr, /app\/b\.tsx: ai-tell 1 > allowed 0/);
});

test("fixing copy forces the baseline down, and updates never raise it", () => {
  const baseline = { "app/a/page.tsx": { "em-dash": 2, "long-paragraph": 1 } };
  const dir = fixture({ "app/a/page.tsx": page("One — dash.", "Two — dashes.", long) }, baseline);
  assert.equal(run(dir).status, 0);

  // Fix one dash and the long paragraph: the check asks for a lower baseline.
  fs.writeFileSync(path.join(dir, "app/a/page.tsx"), page("One — dash.", "Two dashes."));
  const stale = run(dir);
  assert.equal(stale.status, 1);
  assert.match(stale.stderr, /npm run copy:baseline/);

  assert.equal(run(dir, "--update").status, 0);
  const lowered = JSON.parse(fs.readFileSync(path.join(dir, BASELINE), "utf8"));
  assert.deepEqual(lowered, { "app/a/page.tsx": { "em-dash": 1 } });
  assert.ok(total(lowered)["em-dash"] < total(baseline)["em-dash"]);
  assert.equal(run(dir).status, 0);

  // A regression cannot be written into the baseline.
  fs.writeFileSync(path.join(dir, "app/a/page.tsx"), page("One — dash.", "Two — dashes."));
  assert.equal(run(dir, "--update").status, 1);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, BASELINE), "utf8")), lowered);
});

test("ratchet only lowers caps and drops fixed files", () => {
  const current = { "a.ts": { counts: { "ai-tell": 0, "long-paragraph": 5, "em-dash": 1 } } };
  const next = ratchet(current, { "a.ts": { "long-paragraph": 3, "em-dash": 2 }, "gone.ts": { "em-dash": 4 } });
  assert.deepEqual(next, { "a.ts": { "long-paragraph": 3, "em-dash": 1 } });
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
