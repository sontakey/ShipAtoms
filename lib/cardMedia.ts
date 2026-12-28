import photos from "@/data/platform-photos.json";
import sources from "@/data/card-media.json";

const previews = new Set<string>([
  ...sources.repositoryPreviews,
  ...sources.githubCards,
]);
const collections: Record<string, string> = {
  "x-hardware-discoveries": "/products/pollen-robotics-reachy-mini.webp",
  "voice-assistants": "/projects/basedhardware--omi.webp",
  "open-wearables": "/projects/sqfmi--watchy.webp",
  microduck: "/products/pollen-robotics-microduck.webp",
  stackchan: "/products/m5stack-stackchan.webp",
  cardputer: "/products/m5stack-cardputer.webp",
  "esp32-s3": "/products/espressif-esp32-s3-devkitc-1-n8r8.webp",
};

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
  if (Object.hasOwn(sources.projects, slug))
    return "/card-media/" + slug + ".webp";
  const org = slug.split("--")[0];
  if (["wled", "micropython", "espressif"].includes(org))
    return "/card-media/" + org + ".webp";
  const target = sources.devices[slug as keyof typeof sources.devices];
  if (target) return "/products/" + target + ".webp";
  if (kind === "projects" && previews.has(slug))
    return "/projects/" + slug + ".webp";
  if (Object.hasOwn(sources.logos, org)) return "/card-media/" + org + ".webp";
}
