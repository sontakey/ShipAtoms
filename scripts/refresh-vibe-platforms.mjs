import { readFileSync, writeFileSync } from "node:fs";

// Pass the platform tracker export as the first argument.
const { updated_at, categories, platforms } = JSON.parse(readFileSync(process.argv[2], "utf8"));
const fields = "name slug category model license repo_url website docs_url what_it_does maturity verdict".split(" ");
const activity = "latest_release release_date last_commit_date stars notable_news".split(" ");
const seen = new Set();
const rows = platforms.map(p => {
  if (!categories.includes(p.category) || seen.has(p.slug)) throw Error(p.slug);
  seen.add(p.slug);
  return Object.fromEntries([...fields, ...activity].map(key => {
    const source = activity.includes(key) ? p.baseline : p;
    if (!(key in source)) throw Error(p.slug + " missing " + key);
    return [key, source[key]];
  }));
});
writeFileSync(new URL("../data/vibe-platforms.json", import.meta.url),
  JSON.stringify({ updated_at, categories, platforms: rows }, null, 2) + "\n");
