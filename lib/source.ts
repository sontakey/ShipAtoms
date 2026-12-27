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
};
export const sources: Record<string, Source> = raw;
export function owner(p: Project) {
  return sources[p.slug].owner.toLowerCase();
}
export const authors = Array.from(new Set(projects.map(owner)))
  .sort()
  .map((slug) => {
    const works = projects.filter((p) => owner(p) === slug);
    const { owner: name, org } = sources[works[0].slug];
    return {
      slug,
      name,
      works,
      org,
      href: "/authors/" + slug,
      summary:
        name +
        " owns " +
        works
          .slice(0, 3)
          .map((p) => p.name)
          .join(", ") +
        (works.length > 3
          ? " and " + (works.length - 3) + " more projects"
          : "") +
        " on GitHub. Explore source files and related builds.",
    };
  });
export function identity(p: Project) {
  const s = sources[p.slug];
  return {
    "@type": s.org ? "Organization" : "Person",
    name: s.owner,
    url: "https://shipatoms.com/authors/" + owner(p),
    sameAs: "https://github.com/" + s.owner,
  };
}
export function neighbors(p: Project, other = false) {
  const a = sources[p.slug];
  return projects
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
      const why = [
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
