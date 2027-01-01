import rawDemos from "@/data/x-demos.json";
import { index, base } from "@/lib";
import { demos, demoAddedAt, projectResource, categoryResource, options, type Demo } from "@/lib/demos";

export type ReelChip = {
  href: string;
  label: string;
};

export type ReelItem = {
  id: string;
  demoId: string;
  title: string;
  summary: string;
  detail?: string;
  creatorName: string;
  creatorHandle: string;
  creatorUrl: string;
  url: string;
  poster: string;
  posterWebp: string;
  videoUrl: string;
  videoFallbackUrl: string;
  videoHdUrl?: string;
  width: number;
  height: number;
  durationSec: number;
  orientation: "portrait" | "landscape" | "square";
  postedAt: string;
  addedAt: string;
  likes: number;
  views: number;
  featured: boolean;
  isNewToday: boolean;
  primaryBuild: {
    href: string;
    label: string;
    name: string;
  };
  savePath: string | null;
  chips: ReelChip[];
};

const REMOTE_DEMOS_URL =
  "https://raw.githubusercontent.com/sontakey/ShipAtoms/main/data/x-demos.json";
const PROJECT_PATH_RE = /^\/projects\/[a-z0-9_-][a-z0-9._-]{0,180}$/;

function safePlatformLabel(slug: string): string | null {
  if (slug in options.platforms) return options.platforms[slug];
  return index.get("/platforms/" + slug)?.name ?? null;
}

function safeCategoryEntry(slug: string): { href: string; label: string } | null {
  if (slug === "body") return { href: "/directory/body", label: "CAD & enclosures" };
  try {
    const page = categoryResource(slug);
    return { href: page.href, label: options.categories[slug] || page.name };
  } catch {
    return null;
  }
}

function safeProjectResource(slug: string): { href: string; name: string } | null {
  try {
    return projectResource(slug);
  } catch {
    return null;
  }
}

/** True when a clip was added or posted within the last 24 hours. */
export function isNewToday(
  d: { addedAt?: string; postedAt: string },
  nowMs = Date.now(),
): boolean {
  const dayMs = 86_400_000;
  const postedMs = Date.parse(d.postedAt);
  if (Number.isFinite(postedMs) && nowMs - postedMs >= -3_600_000 && nowMs - postedMs <= dayMs) {
    return true;
  }
  if (d.addedAt) {
    const parsed = d.addedAt.includes("T")
      ? Date.parse(d.addedAt)
      : Date.parse(d.addedAt + "T23:59:59Z");
    if (Number.isFinite(parsed) && nowMs - parsed >= -86_400_000 && nowMs - parsed <= dayMs) {
      return true;
    }
  }
  return false;
}

export function toReelItem(d: Demo, nowMs = Date.now()): ReelItem {
  const chips: ReelChip[] = [];
  const seen = new Set<string>();
  for (const p of d.platforms) {
    const label = safePlatformLabel(p);
    const href = "/platforms/" + p;
    if (label && !seen.has(href)) {
      seen.add(href);
      chips.push({ href, label });
    }
  }
  for (const c of d.categories) {
    if (chips.length >= 3) break;
    const entry = safeCategoryEntry(c);
    if (entry && !seen.has(entry.href)) {
      seen.add(entry.href);
      chips.push(entry);
    }
  }

  const projectLink = d.resources[0] ?? null;
  const primaryBuild = projectLink
    ? { href: projectLink.href, label: "How to build it", name: projectLink.name }
    : chips[0]
      ? { href: chips[0].href, label: "Explore hardware", name: chips[0].label }
      : { href: "/demos", label: "Explore demos", name: "Real hardware demos" };

  const savePath =
    d.resources.find((r) => PROJECT_PATH_RE.test(r.href))?.href ?? null;

  const poster = d.poster;
  const posterWebp = poster.endsWith(".jpg")
    ? poster.slice(0, -4) + ".webp"
    : poster;

  const orientation =
    d.orientation === "portrait" || d.orientation === "square"
      ? d.orientation
      : "landscape";

  return {
    id: d.postId,
    demoId: d.id,
    title: d.title,
    summary: d.summary,
    detail: d.detail,
    creatorName: d.creatorName,
    creatorHandle: d.creatorHandle,
    creatorUrl: d.creatorUrl,
    url: d.url,
    poster,
    posterWebp,
    videoUrl: d.videoUrl,
    videoFallbackUrl: d.videoFallbackUrl,
    videoHdUrl: d.videoHdUrl,
    width: d.width,
    height: d.height,
    durationSec: d.durationSec,
    orientation,
    postedAt: d.postedAt,
    addedAt: demoAddedAt(d),
    likes: d.likes,
    views: d.views,
    featured: Boolean(d.featured),
    isNewToday: isNewToday(d, nowMs),
    primaryBuild,
    savePath,
    chips: chips.slice(0, 3),
  };
}

/**
 * Freshest and most impressive clips first.
 * Scores recency, featured status, engagement (views/likes), and linked build guides.
 */
export function orderReels(items: readonly ReelItem[], nowMs = Date.now()): ReelItem[] {
  const score = (r: ReelItem) => {
    const addedMs = Date.parse(r.addedAt.includes("T") ? r.addedAt : r.addedAt + "T12:00:00Z");
    const postedMs = Date.parse(r.postedAt);
    const refMs = Number.isFinite(addedMs) ? Math.max(addedMs, postedMs || 0) : postedMs || 0;
    const ageDays = Math.max(0, (nowMs - refMs) / 86_400_000);
    const recency = Math.max(0, 36 - ageDays * 0.45);
    const engagement = Math.log10(r.views + 10) * 3.5 + Math.log10(r.likes + 10) * 4.5;
    const featuredBoost = r.featured ? 8 : 0;
    const buildBoost = r.savePath ? 4 : 0;
    const portraitBoost = r.orientation === "portrait" ? 3 : 0;
    return recency + engagement + featuredBoost + buildBoost + portraitBoost;
  };
  return items
    .slice()
    .sort((a, b) => score(b) - score(a) || b.postedAt.localeCompare(a.postedAt) || b.id.localeCompare(a.id));
}

