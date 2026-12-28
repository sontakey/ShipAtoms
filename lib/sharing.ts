import projects from "@/data/projects.json";
import { software } from "./bench";
import { pcbProfiles } from "./pcb";
import { guides } from "./physical-ai";

function owner(source?: string | null) {
  const match = source?.match(
    /^https:\/\/(?:github.com|gitlab.com|huggingface.co)\/(?:datasets\/)?([^/]+)/,
  );
  return match?.[1] || "";
}
export const listings = [
  ...projects.map((p) => ({
    slug: p.slug,
    name: p.name,
    href: "/projects/" + p.slug,
    category: p.category,
    owner: p.repo.split("/")[0],
    board: p.chips.join(", "),
  })),
  ...software
    .filter((s) => !s.projectSlug)
    .map((s) => ({
      slug: s.slug,
      name: s.repo.split("/").pop()!,
      href: "/software/" + s.slug,
      category: s.category,
      owner: owner(s.url),
      board: "",
    })),
  ...pcbProfiles.map((t) => ({
    slug: t.slug,
    name: t.name,
    href: t.href,
    category: t.category,
    owner: owner(t.repoUrl),
    board: "",
  })),
  ...guides.map((g) => ({
    slug: g.slug,
    name: g.name,
    href: g.href,
    category: g.type,
    owner: owner(g.source),
    board: g.hardware[0] || "",
  })),
];
export const bySlug = new Map(listings.map((p) => [p.slug, p]));
export const byPath = new Map(listings.map((p) => [p.href, p]));
export type Listing = (typeof listings)[number];
