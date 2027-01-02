// Copy style check. See docs/copy-style.md.
//
// Scans page copy in app/, components/, data/ and lib/ for AI-tell phrases,
// paragraphs over 60 words and em dashes. Any violation fails `npm run check`.
// The only exceptions are the narrow VERBATIM and NOT_RENDERED lists below.
//
//   node scripts/copy-style.mjs            fail on any violation
//   node scripts/copy-style.mjs --report   also print totals per directory and rule
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// Next ships Babel's parser, so TSX is parsed without another dependency.
const { parse } = createRequire(import.meta.url)("next/dist/compiled/babel/parser");

export const ROOTS = ["app", "components", "data", "lib"];
export const MAX_WORDS = 60;
export const RULES = ["ai-tell", "long-paragraph", "em-dash"];

// Verbatim third-party text that import routines copy exactly: X post excerpts,
// captured page titles, GitHub bios and paper titles. Only these JSON keys in
// these files are exempt, and only when the value passes its test. Other strings
// in the same object are still checked, with the exact verbatim text removed, so
// ShipAtoms' own copy never escapes.
const always = () => true;
// Imported X excerpts are truncated with an ellipsis. Summaries ShipAtoms writes are not.
const excerpt = (v) => /(\.\.\.|\u2026)$/.test(v.trim());
export const VERBATIM = {
  "data/x-demos.json": { summary: excerpt },
  "data/captures.json": { title: always },
  "data/authors.json": { bio: always },
  "data/research.json": { title: always },
};
// Records that no page renders, so they are not page copy. Each entry names one
// key in one file and why it is left as written.
export const NOT_RENDERED = {
  // Model verification notes required by AGENTS.md, read by reviewers, not shown on pages.
  "data/3d-models-registry.json": ["description", "comparisonNotes"],
  // Copied from the platform tracker export by scripts/refresh-vibe-platforms.mjs.
  // The next refresh overwrites any edit, and no page shows this field.
  "data/vibe-platforms.json": ["notable_news"],
};
// U+2014 and its HTML entity forms, which data strings can carry into rendered HTML.
const EM_DASH = /\u2014|&mdash;|&#8212;|&#x2014;/gi;

