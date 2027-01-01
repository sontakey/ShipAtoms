import { all, projects } from "./catalog";
import { profiles } from "./profiles";
import { products, software, repoPath } from "./bench";
import { authors, sources } from "./source";
import { guides } from "./discoveries";
import { hubs, match } from "./filters";
import { items } from "./unified";
import { pcbTools } from "./pcb";
import research from "@/data/research.json";
import physical from "@/data/physical-ai.json";
import flash from "@/data/flash-hub.json";
import ai from "@/data/ai-categories.json";
import { mapEntries, pageSize, scoped } from "./index";

const placeholder =
  /^(?:unverified|unknown|noassertion|other|none|see repository|not stated|not specified|n\/a|unspecified|not available|license unconfirmed)[.!]?$/i;
export function meaningfulFacts(facts: (string | undefined)[]) {
  return facts.filter((fact): fact is string => {
    if (!fact?.trim()) return false;
    const value = fact.replace(/^[^:]+:\s*/, "").trim();
    return (
      !!value &&
      !value.split(/[,;]\s*/).some((part) => placeholder.test(part.trim()))
    );
  });
}
export function candidates(path: string, name: string) {
  return meaningfulFacts(pageFacts(path, name));
}
function pageFacts(path: string, name: string) {
  const [, section, slug] = path.split("/");
  if (!slug) return [];
  if (section === "projects") {
    const p = projects.find((p) => p.slug === slug)!;
    const language = sources[slug]?.language;
    return [
      p.chips.length ? "Chips: " + p.chips.join(", ") : "",
      language ? "Primary language: " + language : "",
      "Category: " + p.category,
      "License: " + p.license,
      profiles[slug]?.overview[0] || p.summary,
      "Repository owner: " + p.repo.split("/")[0],
    ];
  }
  if (section === "authors") {
    const a = authors.find((a) => a.href === path)!;
    return [
      "Field: " + a.field,
      "Explore " + a.works[0].repo,
      a.works.length +
        " listed " +
        (a.works.length === 1 ? "project" : "projects"),
      a.summary,
    ];
  }
  if (section === "discoveries") {
    const g = guides.find((g) => g.href === path)!;
    return [
      g.task,
      "Source: " + g.repo,
      "Topics: " + g.topics.join(", "),
      "By " + g.repo.split("/")[0],
    ];
  }
  if (path === "/products/iterx-a1") return ["Desktop CNC milling", "Manufacturer: IterxAI", "Preorder only"];
  if (section === "products") {
    const p = products.find((p) => p.slug === slug)!;
    return [
      "Chip: " + p.chip,
      "Manufacturer: " + p.brand,
      "Hardware type: " + p.category,
      p.vibeCodingNotes,
    ];
  }
  if (section === "software") {
    const s = software.find((s) => repoPath(s) === path);
    const t = pcbTools.find((t) => t.href === path);
    if (s)
      return [
        s.language === "Unverified" ? "" : "Primary language: " + s.language,
        "Category: " + s.category,
        "License: " + s.license,
        ...s.compatibleHardware
          .slice(0, 2)
          .map((slug) => products.find((p) => p.slug === slug)?.name)
          .filter(Boolean)
          .map((board) => "Hardware: " + board),
        ...s.usage
          .split(/(?<=\.)\s+/)
          .filter((sentence) => !s.description.includes(sentence)),
        "Repository owner: " + s.repo.split("/")[0],
      ];
    if (t)
      return [
        "Formats: " + t.formats.slice(0, 3).join(", "),
        "Delivery: " + t.delivery.join(", "),
        "Category: " + t.category,
        t.maintenance,
      ];
  }
  if (section === "research") {
    const record = research.find((r) => r.slug === slug);
    if (record)
      return [
        record.check.split(". ")[0],
        "Research topic: " + record.topic,
        "Paper: " + record.paper,
        "Read the " + record.name + " paper",
      ];
  }
  if (section === "physical-ai") {
    const g = physical.find((g) => g.href === path);
    if (g) return [g.exercise, g.check, "Level: " + g.difficulty];
  }
  if (section === "flash") {
    const app = Object.values(flash.projects).find((p) =>
      path.endsWith("/" + p.slug),
    );
    if (app)
      return [
        "By " + app.creator,
        "Category: " + app.category,
        ...app.about.split(/(?<=\.)\s+/),
      ];
    const board = flash.boards.find((b) => b.slug === slug);
    if (board)
      return [
        "Board family: " + board.brand,
        "Check firmware for the " + board.name + " before connecting over USB",
      ];
  }
  if (section === "collections") {
    const h = hubs.find((h) => h.slug === slug)!;
    const rows =
      ai[slug as keyof typeof ai] || items.filter((x) => match(x, h.filter));
    return [
      h.guide,
      ...rows.slice(0, 3).map((x) => "See " + x.name),
      "Browse the " + name,
    ];
  }
  if (section === "trends") return ["Bench tests for " + path.split("/").pop()];
  const rows =
    section === "esp32-projects"
      ? projects.filter((p) => p.category_slug === slug)
      : section === "directory"
        ? scoped(slug)
        : section === "sitemap-html"
          ? /^\d+$/.test(slug)
            ? all.slice((+slug - 1) * pageSize, +slug * pageSize)
            : mapEntries(slug)
          : [];
  if (rows.length) {
    const names = rows
      .slice(0, 2)
      .map((p) => p.name)
      .join(" and ");
    if (section === "sitemap-html")
      return [
        name + " feature " + names,
        "This group starts with " +
          rows[0].name +
          " and ends with " +
          rows.at(-1)!.name,
      ];
    if (section === "esp32-projects")
      return [
        "Browse " + name + " projects such as " + rows[0].name,
        "Examples include " + names,
      ];
    return ["Explore tools such as " + names, "Start with " + rows[0].name];
  }
  return [];
}
