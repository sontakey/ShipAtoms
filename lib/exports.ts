import { lessons } from "./chip-lessons";
import { paperUrl } from "./paper";
import { pageDates } from "./pageDates";
import { pcbTools } from "./pcb";
import { exhibits } from "./showcases";
import {
  products,
  software,
  productPath,
  repoPath,
  specs as productSpecs,
  values,
} from "./bench";
import { guides, restoreSteps } from "./platform-guides";
import { builds } from "./planner/platform-builds";
import specs from "@/data/board-guides.json";
import { platformsFor } from "./membership";
import { platforms } from "./platforms";
import research from "@/data/research.json";
import { profiles } from "./profiles";
import { sources, owner, authors } from "./source";
import { posts, markdown } from "./blog";
import { downloads } from "./blog/downloads";
import { pages, base, endpoints } from "./index";
import { boards } from "./spec";
import { pillars } from "./pillars";
import { resources } from "./resources";
import { projects, tools } from "./catalog";
export const mapSections = [...new Set(pages.map((p) => p.section))];
export function xml(tag: string, child: string, paths: string[]) {
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<' +
      tag +
      ' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      paths
        .map(
          (p) => {
            const modified = child === "url" && pageDates(p)?.modifiedTime;
            return "<" + child + "><loc>" + base + p + "</loc>" +
              (modified ? "<lastmod>"+modified+"</lastmod>" : "") + "</" + child + ">";
          },
        )
        .join("\n") +
      "\n</" +
      tag +
      ">",
    { headers: { "Content-Type": "application/xml" } },
  );
}
export function digest(full: boolean) {
  const pcb = new Map(pcbTools.map(t => [t.href, t]));
  const lines = [
    "# ShipAtoms",
    "",
    "> ShipAtoms is a hardware reference by Sameer Sontakey. It connects code-first electronics and mechanical design to fabrication through project records, calculators and manufacturer specifications.",
    "",
    "## Build guides",
    ...pillars.map(p => "- " + p.label + ": " + base + p.href),
    "",
    "## Start here",
    "- Physical AI and vibe manufacturing: " + base + "/physical-ai",
    "- Build a robot step by step: " + base + "/physical-ai/learn",
    "- AI voice assistants and speech processing: " + base + "/collections/voice-assistants",
    "- Real hardware demos: " + base + "/demos",
    "- Hardware demo reels feed: " + base + "/reels",
    "- Hardware studio: " + base + "/showcase",
    ...exhibits.map(e => "- " + e.name + " hardware guide: " + base + "/products/" + e.slug),
    "- Read-only MCP (POST JSON-RPC, GET discovery): " + base + "/api/mcp",
    "- Board AGENTS.md (replace [slug] with product slug): " +
      base +
      "/api/context/[slug]",
    "- Browse project build packs: " + base + "/build-packs",
    "- Project build packs (find slugs with search_projects, read with get_project_context): " +
      base + "/api/context/projects/[slug]",
    ...pages
      .filter(
        (p) => p.section === "lessons" || p.section === "collections" || p.section === "hacker-tools",
      )
      .map((p) => "- " + p.name + ": " + base + p.href),
    "- Hardware specifications and comparison: " + base + "/products",
    "- Software and firmware by compatible board: " + base + "/software",
    "- JSON and CSV downloads with SHA-256 checksums: " + base + "/data",
    "- [Author Map](" +
      base +
      "/authors) — Repository owners, related builds, revision links and manufacturing files.",

    "- [Full catalog](" +
      base +
      "/llms-full.txt) — Expanded tables and project records.",
  ];
  for (const k of mapSections) {
    if (k !== "static") lines.push("", "## " + k[0].toUpperCase() + k.slice(1));
    for (const p of pages.filter((p) => p.section === k)) {
      // Keep the large project and discovery directory compact.
      if (!full && k === "projects") {
        lines.push("- [" + p.name + "](" + base + p.href + ")");
        continue;
      }
      lines.push(
        (full ? "\n### " : "- ") +
          "[" +
          p.name +
          "](" +
          base +
          p.href +
          ") · " +
          p.summary,
      );
      if (full && p.section === "products") {
        const board = products.find((item) => productPath(item) === p.href);
        if (board)
          lines.push(
            ...Object.values(productSpecs).map(
              (name, i) => "- " + name + ": " + values(board)[i],
            ),
            board.vibeCodingNotes,
            board.knownGotchas,
            ...board.faqs.map((faq) => faq.question + " " + faq.answer),
            ...new Set(
              [
                board.officialUrl,
                board.docsUrl,
                board.drawingUrl,
                board.schematicUrl,
                board.memorySource,
                board.setupUrl,
                board.referenceNote,
              ].filter((v): v is string => !!v),
            ),
          );
      }
      if (full && (p.section === "software" || p.section === "projects")) {
        const tool = pcb.get(p.href);
        if (tool) lines.push(
          "Input · " + tool.input, "Result · " + tool.output, tool.start,
          tool.privacyNote,
          tool.formats.join(", ") + " · " + tool.delivery.join(", "),
          [tool.source, tool.license, tool.pricing, "Files · " + tool.filePrivacy, tool.maintenance].join(" · "),
          tool.limitations, tool.officialUrl,
        );
        const repo = software.find((item) => repoPath(item) === p.href);
        if (repo) lines.push(repo.description, repo.usage, repo.url);
      }
      const lesson = lessons[p.href];
      if (full && lesson) {
        lines.push(
          "First build on the " + lesson.kit,
          ...lesson.goals.map(([goal, slug, board]) => goal + " · " + board + " · " + base + "/projects/" + slug),
          ...lesson.faq.map(pair => pair.join(" ")),
        );
      }
      const platform = platforms.find((x) => p.href === "/platforms/" + x.slug);
      if (platform) {
        const g = guides[platform.slug];
        lines.push(
          g.choice,
          ...platform.boards.map(
            ([name, , url]) =>
              "- " +
              name +
              " · " +
              Object.values(specs[name as keyof typeof specs]).join(" · ") +
              " · " +
              url,
          ),
        );
        if (full)
          lines.push(
            ...(platform.slug === "waveshare" ? restoreSteps : []),
            ...g.steps,
            g.ecosystem,
            ...g.docs.map(([title, url]) => title + " " + url),
            ...g.questions.map((pair) => pair.join(" ")),
            ...projects
              .filter((x) => platformsFor(x).includes(platform))
              .map((x) => base + "/projects/" + x.slug),
          );
      }
      if (p.href === "/build-planner") {
        lines.push("Documentation review only. No physical testing.");
        for (const b of builds) {
          lines.push(
            b.title +
              " · " +
              b.board +
              " · " +
              base +
              "/build-planner?project=" +
              b.slug,
          );
          if (full)
            lines.push(
              ...b.parts,
              ...b.connections,
              b.tools,
              ...b.setup,
              ...b.verify,
            );
        }
      }
      if (k === "blog") {
        const post = posts.find((x) => x.href === p.href);
        if (post) {
          lines.push("- [Markdown](" + base + post.md + ")");
          if (full) lines.push("", markdown(post, base));
        } else
          lines.push(
            "- [RSS feed](" + base + "/blog/rss.xml)",
            ...downloads.map(
              (d) =>
                "- [" + d.name + " (" + d.format + ")](" + base + d.href + ")",
            ),
          );
      }
      const author = authors.find((a) => a.href === p.href);
      if (full && author)
        lines.push(
          ...author.works.map(
            (w) => "- [" + w.repo + "](" + base + "/projects/" + w.slug + ")",
          ),
        );
      if (!full) continue;
      if (k === "research") {
        const entry = research.find((r) => "/research/" + r.slug === p.href);
        if (entry)
          lines.push(
            entry.authors.join(", "),
            entry.date,
            paperUrl(entry.paper),
            entry.method,
            entry.limits,
            entry.check,
            entry.exercise,
            entry.code,
            entry.codeLicense,
            entry.dataset,
            entry.dataLicense,
            "Paper license: " + entry.paperLicense,
          );
      }
      const r = resources.find(
        (x) => "/" + x.section + "/" + x.slug === p.href,
      );
      if (r)
        lines.push(
          "",
          ...(r.stepsTitle ? ["## " + r.stepsTitle, ...(r.steps ?? []).map((s,i) => (i+1) + ". " + s), ""] : []),
          r.headers.join(" | "),
          r.headers.map(() => "---").join(" | "),
          ...[...r.rows, ...(r.overview || [])].map((row) => row.join(" | ")),
          "",
          ...r.notes.flatMap(([name, body]) => {
            const table = r.noteTables?.[name];
            if (!table) return [name + " " + body];
            return ["", "## " + name, "", body, "", table.headers.join(" | "),
              table.headers.map(() => "---").join(" | "), ...table.rows.map(row => row.join(" | ")), ""];
          }),
          ...(!r.stepsTitle ? r.steps || [] : []),
          ...r.faq.map((x) => x.join(" ")),
          ...r.sources.map(([n, h]) => "- [" + n + "](" + h + ")"),
        );
      if (r?.slug === "esp32-pinout")
        for (const b of boards)
          lines.push("", b.name, ...b.pins.map((p) => p.join(" | ")));
      const project = projects.find((x) => "/projects/" + x.slug === p.href);
      const profile = project && profiles[project.slug];
      if (profile)
        lines.push(
          ...profile.overview,
          ...profile.features.map((f) => f.title + " — " + f.detail),
          ...profile.howItWorks,
          ...profile.hardwareAndRequirements.supportedHardware,
          ...profile.hardwareAndRequirements.prerequisites,
          profile.hardwareAndRequirements.notes,
          ...profile.setupAndUsage.map((step, i) => i + 1 + ". " + step),
          ...profile.useCases,
          profile.alternatives,
          ...profile.limitations,
          ...profile.faqs.map((f) => f.q + " " + f.a),
        );
      if (project && sources[project.slug])
        lines.push(
          [
            project.repo,
            base + "/authors/" + owner(project),
            sources[project.slug].mentions.join(", "),
            ...Object.entries(sources[project.slug].features).map(
              ([k, v]) => k + " in README: " + v.join(", "),
            ),
            project.url + "/tree/" + sources[project.slug].sha,
            ...Object.values(sources[project.slug].files),
            sources[project.slug].limited,
            project.license,
            sources[project.slug].licenseReview?.note,
            ...Object.values(
              sources[project.slug].licenseReview?.references || {},
            ).map(
              (path) =>
                /^https?:\/\//i.test(path)
                  ? path
                  : project.url + "/blob/" + sources[project.slug].sha + "/" + path,
            ),
            project.category,
            project.stars + " stars (snapshot)",
            project.chips.join(", "),
            project.url,
          ]
            .filter(Boolean)
            .join(" · "),
        );
    }
  }
  if (full)
    lines.push(
      "",
      "## Manufacturer and design sites",
      ...tools.map((t) => "- [" + t.name + "](" + t.url + ") · " + t.summary),
    );
  lines.push(
    "",
    "## Public catalog downloads",
    ...[
      "unified.json",
      "unified.csv",
      "products.json",
      "products.csv",
      "software.json",
      "software.csv",
    ].map((file) => "- [" + file + "](" + base + "/data/" + file + ")"),
    ...endpoints.map(
      (f) =>
        "- [" + f + "](" + base + "/api/data/" + f + ") · Repository metadata",
    ),
  );
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