// Phrases that make copy read as machine-written. Keep in sync with docs/copy-style.md.
export const AI_TELLS = [
  ["delve", /\bdelv(e|es|ed|ing)\b/i],
  ["elevate", /\belevat(e|es|ing) (your|the|their|our|its)\b/i],
  ["seamless", /\bseamless(ly)?\b/i],
  // Case-sensitive so the Unleashed firmware name is not flagged.
  ["unleash", /\b[uU]nleash(es|ing)?\b|\bunleashed\b/],
  ["unlock the potential", /\bunlock(s|ing)? (the|its|your|their) (full )?(potential|power)\b/i],
  ["harness the power", /\bharness(es|ing)? the power\b/i],
  ["game-changer", /\bgame[- ]chang(er|ers|ing)\b/i],
  ["cutting-edge", /\bcutting[- ]edge\b/i],
  ["revolutionize", /\brevolutioni[sz](e|es|ed|ing)\b/i],
  ["supercharge", /\bsupercharg(e|es|ed|ing)\b/i],
  ["empower", /(?<![-\w])empower(s|ed|ing)?\b/i],
  ["transformative", /\btransformative\b/i],
  ["tapestry", /\btapestry\b/i],
  ["testament to", /\btestament to\b/i],
  ["in the realm of", /\bin the realm of\b/i],
  ["navigate the complexities", /\bnavigat(e|ing) the (complexit|intricac)/i],
  ["embark", /\bembark(s|ed|ing)?\b/i],
  ["myriad", /\bmyriad\b/i],
  ["plethora", /\bplethora\b/i],
  ["worth noting", /\b(it'?s|it is) worth noting\b/i],
  ["in today's", /\bin today'?s (fast|digital|world|modern|rapidly)/i],
  ["look no further", /\blook no further\b/i],
  ["whether you're a", /\bwhether you'?re an? \w+ or\b/i],
  ["not just X but Y", /\bnot just\b[^.!?]{1,60}\bbut( also)?\b/i],
  ["dive into", /\b(dive|diving|dives) (deep )?into\b|\bdeep dive\b/i],
  ["ever-evolving", /\bever[- ](evolving|changing)\b/i],
  ["meticulous", /\bmeticulous(ly)?\b/i],
  ["boasts", /\bboasts?\b/i],
  ["nestled", /\bnestled\b/i],
  ["ultimate guide", /\b(ultimate|comprehensive) guide\b/i],
  ["furthermore", /\b(furthermore|moreover)\b/i],
  ["stunning", /\b(stunning|breathtaking)\b/i],
  ["effortless", /\beffortless(ly)?\b/i],
  ["next level", /\bto the next level\b/i],
  ["in conclusion", /\bin conclusion\b/i],
];

const PARAGRAPH_TAGS = new Set(["p", "li", "dd", "figcaption", "blockquote", "td"]);
const SKIP_ATTRS = new Set(["className", "href", "src", "id", "key", "style", "rel", "target", "type", "role", "d", "viewBox", "fill", "stroke"]);
const words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
// Prose has spaces and mostly dictionary-like words, not class lists, paths or code.
const isProse = (s) => {
  const w = words(s);
  if (w.length < 4 || (s.match(/[{};=<>]|=>|\w\(/g) || []).length > 3) return false;
  return w.filter((x) => /^[("'\p{L}][\p{L}'’.,;:!?)"-]*$/u.test(x)).length / w.length >= 0.6;
};
// A paragraph is prose with at least one sentence, so keyword lists are not scored.
const isParagraph = (s) => isProse(s) && /[\p{L}\d)][.!?](\s|$)/u.test(s);

/** Split a file into copy units: { text, line, paragraph }. */
export function units(file, source) {
  const out = [];
  // Markdown-style copy: each FAQ, table, bullet or numbered list, callout, quote or heading line is its own unit.
  const LINE_BLOCK = /^\s*(\? |\||[-*] |\d+\. |> |! |#{1,6} )/;
  const push = (text, line, paragraph = true) => {
    for (const part of String(text).split(/\n\s*\n/)) {
      const lines = part.split("\n");
      const pieces = lines.some((l) => LINE_BLOCK.test(l)) ? lines : [part];
      // A "> " line is an example prompt readers copy, like code, so it skips the length rule only.
      for (const piece of pieces) if (piece.trim()) out.push({ text: piece.replace(/\s+/g, " ").trim(), line, paragraph: paragraph && !/^\s*> /.test(piece) });
    }
  };
  if (file.endsWith(".json")) {
    const lines = source.split("\n");
    let i = 0;
    const rules = VERBATIM[file] ?? {};
    const hidden = new Set(NOT_RENDERED[file] ?? []);
    const isVerbatim = (k, x) => typeof x === "string" && ((Object.hasOwn(rules, k) && rules[k](x)) || hidden.has(k));
    const walk = (v, key, siblings) => {
      if (typeof v === "string") {
        if (isVerbatim(key, v)) return;
        // Remove verbatim sibling text, such as a bio quoted inside a description.
        for (const q of siblings) if (q.length >= 12) v = v.split(q).join(" ");
        // Find the value's line cheaply; exact lines only matter for messages.
        const probe = JSON.stringify(v).slice(1, 40);
        while (i < lines.length && !lines[i].includes(probe)) i++;
        push(v, i < lines.length ? i + 1 : 0);
        if (i >= lines.length) i = 0;
      } else if (Array.isArray(v)) v.forEach((x) => walk(x, key, []));
      else if (v && typeof v === "object") {
        const quotes = Object.entries(v).filter(([k, x]) => isVerbatim(k, x)).map(([, x]) => x);
        for (const [k, x] of Object.entries(v)) walk(x, k, quotes);
      }
    };
    walk(JSON.parse(source), "", []);
    return out;
  }
  if (file.endsWith(".md")) {
    push(source.replace(/```[\s\S]*?```/g, ""), 1);
    return out;
  }
  const ast = parse(source, {
    sourceType: "module",
    errorRecovery: true,
    plugins: file.endsWith(".tsx") || file.endsWith(".jsx") ? ["typescript", "jsx"] : ["typescript"],
  });
  const jsxText = (node) => {
    if (!node) return "";
    if (node.type === "JSXText") return node.value;
    if (node.type === "StringLiteral") return node.value;
    if (node.type === "JSXExpressionContainer") return jsxText(node.expression);
    if (node.type === "TemplateLiteral") return node.quasis.map((q) => q.value.cooked ?? "").join(" ");
    if (node.type === "JSXElement" || node.type === "JSXFragment") return node.children.map(jsxText).join("");
    return " ";
  };
  const visit = (node, parent, key) => {
    if (!node || typeof node.type !== "string") return;
    const line = node.loc?.start.line ?? 0;
    if (node.type === "ImportDeclaration" || node.type === "ExportAllDeclaration") return;
    if (node.type === "JSXAttribute" && SKIP_ATTRS.has(node.name?.name)) return;
    if (node.type === "JSXElement") {
      const name = node.openingElement.name.name;
      if (PARAGRAPH_TAGS.has(name)) {
        // Score the whole paragraph once, then only look inside for dashes and phrases.
        out.push({ text: jsxText(node).replace(/\s+/g, " ").trim(), line, paragraph: true, jsx: true });
      }
    }
    if (node.type === "StringLiteral" && !(parent?.type === "ObjectProperty" && key === "key")) push(node.value, line, !isJsxChild(parent));
    if (node.type === "TemplateLiteral") push(node.quasis.map((q) => q.value.cooked ?? "").join(" "), line);
    if (node.type === "JSXText") push(node.value, line, false);
    for (const [k, v] of Object.entries(node)) {
      if (k === "loc" || k === "start" || k === "end" || k === "extra" || k.endsWith("Comments")) continue;
      if (Array.isArray(v)) v.forEach((c) => visit(c, node, k));
      else if (v && typeof v.type === "string") visit(v, node, k);
    }
  };
  const isJsxChild = (p) => p?.type === "JSXExpressionContainer";
  visit(ast.program);
  return out;
}

/** Count violations per rule for one file. Returns { counts, hits }. */
export function check(file, source) {
  const counts = Object.fromEntries(RULES.map((r) => [r, 0]));
  const hits = [];
  for (const u of units(file, source)) {
    if (u.jsx) {
      // JSX paragraphs only feed the length rule; their pieces are scanned separately.
      const n = words(u.text).length;
      if (n > MAX_WORDS && isParagraph(u.text)) { counts["long-paragraph"]++; hits.push({ rule: "long-paragraph", line: u.line, note: n + " words", text: u.text }); }
      continue;
    }
    const dashes = (u.text.match(EM_DASH) || []).length;
    if (dashes) { counts["em-dash"] += dashes; hits.push({ rule: "em-dash", line: u.line, note: dashes + "x", text: u.text }); }
    if (!isProse(u.text)) continue;
    for (const [label, re] of AI_TELLS) if (re.test(u.text)) { counts["ai-tell"]++; hits.push({ rule: "ai-tell", line: u.line, note: label, text: u.text }); }
    const n = words(u.text).length;
    if (u.paragraph && n > MAX_WORDS && isParagraph(u.text)) { counts["long-paragraph"]++; hits.push({ rule: "long-paragraph", line: u.line, note: n + " words", text: u.text }); }
  }
  return { counts, hits };
}

export function listFiles(root = ".") {
  const files = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = path.posix.join(dir, e.name);
      if (e.isDirectory()) { if (!["node_modules", ".next"].includes(e.name)) walk(rel); continue; }
      if (!/\.(tsx?|jsx?|mjs|json|md)$/.test(e.name) || /\.test\.|\.d\.ts$/.test(e.name)) continue;
      files.push(rel);
    }
  };
  for (const r of ROOTS) if (fs.existsSync(path.join(root, r))) walk(r);
  return files.sort();
}

/** Scan a tree. Returns { [file]: { counts, hits } } for files with any violation. */
export function scan(root = ".") {
  const result = {};
  for (const f of listFiles(root)) {
    let r;
    try { r = check(f, fs.readFileSync(path.join(root, f), "utf8")); }
    catch (e) { throw new Error(f + ": " + e.message); }
    if (RULES.some((k) => r.counts[k])) result[f] = r;
  }
  return result;
}

/** Totals per rule across a scan. */
export const total = (current) => {
  const t = Object.fromEntries(RULES.map((r) => [r, 0]));
  for (const { counts } of Object.values(current)) for (const r of RULES) t[r] += counts[r];
  return t;
};

function main() {
  const args = process.argv.slice(2);
  const current = scan(".");
  if (args.includes("--report")) {
    const byDir = {};
    for (const [f, r] of Object.entries(current)) {
      const d = f.split("/").slice(0, 2).join("/");
      byDir[d] ??= { files: 0, ...Object.fromEntries(RULES.map((k) => [k, 0])) };
      byDir[d].files++;
      for (const k of RULES) byDir[d][k] += r.counts[k];
    }
    console.table(byDir);
  }
  const bad = Object.entries(current);
  if (bad.length) {
    console.error("Copy style: violations found (see docs/copy-style.md).", total(current));
    for (const [f, r] of bad) for (const h of r.hits) console.error(`  ${f}:${h.line} [${h.rule}: ${h.note}] ${h.text.slice(0, 140)}`);
    process.exit(1);
  }
  console.log("Copy style clean: no violations in", listFiles(".").length, "files");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
