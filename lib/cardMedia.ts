import { collectionMedia as collections } from "./collectionMedia";
import photos from "@/data/platform-photos.json";
import sources from "@/data/card-index.json";

const previews = new Set<string>(sources.previews);
const projects = new Set<string>(sources.projects);
const logos = new Set<string>(sources.logos);
export function repositoryPhoto(repo: string) {
  const slug = repo.toLowerCase().replace("/", "--");
  if (projects.has(slug)) return "/card-media/" + slug + ".webp";
  if (previews.has(slug)) return "/projects/" + slug + ".webp";
}

export function isOwnerLogo(src: string) {
  const key = src.match(/^\/card-media\/([^/]+)\.webp$/)?.[1];
  return !!key && (logos.has(key) || key === "solidcraft" || key === "iterx-cli");
}

// Only exact identities. A chip family or platform tag alone cannot identify a build.
export function cardMedia(href: string) {
  if (Object.hasOwn(sources.links, href))
    return sources.links[href as keyof typeof sources.links];
  const github = href.match(/^https:\/\/github\.com\/([^/]+)\/([^/#?]+)\/?$/i);
  if (github)
    href = "/projects/" + (github[1] + "--" + github[2]).toLowerCase();
  const [, kind, slug] = href.split(/[?#]/)[0].split("/");
  if (kind === "microduck") return collections.microduck;
  if (!slug) return;
  if (kind === "products") return "/products/" + slug + ".webp";
  if (kind === "platforms" && !href.includes("#"))
    return photos[slug as keyof typeof photos]?.path;
  if (kind === "collections") return collections[slug];
  if (slug === "arduinoenigma--enigmaqrclock") return photos.arduino.path;
  if (kind !== "projects" && kind !== "software" && kind !== "discoveries")
    return;
  if (projects.has(slug))
    return "/card-media/" + slug + ".webp";
  const org = slug.split("--")[0];
  if (["wled", "micropython", "espressif"].includes(org))
    return "/card-media/" + org + ".webp";
  const target = sources.devices[slug as keyof typeof sources.devices];
  if (target) return "/products/" + target + ".webp";
  if (kind === "projects" && previews.has(slug))
    return "/projects/" + slug + ".webp";
  if (logos.has(org)) return "/card-media/" + org + ".webp";
}
