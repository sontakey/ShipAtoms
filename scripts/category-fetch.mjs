import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
export const dir = os.homedir() + "/shipatoms-growth-loop/trends-snapshots";
export const day = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Chicago",
}).format(new Date());
export const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
export function save(file, data) {
  fs.writeFileSync(file + ".tmp", JSON.stringify(data) + "\n", {
    mode: file.startsWith("data/") ? 0o644 : 0o600,
  });
  if (file.startsWith("data/")) fs.chmodSync(file + ".tmp", 0o644);
  fs.renameSync(file + ".tmp", file);
}
export function collect() {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const source = JSON.parse(
    execFileSync(
      process.execPath,
      ["--import", "tsx", "scripts/category-source.ts"],
      { maxBuffer: 8000000 },
    ),
  );
  const cache = dir + "/" + day + ".github.json";
  const existing = new Map(
    (fs.existsSync(cache) ? read(cache) : []).map((x) => [x.repo, x]),
  );
  const results = source
    .filter((p) => existing.has(p.repo))
    .map((p) => ({ ...existing.get(p.repo), ...p }));
  const rows = source.filter((p) => !existing.has(p.repo));
  for (let i = 0; i < rows.length; i += 30) {
    const batch = rows.slice(i, i + 30);
    const query =
      "{" +
      batch
        .map(({ repo }, j) => {
          const [owner, name] = repo.split("/");
          return (
            "r" +
            j +
            ':repository(owner:"' +
            owner +
            '",name:"' +
            name +
            '"){stargazerCount forkCount pushedAt createdAt isArchived homepageUrl latestRelease{tagName publishedAt}}'
          );
        })
        .join(" ") +
      "}";
    let data;
    for (let n = 0; n < 3 && !data; n++) {
      try {
        data = JSON.parse(
          execFileSync("gh", ["api", "graphql", "-f", "query=" + query], {
            stdio: ["ignore", "pipe", "ignore"],
            timeout: 60000,
          }),
        ).data;
      } catch (e) {
        try {
          data = JSON.parse(e.stdout).data;
        } catch {}
      }
    }
    if (!data) throw Error("GitHub batch failed");
    batch.forEach((row, j) => {
      const v = data["r" + j];
      if (v?.createdAt) results.push({ ...row, ...v });
    });
  }
  console.log("GitHub", results.length, "of", source.length);
  if (results.length < source.length * 0.95)
    throw Error("Insufficient coverage");
  for (const g of new Set(source.flatMap((x) => x.groups))) {
    if (
      results.filter((x) => x.groups.includes(g)).length <
      source.filter((x) => x.groups.includes(g)).length * 0.85
    )
      throw Error("Missing category coverage: " + g);
  }
  if (!source.length || !source.some((x) => x.groups.includes("pcb-tools")))
    throw Error("Missing catalog");
  save(dir + "/" + day + ".github.json", results);
}
