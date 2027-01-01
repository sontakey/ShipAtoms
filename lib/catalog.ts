import { iterxPages } from "./iterx";
import { cardMedia } from "@/lib/cardMedia";
import scenes from "@/data/scene-files.json";
import signals from "@/data/trend-signals.json";
const scores = new Map(signals.github.map((s) => [s.repo, s.score]));
import { platformsFor } from "./membership";
import data from "@/data/projects.json";
import images from "@/data/images.json";
import proof from "@/data/evidence.json";
import sites from "@/data/sites.json";
import snapshots from "@/data/captures.json";
import { duplicateLabels } from "./duplicateTitles";
export const projects = data;
const labels = duplicateLabels(projects);
export const projectLabel = (repo: string) => labels.get(repo.toLowerCase());
export const evidence: Record<
  string,
  { commit: string; license: string; files: string[] }
> = proof;
export const visual: Record<string, { kind: string; url: string }> = images;
export const logos = [
  "atopile",
  "altium",
  "altium-monkey",
  "tscircuit",
  "heypcb",
  "prusa",
  "jlcpcb",
  "pcbway",
  "kicad",
  "zoo",
  "espressif",
];
export const tools = sites.map(([slug, name, category, summary]) => ({
  name,
  slug,
  category,
  summary,
  url: (snapshots as Record<string, { url: string }>)[slug].url,
}));
export type Card = {
  name: string;
  summary: string;
  href: string;
  img: string;
  tag: string;
  logo?: string;
  stars?: number;
  pushed?: string;
  score?: number;
  atom?: boolean;
  facets?: string[];
  platforms?: string[];
  license?: string;
  og?: boolean;
  meta?: string;
  repoLabel?: string;
  previewLabel?: string;
};
// Only exact board matches. Platform membership alone does not identify a board.
const projectBoards: Record<string, string> = {
  "waveshareteam--esp32-s3-touch-lcd-4.3": "waveshare-esp32-s3-touch-lcd-4-3",
  "waveshareteam--esp32-s3-touch-lcd-1.28": "waveshare-esp32-s3-touch-lcd-1-28",
  "xinyuan-lilygo--t-display-s3-amoled": "lilygo-t-display-s3-amoled",
  "m5stack--m5core2": "m5stack-core2",
};

export function projectCard(p: (typeof projects)[number]): Card {
  const members = platformsFor(p);
  const illustrated = members.some((x) => x.name === p.category);
  const media = cardMedia("/projects/" + p.slug);
  const hasPreview = !illustrated && p.category !== "AI Voice Assistants" && visual[p.slug]?.kind !== "fallback";
  const board = p.robotArt || projectBoards[p.slug];
  const facets = [
    ...members.map((x) => x.name),
    ...p.groups,
    ...p.chips,
    ...p.capabilities.map((x) => x.replace("cap-", "").replaceAll("-", " ")),
    p.category,
    p.pillar || "",
    p.has_cad ? "CAD" : "",
    p.has_pcb ? "PCB" : "",
    p.has_kicad ? "KiCad" : "",
    evidence[p.slug] ? "Atom-Ready" : "",
  ].filter(Boolean);
  const tag = p.chips[0] || p.pillar || p.category;
  return {
    name: p.name,
    href: "/projects/" + p.slug,
    img: board
      ? `/products/${board}.webp`
      : media || (hasPreview
        ? `/projects/${p.slug}.webp`
        : `/scenes/${scenes["featured-projects"]}-960.webp`),
    summary: p.summary,
    facets,
    platforms: members.length ? members.map((x) => x.name) : undefined,
    stars: p.stars,
    pushed: p.pushed,
    score: scores.get(p.repo),
    tag,
    license: p.license,
    atom: !!evidence[p.slug],
    meta: p.repo,
    repoLabel: projectLabel(p.repo),
    og: visual[p.slug]?.kind === "OpenGraph",
    logo: illustrated
      ? undefined
      : p.chips.length
        ? "espressif"
        : [
            ...logos,
            "bambulab",
            "seeed",
            "mouser",
            "lcsc",
            "digikeyelectronics",
          ].find((x) =>
            p.repo
              .toLowerCase()
              .includes(x === "digikeyelectronics" ? "digikey" : x),
          ),
  };
}
export function siteCard(t: (typeof tools)[number]): Card {
  return {
    ...t,
    tag: t.category,
    facets: [t.category, "Web tools"],
    img: "/snapshots/" + t.slug + ".webp",
    href: t.url,
    logo: logos.includes(t.slug) ? t.slug : undefined,
  };
}
export const all = [...projects]
  .sort((a, b) => b.stars - a.stars)
  .map(projectCard);
export const sitesList = tools.map(siteCard);
export const iterxCards: Card[] = iterxPages.map(p => ({
  name: p.name, href: p.href, summary: p.summary, img: p.image,
  tag: p.repo ? "Hardware MCP" : p.section === "products" ? "PCB mill" : "Desktop software",
  facets: [...p.topics, "IterxAI"], license: p.license[0],
  meta: p.repo, pushed: p.pushed, stars: p.repo ? p.stars : undefined,
}));
export const group = (g: string) =>
  (g === "MCP" ? [...all, ...iterxCards] : all).filter(p => p.facets?.includes(g));
