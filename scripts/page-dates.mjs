// Offline editorial maintenance only. Existing per-page decisions are authoritative.
// Run after committing new records. For revisions update dateModified by hand.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const registry = "data/page-dates.json";
const dates = JSON.parse(readFileSync(registry, "utf8"));
const git = (...args) =>
  execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  }).trim();
let added = 0;
for (const section of ["projects", "products", "research"]) {
  const file = "data/" + section + ".json";
  const current = JSON.parse(readFileSync(file, "utf8"));
  const missing = new Set(
    current
      .map((x) => "/" + section + "/" + x.slug)
      .filter((path) => !dates[path]),
  );
  // Prefer original guide content over repository activity and popularity.
  const files =
    section === "projects"
      ? [
          ...readdirSync("data/profiles")
            .filter((f) => f.endsWith(".json"))
            .sort()
            .map((f) => "data/profiles/" + f),
          file,
        ]
      : [file];
  for (const source of files) {
    if (!missing.size) break;
    const history = git(
      "log",
      "--first-parent",
      "--diff-filter=AM",
      "--format=%as %H",
      "--",
      source,
    );
    const records = new Map();
    for (const line of history.split("\n").filter(Boolean).reverse()) {
      const [day, revision] = line.split(" ");
      const rows = JSON.parse(git("show", revision + ":" + source) || "{}");
      for (const [key, row] of Object.entries(rows)) {
        if (!row || !Object.keys(row).length) continue;
        const path = "/" + section + "/" + (source === file ? row.slug : key);
        if (!missing.has(path)) continue;
        const content = JSON.stringify(
          source !== file || section === "research"
            ? row
            : section === "products"
              ? [row.summary, row.vibeCodingNotes, row.faqs]
              : [row.name, row.summary, row.category, row.chips],
        );
        const prior = records.get(path);
        if (prior?.content !== content)
          records.set(path, { content, first: prior?.first || day, last: day });
      }
    }
    for (const [path, record] of records) {
      dates[path] = [record.first, record.last];
      missing.delete(path);
      added++;
    }
  }
  if (missing.size)
    throw Error("Commit content before dating: " + [...missing].join(", "));
  const prefix = "/" + section + "/";
  const latest = Object.entries(dates)
    .filter(([path]) => path.startsWith(prefix) && path !== prefix + "*")
    .map(([, pair]) => pair[1])
    .sort()
    .at(-1);
  if (!latest) throw Error("No date evidence for " + section);
  dates[prefix + "*"] = [latest, latest];
}
const lines = Object.entries(dates).map(
  ([key, pair]) =>
    "  " +
    JSON.stringify(key) +
    ": " +
    JSON.stringify(pair).replace('","', '", "'),
);
writeFileSync(registry, "{\n" + lines.join(",\n") + "\n}\n");
console.log("Added", added, "page dates and refreshed section defaults.");
