import raw from "@/data/x-demos.json";
import { index } from "@/lib";
import collections from "@/data/ai-categories.json";

type DemoRecord = Omit<
  (typeof raw)[number],
  "projects" | "categories" | "platforms" | "detail"
> & {
  projects: string[];
  categories: string[];
  platforms: string[];
  detail?: string;
  reposts?: number;
  bookmarks?: number;
  addedAt?: string;
  unavailable?: boolean;
};
export type DemoPhoto = {
  src: string;
  webp: string;
  alt: string;
  width: number;
  height: number;
};
export type Demo = Omit<DemoRecord, "videoUrl" | "videoFallbackUrl" | "videoHdUrl"> & {
  videoUrl?: string;
  videoFallbackUrl?: string;
  videoHdUrl?: string;
  photos?: DemoPhoto[];
  resources: { href: string; name: string }[];
};

export function projectResource(slug: string) {
  for (const prefix of ["projects", "discoveries"]) {
    const page = index.get("/" + prefix + "/" + slug);
    if (page) return { href: page.href, name: page.name };
  }
  for (const [group, rows] of Object.entries(collections)) {
    const row = rows.find(
      (r) => r.repo.toLowerCase().replace("/", "--") === slug,
    );
    if (row)
      return { href: "/collections/" + group + "#" + slug, name: row.name };
  }
  throw Error("Unknown demo project " + slug);
}
export function categoryResource(slug: string) {
  for (const prefix of [
    "/collections/",
    "/esp32-projects/",
    "/directory/",
    "/",
  ]) {
    if (
      prefix === "/" &&
      !["esp32-projects", "microduck", "physical-ai", "pcb-tools"].includes(
        slug,
      )
    )
      continue;
    const page = index.get(prefix + slug);
    if (page) return page;
  }
  throw Error("Unknown demo category " + slug);
}
export const demos: Demo[] = raw.map((d) => ({
  ...d,
  resources: d.projects.map(projectResource),
}));
export const options = {
  categories: Object.fromEntries(
    [...new Set(raw.flatMap((d) => d.categories))].map((k) => [
      k,
      k === "body" ? "CAD & enclosures" : categoryResource(k).name,
    ]),
  ),
  platforms: Object.fromEntries(
    [...new Set(raw.flatMap((d) => d.platforms))].map((k) => [
      k,
      index.get("/platforms/" + k)!.name,
    ]),
  ),
};

/** Day a demo joined ShipAtoms. Falls back to the metrics capture day for older records. */
export function demoAddedAt(d: { addedAt?: string; metricsCapturedAt: string }) {
  return d.addedAt || d.metricsCapturedAt;
}

type Pickable = {
  id: string;
  projects: string[];
  orientation: string;
  postedAt: string;
  metricsCapturedAt: string;
  addedAt?: string;
  unavailable?: boolean;
  videoUrl?: string;
  poster?: string;
};

/**
 * Homepage demos, newest additions first, so each daily discovery refreshes the
 * section with no manual edits. Skips demos marked unavailable or missing a
 * video or poster, keeps at most one demo per project, and keeps a mix of
 * portrait and widescreen clips. The lead slot is a wide split card, so the
 * newest widescreen demo leads.
 */
export function selectHomeDemos<T extends Pickable>(
  list: readonly T[],
  limit = 7,
): T[] {
  const sorted = list
    .filter((d) => !d.unavailable && d.videoUrl && d.poster)
    .slice()
    .sort(
      (a, b) =>
        demoAddedAt(b).localeCompare(demoAddedAt(a)) ||
        b.postedAt.localeCompare(a.postedAt) ||
        b.id.localeCompare(a.id),
    );
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const d of sorted) {
    if (d.projects.some((p) => seen.has(p))) continue;
    d.projects.forEach((p) => seen.add(p));
    unique.push(d);
  }
  const picked = unique.slice(0, limit);
  const isPortrait = (d: T) => d.orientation === "portrait";
  // Keep at least two of each orientation when the pool allows it.
  for (const wantPortrait of [true, false]) {
    const matches = (d: T) => isPortrait(d) === wantPortrait;
    const target = Math.min(2, unique.filter(matches).length);
    while (picked.filter(matches).length < target) {
      const add = unique.find((d) => matches(d) && !picked.includes(d));
      const dropAt = picked.map(matches).lastIndexOf(false);
      if (!add || dropAt < 0) break;
      picked[dropAt] = add;
    }
  }
  picked.sort(
    (a, b) =>
      demoAddedAt(b).localeCompare(demoAddedAt(a)) ||
      b.postedAt.localeCompare(a.postedAt) ||
      b.id.localeCompare(a.id),
  );
  const lead = picked.findIndex((d) => d.orientation === "landscape");
  if (lead > 0) picked.unshift(...picked.splice(lead, 1));
  return picked;
}

export const homeDemos = selectHomeDemos(demos.filter((d) => d.poster.startsWith("/demos/")));

export function homeDemosFreshness(list: readonly Pickable[] = homeDemos) {
  const latest = list.map(demoAddedAt).sort().at(-1) || "";
  return latest;
}
