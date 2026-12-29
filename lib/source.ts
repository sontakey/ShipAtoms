import accounts from "@/data/authors.json";
import cachedAvatars from "@/data/owner-avatars.json";
import raw from "@/data/sources.json";
import { projects } from "./catalog";
type Project = (typeof projects)[number];
type Source = {
  features: Record<string, string[]>;
  demo: string | null;
  boards: string[];
  owner: string;
  org: boolean;
  repo: string;
  sha: string;
  language: string | null;
  archived: boolean;
  readme: string | null;
  mentions: string[];
  files: Record<string, string>;
  folders: string[];
  limited: string;
  video: string | null;
  license: string | null;
  licenseReview?: { note: string; references: Record<string, string> };
};
export const sources: Record<string, Source> = raw;
export function owner(p: Project) {
  return sources[p.slug].owner.toLowerCase();
}
// Only revision-backed projects have author profiles and source evidence.
const pinned = projects.filter((p) => sources[p.slug]);
export const authors = Array.from(new Set(pinned.map(owner)))
  .sort()
  .map((slug) => {
    const works = pinned.filter((p) => owner(p) === slug);
    const account = accounts[slug as keyof typeof accounts];
    const name = account.name || account.login;
    let website = "";
    if (account.blog)
      try {
        const u = new URL(
          /^https?:\/\//i.test(account.blog)
            ? account.blog
            : "https://" + account.blog,
        );
        if (u.hostname.includes(".") && !u.username && !u.password)
          website = u.href;
      } catch {
        /* Invalid free-form website field. */
      }
    const cached = (cachedAvatars as Record<string, { path: string; source: string }>)[slug];
    return {
      ...account,
      avatar_url: cached?.path || account.avatar_url,
      // MCP describes the interface, not the field of a printing specialist.
      field: works.every((p) =>
        ["Slicers & toolpaths", "Printers & firmware"].includes(p.category),
      ) ? "3D Printing & Motion" : account.field,
      slug,
      works,
      website,
      name,
      org: account.type === "Organization",
      href: "/authors/" + slug,
    };
  });
export const accountsBySlug = new Map(authors.map((a) => [a.slug, a]));
export function identity(p: Project) {
  const a = accountsBySlug.get(owner(p))!;
  return {
    "@type": a.org ? "Organization" : "Person",
    name: a.name,
    alternateName: a.login,
    image: accounts[a.slug as keyof typeof accounts].avatar_url,
    description: a.description,
    url: "https://shipatoms.com" + a.href,
    sameAs: [
      a.html_url,
      a.website,
      a.twitter_username && "https://x.com/" + a.twitter_username,
    ].filter(Boolean),
  };
}
export function neighbors(p: Project, other = false) {
  const a = sources[p.slug];
  return pinned
    .flatMap((q) => {
      if (q === p || (other && owner(q) === owner(p))) return [];
      const b = sources[q.slug],
        same = owner(q) === owner(p),
        category = q.category === p.category;
      const common = a.mentions.filter(
        (t) =>
          b.mentions.includes(t) &&
          !["Python", "Docker", "Node.js", "BLE"].includes(t),
      );
      const chip = p.chips.find(
        (t) => t !== "ESP32" && q.chips.some((c) => c === t),
      );
      const family = p.name.split(/[_-]/)[0];
      const match =
        /^(holocubic|voron|gridfinity|meshtastic|esphome|openbambu|watchy|wled|tasmota)$/i.test(
          family,
        ) &&
        q.name.toLowerCase().includes(family.toLowerCase()) &&
        !/^esp32|^arduino|^printer/i.test(family);
      const robotics = [p, q].every((item) =>
        /\brobots?\b|\brobotic(s)?\b/i.test(item.summary),
      );
      const arms =
        robotics && [p, q].every((item) => /\barms?\b/i.test(item.summary));
      const sharedBoard = a.boards.find((id) => b.boards.includes(id));
      const sharedFeature = Object.values(a.features)
        .flat()
        .find(
          (t) =>
            ![
              "Wi-Fi",
              "Bluetooth",
              "SPI",
              "UART",
              "OTA",
              "web interface",
            ].includes(t) && Object.values(b.features).flat().includes(t),
        );
      const why = [
        sharedBoard ? "PlatformIO · " + sharedBoard : "",
        sharedFeature && !common.includes(sharedFeature) ? sharedFeature : "",
        arms
          ? "Robot arm mechanics"
          : robotics
            ? "Robot control and motion"
            : "",
        match ? family + " family" : "",
        same ? "From " + a.owner : "",
        chip,
        ...common.filter((t) => t !== chip).slice(0, 2),
        category && !common.length && !chip && !same && !match
          ? p.category
          : "",
      ].filter(Boolean);
      return why.length
        ? [
            {
              q,
              why: why.join(" · "),
              score:
                Number(match) * 50 +
                Number(!!sharedBoard) * 10 +
                Number(!!sharedFeature) * 3 +
                Number(arms) * 15 +
                Number(robotics) * 5 +
                Number(same) * 20 +
                Number(category) * 6 +
                Number(!!chip) * 4 +
                Math.min(common.length, 4) * 3,
            },
          ]
        : [];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
