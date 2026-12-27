import { platformsFor } from "./membership";
import data from "@/data/projects.json";
import images from "@/data/images.json";
import proof from "@/data/evidence.json";
import sites from "@/data/sites.json";
import snapshots from "@/data/captures.json";
export const projects = data;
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
  atom?: boolean;
  facets?: string[];
  platforms?: string[];
  license?: string;
  og?: boolean;
  meta?: string;
};
export function projectCard(p: (typeof projects)[number]): Card {
  const members = platformsFor(p);
  const illustrated = members.some((x) => x.name === p.category);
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
    img: illustrated
      ? "/platforms/" + p.slug + ".svg"
      : visual[p.slug]?.kind === "fallback"
        ? "/silicon.webp"
        : "/projects/" + p.slug + ".webp",
    summary: p.summary,
    facets,
    platforms: members.length ? members.map((x) => x.name) : undefined,
    stars: p.stars,
    tag,
    license: p.license,
    atom: !!evidence[p.slug],
    meta: p.repo,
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
const featured = [
  "climbsnail--holocubic_aio",
  "armoredturtle--boxturtle",
  "imike78--nest-mini-drop-in-pcb",
  "peng-zhihui--electronbot",
  "talismandesign--pocketmage_pda",
  "carrot-collective--ercf_v2",
  "jamro--tiny-engineer",
  "peng-zhihui--peak",
  "atomic14--esp32-zxspectrum-hardware",
  "dustinwatts--freetouchdeck",
  "stack-chan--stack-chan",
  "akuehlewind--esphome-touch-display-mount",
];
const order = (slug: string) =>
  featured.includes(slug) ? featured.indexOf(slug) : 100;
export const all = [...projects]
  .sort((a, b) => order(a.slug) - order(b.slug))
  .map(projectCard);
export const sitesList = tools.map(siteCard);
export const group = (g: string) => all.filter((p) => p.facets?.includes(g));