export function getStaticReels(nowMs = Date.now()): ReelItem[] {
  const active = demos.filter((d) => !d.unavailable && d.videoUrl && d.poster);
  return orderReels(active.map((d) => toReelItem(d, nowMs)), nowMs);
}

/**
 * Loads reels for Server Components.
 * Uses bundled data during build/tests and checks raw GitHub main on Vercel ISR
 * so daily X discovery additions appear without a code deploy.
 */
export async function loadReels(): Promise<ReelItem[]> {
  const nowMs = Date.now();
  const isVercelRuntime =
    process.env.VERCEL === "1" &&
    process.env.NEXT_PHASE !== "phase-production-build";

  if (!isVercelRuntime) {
    return getStaticReels(nowMs);
  }

  try {
    const res = await fetch(REMOTE_DEMOS_URL, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return getStaticReels(nowMs);
    const rows = (await res.json()) as unknown;
    if (!Array.isArray(rows) || rows.length === 0) return getStaticReels(nowMs);

    const parsed: ReelItem[] = [];
    for (const row of rows) {
      if (
        !row ||
        typeof row !== "object" ||
        row.unavailable ||
        typeof row.postId !== "string" ||
        typeof row.videoUrl !== "string" ||
        typeof row.poster !== "string" ||
        typeof row.title !== "string"
      ) {
        continue;
      }
      const projects: string[] = Array.isArray(row.projects) ? row.projects.filter((x: unknown): x is string => typeof x === "string") : [];
      const categories: string[] = Array.isArray(row.categories) ? row.categories.filter((x: unknown): x is string => typeof x === "string") : [];
      const platforms: string[] = Array.isArray(row.platforms) ? row.platforms.filter((x: unknown): x is string => typeof x === "string") : [];
      const resources = projects
        .map(safeProjectResource)
        .filter((x): x is { href: string; name: string } => x !== null);
      const demo: Demo = {
        ...(row as Demo),
        projects,
        categories,
        platforms,
        resources,
      };
      parsed.push(toReelItem(demo, nowMs));
    }
    return parsed.length ? orderReels(parsed, nowMs) : getStaticReels(nowMs);
  } catch {
    return getStaticReels(nowMs);
  }
}

export function findReelById(reels: readonly ReelItem[], id: string): ReelItem | undefined {
  const clean = id.replace(/^x-/, "");
  return reels.find((r) => r.id === clean || r.demoId === id);
}

export function clampText(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return (space > max * 0.55 ? cut.slice(0, space) : cut).replace(/[.,;:\-\s]+$/, "") + ".";
}

export function reelSeoTitle(reel: ReelItem): string {
  const suffix = " | ShipAtoms Reels";
  const maxBase = 60 - suffix.length;
  const clean = reel.title.replace(/\s+/g, " ").trim();
  const baseTitle =
    clean.length <= maxBase
      ? clean
      : clean.slice(0, maxBase).replace(/\s+\S*$/, "").replace(/[.,;:\-\s]+$/, "");
  return (baseTitle.length >= 6 ? baseTitle : clean.slice(0, maxBase)) + suffix;
}

export function reelSeoDescription(reel: ReelItem): string {
  const summary = reel.summary.replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");
  const credit = `Watch ${reel.creatorName} (@${reel.creatorHandle}) demo this hardware build on ShipAtoms Reels and explore how to build it yourself.`;
  const combined = `${summary}. ${credit}`;
  if (combined.length <= 156 && combined.length >= 112) return combined;
  if (combined.length > 156) {
    const shortCredit = `Watch @${reel.creatorHandle}'s hardware build on ShipAtoms Reels and see how to build it.`;
    const alt = `${summary}. ${shortCredit}`;
    if (alt.length <= 156 && alt.length >= 112) return alt;
    return clampText(alt, 155);
  }
  return clampText(
    `${combined} Swipe more ESP32, robotics and open hardware demos.`,
    155,
  );
}

export function reelVideoSchema(reel: ReelItem, path: string) {
  const pageUrl = base + path;
  const title = reelSeoTitle(reel);
  const description = reelSeoDescription(reel);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": pageUrl + "#page",
        url: pageUrl,
        name: title,
        description,
        isPartOf: { "@id": base + "/#site" },
        inLanguage: "en-US",
        mainEntity: { "@id": pageUrl + "#video" },
      },
      {
        "@type": "VideoObject",
        "@id": pageUrl + "#video",
        name: reel.title,
        description: reel.summary,
        thumbnailUrl: [base + reel.poster],
        contentUrl: reel.videoUrl,
        embedUrl: pageUrl,
        uploadDate: reel.postedAt,
        duration: "PT" + Math.max(1, Math.round(reel.durationSec)) + "S",
        width: reel.width,
        height: reel.height,
        isBasedOn: reel.url,
        creator: {
          "@type": "Person",
          name: reel.creatorName,
          alternateName: "@" + reel.creatorHandle,
          url: reel.creatorUrl,
        },
        publisher: {
          "@type": "Organization",
          name: "ShipAtoms",
          url: base,
        },
      },
    ],
  };
}

export function staticReelIds(): string[] {
  return rawDemos
    .filter((d) => !("unavailable" in d && d.unavailable) && d.videoUrl && d.poster)
    .map((d) => d.postId);
}
