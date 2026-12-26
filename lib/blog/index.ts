import meta from "./meta.json";
import sources from "./sources.json";
import captures from "@/data/captures.json";
import { projects, visual } from "../catalog";
import idea from "./idea";
import first from "./first";
import home from "./home";
import ai from "./ai";
import fixture from "./fixture";
import order from "./order";
import cad from "./cad";
import print from "./print";
import shell from "./shell";
import agent from "./agent";

const drafts: Record<string, string> = {
  idea,
  first,
  home,
  ai,
  fixture,
  order,
  cad,
  print,
  shell,
  agent,
};
export const date = "2026-12-26";
export const byline = "ShipAtoms";
const credit = (key: string) => {
  const url = (sources as Record<string, string>)[key];
  if (!url?.startsWith("https://")) throw Error("Missing source " + key);
  return url;
};
export const linkPattern = /\[([^\]]+)\]\(([^)]+)\)/g;
function parse(raw: string) {
  const text = raw.replace(
    /\]\(@([a-z0-9]+)\)/g,
    (_, k) => "](" + credit(k) + ")",
  );
  const [answer, ...sections] = text.split("\n\n## ");
  // The opening and facts precede the first heading. Split only at heading boundaries to preserve code spacing.
  const [intro, callouts] = answer.split("\n\n");
  const facts = callouts.split("\n").map((s) => s.slice(2));
  const blocks = sections.map((s) => {
    const [header, ...body] = s.split("\n\n");
    const [id, title] = header.split(" | ");
    const parts =
      body
        .join("\n\n")
        .match(/^~~~\n[\s\S]*?\n~~~$|^[^\n]+(?:\n(?!\n)[^\n]+)*/gm) ?? [];
    if (!title || !id || !parts.length)
      throw Error("Malformed blog heading " + header);
    return { id, title, parts };
  });
  const faq = blocks
    .find((b) => b.id === "faq")!
    .parts.join("\n")
    .split("\n")
    .map((line) => {
      const [name, answer] = line.slice(2).split(" | ");
      return { name, answer };
    });
  return { intro, facts, blocks, faq };
}
export function rows(table: string) {
  const cells = table.split("\n").map((row) =>
    row
      .slice(1, -1)
      .split("|")
      .map((cell) => cell.trim()),
  );
  if (cells.some((row) => row.length !== cells[0].length))
    throw Error("Uneven table " + table);
  return cells;
}
export const posts = meta.map((p) => {
  const project = projects.find((x) => x.slug === p.media);
  const site = (captures as Record<string, { url: string; checked?: string }>)[
    p.media
  ];
  if (!project && !site?.checked) throw Error("Unknown image " + p.media);
  if (
    project &&
    (visual[p.media]?.kind === "fallback" ||
      project.url.toLowerCase() !== credit(p.credit).toLowerCase())
  )
    throw Error("Review credit " + p.media);
  return {
    ...p,
    ...parse(drafts[p.id]),
    href: "/blog/" + p.slug,
    hero: "/blog/" + p.slug + ".webp",
    md: "/blog/markdown/" + p.slug + ".md",
    photo: project
      ? {
          src: "/projects/" + p.media + ".webp",
          source: project.repo,
          url: project.url,
          kind: "Project image",
          logo: "",
        }
      : {
          src: "/snapshots/" + p.media + ".webp",
          source: new URL(site.url).hostname,
          url: site.url,
          kind: "Site capture · " + site.checked,
          logo: p.media === "flux" ? "" : p.media,
        },
  };
});
export type Post = (typeof posts)[number];
export function markdown(p: Post, base: string) {
  const lines = [
    "# " + p.title,
    byline + " · " + date,
    "[Canonical article](" + base + p.href + ")",
    p.intro,
    "## Key facts",
    p.facts.map((f) => "- " + f).join("\n"),
  ];
  for (const section of p.blocks) {
    lines.push("## " + section.title);
    for (const block of section.parts) {
      if (block.startsWith("? "))
        lines.push(...p.faq.map((f) => "### " + f.name + "\n\n" + f.answer));
      else if (block.startsWith("|")) {
        const [head, ...data] = block.split("\n");
        lines.push(
          [
            head,
            "|" +
              rows(block)[0]
                .map(() => " --- ")
                .join("|") +
              "|",
            ...data,
          ].join("\n"),
        );
      } else lines.push(block);
    }
  }
  lines.push(
    "[" + p.label + "](" + p.cta + ")",
    "[Workshop downloads](/blog#downloads)",
  );
  return lines.join("\n\n").replaceAll("](/", "](" + base + "/") + "\n";
}
