import projects from "@/data/projects.json";
import { projectContext, projectInfo } from "./buildPacks";
import products from "@/data/products.json";
import software from "@/data/software.json";
import trends from "@/data/trends.json";
import { boards, pinText } from "./wiring";
import { z } from "zod";

const findBoard = (slug: string) =>
  boards.find((b) => b.slug === slug || b.aliases.some((s) => s === slug));
function spec(slug: string) {
  const p = products.find((x) => x.slug === slug);
  if (!p) return;
  return {
    ...p,
    pinout: findBoard(slug) ?? null,
    repositories: software
      .filter((s) => p.compatibleSoftware.includes(s.slug))
      .map(({ repo, url, license }) => ({ repo, url, license })),
  };
}
export function context(slug: string) {
  const p = spec(slug);
  if (!p) return;
  return [
    `# AGENTS.md — ${p.brand} ${p.name}`,
    p.docsUrl,
    "",
    "## Hardware",
    ...Object.entries({
      Chip: p.chip,
      CPU: p.cpu,
      RAM: p.ram,
      Flash: p.flash,
      PSRAM: p.psram,
      Wireless: p.wireless,
      USB: p.usb,
      Power: p.powerAndBattery,
      "GPIO and interfaces": p.gpioAndInterfaces,
      Frameworks: p.frameworks.join(", "),
    }).map(([k, v]) => "- " + k + ": " + (v || "Unknown")),
    "",
    "## Known gotchas",
    p.knownGotchas,
    "",
    "## Vibe coding notes",
    p.vibeCodingNotes,
    "",
    "## Pinout",
    p.pinout
      ? pinText(p.pinout)
      : "No verified pin table here. Consult the board schematic before assigning pins.",
    "",
    "## Compatible software",
    ...p.repositories.map((s) => `- [${s.repo}](${s.url})`),
    "",
    "## Agent rules",
    "- Confirm the exact board revision, framework and memory variant before generating code.",
    "- Never invent pins, voltages, library APIs or build flags. Cite the schematic and ask for missing details.",
    "- Check boot levels, reserved pins, supply current and peripheral conflicts before wiring. Do not flash or erase without approval.",
    "- Report build and hardware tests separately. Never claim an untested result.",
    "",
  ].join("\n");
}
const text = z.string().trim().min(1).max(200);
const optional = text.optional();
const limit = z.number().int().min(1).max(50).default(10);
const slug = z.strictObject({ slug: text });
const match = (v: string, q?: string) =>
  !q || v.toLowerCase().includes(q.toLowerCase());
function tool<T extends z.ZodType>(
  description: string,
  schema: T,
  run: (a: z.output<T>) => unknown,
) {
  return {
    description,
    inputSchema: z.toJSONSchema(schema, { io: "input" }),
    execute: (input: unknown) => run(schema.parse(input)),
  };
}
export const tools = {
  search_projects: tool(
    "Find project slugs and documentation review dates. Use checkedOnly for manually reviewed packs.",
    z.strictObject({
      query: optional,
      checkedOnly: z.boolean().optional(),
      limit,
    }),
    (a) =>
      projects
        .filter((p) => match(p.repo + " " + p.name + " " + p.slug, a.query))
        .map((p) => projectInfo(p.slug)!)
        .filter((p) => !a.checkedOnly || p.checked)
        .slice(0, a.limit),
  ),
  get_project_context: tool(
    "Read a project build pack as Markdown. Use search_projects for slugs.",
    slug,
    (a) => projectContext(a.slug),
  ),
  search_hardware: tool(
    "Search catalog products by name, brand, chip or wireless capability",
    z.strictObject({
      query: optional,
      brand: optional,
      platform: optional,
      wireless: optional,
      limit,
    }),
    (a) =>
      products
        .filter(
          (p) =>
            match([p.name, p.slug, p.chip, p.summary].join(" "), a.query) &&
            match(p.brand, a.brand) &&
            match(p.platformSlug + " " + p.chip, a.platform) &&
            match(p.wireless, a.wireless),
        )
        .slice(0, a.limit)
        .map(({ slug, name, brand, chip, wireless }) => ({
          slug,
          name,
          brand,
          chip,
          wireless,
        })),
  ),
  get_hardware_spec: tool(
    "Read a full product record with compatible repositories and wiring",
    slug,
    (a) => spec(a.slug),
  ),
  get_board_context: tool(
    "Generate Markdown AGENTS.md for a product slug",
    slug,
    (a) => context(a.slug),
  ),
  get_board_pinout: tool(
    "Find a verified header by board name or product slug",
    z.strictObject({ board: optional, query: optional, slug: optional }),
    (a) => {
      if (a.slug) return findBoard(a.slug);
      const q = a.board || a.query;
      if (!q) return;
      const hits = boards.filter((b) =>
        match([b.name, b.slug, ...b.aliases].join(" "), q),
      );
      return hits.length === 1
        ? hits[0]
        : hits.length
          ? { chooseSlug: hits.map((b) => b.slug) }
          : undefined;
    },
  ),
  search_software: tool(
    "Search firmware by board slug, repository, category or license",
    z.strictObject({
      query: optional,
      board: optional,
      category: optional,
      license: optional,
      limit,
    }),
    (a) =>
      software
        .filter(
          (s) =>
            match(s.repo + " " + s.description, a.query) &&
            match(s.category, a.category) &&
            match(s.license || "", a.license) &&
            (!a.board || s.compatibleHardware.some((x) => match(x, a.board))),
        )
        .slice(0, a.limit)
        .map(({ repo, url, description, category, license }) => ({
          repo,
          url,
          description,
          category,
          license,
        })),
  ),
  get_ai_hardware_trends: tool(
    trends.snapshot + " snapshot by track number (1 to 6) or title",
    z.strictObject({
      track: z.union([text, z.number().int().min(1).max(6)]).optional(),
    }),
    ({ track }) => ({
      ...trends,
      items: trends.items.filter(
        (i) =>
          !track ||
          i.track === Number(track) ||
          match(trends.tracks[i.track - 1], String(track)),
      ),
    }),
  ),
};
