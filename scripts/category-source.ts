import physical from "../data/physical-ai.json";
import trends from "../data/trends.json";
import { scoped } from "../lib/index";
import { items } from "../lib/unified";
import { hubs, match } from "../lib/filters";
import { wearables } from "../lib/wearables";
import projects from "../data/projects.json";
import software from "../data/software.json";
import ai from "../data/ai-categories.json";
import pcb from "../data/pcb-tools.json";
import discoveries from "../data/discoveries.json";
import voice from "../data/voice.json";
const entries = new Map<
  string,
  {
    repo: string;
    name: string;
    href: string;
    groups: Set<string>;
    early: boolean;
    aliases: Set<string>;
    purpose?: string;
  }
>();
function add(
  repo: string,
  name: string,
  href: string,
  group = "",
  early = false,
) {
  if (
    !/^[\w.-]+\/[\w.-]+$/.test(repo) ||
    !(href?.startsWith("/") || href === "https://github.com/" + repo)
  )
    return;
  const key = repo.toLowerCase();
  const row: NonNullable<ReturnType<typeof entries.get>> = entries.get(key) ?? {
    repo,
    name,
    href,
    groups: new Set<string>(),
    early: false,
    aliases: new Set<string>(),
  };
  row.aliases.add(href);
  if (group) row.groups.add(group);
  row.early ||= early;
  entries.set(key, row);
}
for (const p of projects)
  add(p.repo, p.name, "/projects/" + p.slug, p.category_slug);
for (const p of software)
  add(
    p.repo,
    p.repo.split("/")[1],
    p.projectSlug ? "/projects/" + p.projectSlug : "/software/" + p.slug,
  );
for (const p of discoveries)
  add(p.repo, p.repo.split("/")[1], p.href, "x-hardware-discoveries");
for (const p of voice) add(p.repo, p.name, p.href, "voice-assistants");
for (const [group, rows] of Object.entries(ai))
  for (const p of rows)
    add(
      p.repo,
      p.name,
      p.links.find(
        (h) =>
          /^\/(projects|software|discoveries)\//.test(h) &&
          h.endsWith(p.repo.toLowerCase().replace("/", "--")),
      ) ??
        "/collections/" + group + "#" + p.repo.toLowerCase().replace("/", "--"),
      group,
      /experimental|prototype|early/i.test(p.maturity),
    );
for (const p of pcb)
  if (p.repoUrl)
    add(
      p.repoUrl.split("github.com/")[1]?.split("/").slice(0, 2).join("/") ?? "",
      p.name,
      p.href,
      "pcb-tools",
    );
add("tangency-labs/solidcraft", "SolidCraft", "/software/solidcraft", "cad");
for (const w of wearables) {
  const row = entries.get(
    w.repo.replace("https://github.com/", "").toLowerCase(),
  );
  if (row) {
    row.groups.add("open-wearables");
    row.aliases.add(w.repo);
    row.early ||= w.maturity !== "Built";
  }
}
for (const [group, rows] of Object.entries(ai))
  for (const r of rows) {
    const row = entries.get(r.repo.toLowerCase());
    if (!row) continue;
    row.purpose = r.summary;
    row.aliases.add(
      "/collections/" + group + "#" + r.repo.toLowerCase().replace("/", "--"),
    );
    for (const h of r.links)
      if (h.endsWith(r.repo.toLowerCase().replace("/", "--")))
        row.aliases.add(h);
  }
for (const s of software)
  entries.get(s.repo.toLowerCase())?.aliases.add("/software/" + s.slug);
for (const t of physical) {
  const repo = t.source.match(
    /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)(?:[\/#]|$)/i,
  )?.[1];
  if (!repo) continue;
  add(repo, t.name, t.href, "physical-ai");
  const row = entries.get(repo.toLowerCase());
  if (row) row.purpose ??= t.summary;
}
for (const t of discoveries)
  if (t.topics.includes("Physical AI"))
    entries.get(t.repo.toLowerCase())?.groups.add("physical-ai");
for (const t of trends.items) {
  if (!t.url.startsWith("https://github.com/")) continue;
  const repo = t.url.slice("https://github.com/".length);
  add(repo, repo.split("/")[1], t.url);
  const row = entries.get(repo.toLowerCase());
  if (row) row.purpose ??= t.description;
}
const fab = new Set(scoped("fab").map((x) => x.href));
const body = new Set(scoped("body").map((x) => x.href));
const paths = new Map(items.map((p) => [p.href, p]));
for (const p of entries.values()) {
  if (
    p.href.startsWith("/projects/") &&
    p.groups.size &&
    projects.some((r) => r.repo === p.repo && r.category_slug)
  )
    p.groups.add("esp32-projects");
  const item = paths.get(p.href);
  p.purpose ??= item?.summary;
  if (fab.has(p.href)) p.groups.add("fab");
  if (body.has(p.href)) p.groups.add("cad");
  if (item)
    for (const h of hubs)
      if (
        ["microduck", "stackchan", "cardputer", "esp32-s3"].includes(h.slug) &&
        match(item, h.filter)
      )
        p.groups.add(h.slug);
  if (!/stack-?chan/i.test(p.repo)) p.groups.delete("stackchan");
  if (!/cardputer|brucefw|nomodem/i.test(p.repo)) p.groups.delete("cardputer");
  if (
    item?.topic.some((t) => ["cad", "3d-printing", "enclosures"].includes(t)) ||
    /cadquery|openscad|freecad|build123d/i.test(p.repo)
  )
    p.groups.add("cad");
}
console.log(
  JSON.stringify(
    [...entries.values()].map((p) => ({
      ...p,
      aliases: [...p.aliases],
      groups: [...p.groups],
    })),
  ),
);
