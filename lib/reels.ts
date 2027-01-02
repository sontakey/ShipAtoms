import rawDemos from "@/data/x-demos.json";
import { index, base } from "@/lib";
import { demos, demoAddedAt, projectResource, categoryResource, options, type Demo, type DemoPhoto } from "@/lib/demos";

export type ReelSort = "hot" | "newest" | "popular";

export const INITIAL_REELS_COUNT = 12;
export const REELS_PAGE_SIZE = 24;
export const STATIC_PREBUILD_REELS = 12;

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
  posterOg: string;
  photos?: DemoPhoto[];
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
  reposts: number;
  bookmarks: number;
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

export type ReelsPageResult = {
  items: ReelItem[];
  total: number;
  nextCursor: number | null;
  sort: ReelSort;
};

const REMOTE_DEMOS_URL =
  "https://raw.githubusercontent.com/sontakey/ShipAtoms/main/data/x-demos.json";
const PROJECT_PATH_RE = /^\/projects\/[a-z0-9_-][a-z0-9._-]{0,180}$/;

export function parseReelSort(value: string | null | undefined): ReelSort {
  if (value === "newest" || value === "popular" || value === "hot") return value;
  return "hot";
}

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

/** Weighted engagement score blending likes, reposts, bookmarks and views. */
export function reelPopularityScore(r: {
  likes: number;
  reposts?: number;
  bookmarks?: number;
  views: number;
}): number {
  const likes = Math.max(0, r.likes || 0);
  const reposts = Math.max(0, r.reposts || 0);
  const bookmarks = Math.max(0, r.bookmarks || 0);
  const views = Math.max(0, r.views || 0);
  return likes + 2 * reposts + 1.5 * bookmarks + 0.01 * views;
}

/**
 * Hot ranking score blending recency and log-scaled engagement with gravity time decay.
 * Fresh popular clips surface first; older viral hits stay competitive without burying today's builds.
 */
export function reelHotScore(
  r: {
    likes: number;
    reposts?: number;
    bookmarks?: number;
    views: number;
    postedAt: string;
    featured?: boolean;
  },
  nowMs = Date.now(),
): number {
  const pop = reelPopularityScore(r);
  const engagement = Math.log10(1 + pop);
  const postedMs = Date.parse(r.postedAt);
  const ageDays = Number.isFinite(postedMs)
    ? Math.max(0, (nowMs - postedMs) / 86_400_000)
    : 365;
  const featuredBonus = r.featured ? 0.15 : 0;
  return (engagement + 0.5 + featuredBonus) / Math.pow(ageDays + 2, 0.65);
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
  const primaryBuild = d.photos?.length && !projectLink
    ? { href: "/guides/pcb-art", label: "Learn PCB art", name: "PCB art guide" }
    : projectLink
    ? { href: projectLink.href, label: "How to build it", name: projectLink.name }
    : chips[0]
      ? { href: chips[0].href, label: "Explore hardware", name: chips[0].label }
      : { href: "/demos", label: "Explore demos", name: "Real hardware demos" };

  const savePath =
    d.resources.find((r) => PROJECT_PATH_RE.test(r.href))?.href ?? null;

  const isRemotePoster = d.poster.startsWith("https://");
  const poster = d.poster;
  const posterWebp = isRemotePoster
    ? poster
    : poster.endsWith(".jpg")
      ? poster.slice(0, -4) + ".webp"
      : poster;
  const posterOg = isRemotePoster
    ? d.sourcePosterUrl || poster
    : base + poster;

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
    posterOg,
    ...(d.photos ? { photos: d.photos } : {}),
    videoUrl: d.videoUrl ?? "",
    videoFallbackUrl: d.videoFallbackUrl ?? "",
    videoHdUrl: d.videoHdUrl,
    width: d.width,
    height: d.height,
    durationSec: d.durationSec,
    orientation,
    postedAt: d.postedAt,
    addedAt: demoAddedAt(d),
    likes: d.likes,
    reposts: d.reposts ?? 0,
    bookmarks: d.bookmarks ?? 0,
    views: d.views,
    featured: Boolean(d.featured),
    isNewToday: isNewToday(d, nowMs),
    primaryBuild,
    savePath,
    chips: chips.slice(0, 3),
  };
}

export function sortReels(
  items: readonly ReelItem[],
  sort: ReelSort = "hot",
  nowMs = Date.now(),
): ReelItem[] {
  const copy = items.slice();
  if (sort === "newest") {
    return copy.sort(
      (a, b) =>
        b.postedAt.localeCompare(a.postedAt) ||
        b.likes - a.likes ||
        b.id.localeCompare(a.id),
    );
  }
  if (sort === "popular") {
    return copy.sort(
      (a, b) =>
        reelPopularityScore(b) - reelPopularityScore(a) ||
        b.postedAt.localeCompare(a.postedAt) ||
        b.id.localeCompare(a.id),
    );
  }
  return copy.sort(
    (a, b) =>
      reelHotScore(b, nowMs) - reelHotScore(a, nowMs) ||
      b.postedAt.localeCompare(a.postedAt) ||
      b.id.localeCompare(a.id),
  );
}

/** Alias for default hot ordering. */
export function orderReels(items: readonly ReelItem[], nowMs = Date.now()): ReelItem[] {
  return sortReels(items, "hot", nowMs);
}

export function getReelsPage(
  reels: readonly ReelItem[],
  opts: {
    sort?: ReelSort;
    cursor?: number;
    limit?: number;
    excludeId?: string | null;
    nowMs?: number;
  } = {},
): ReelsPageResult {
  const sort = opts.sort ?? "hot";
  const cursor = Math.max(0, Math.floor(opts.cursor ?? 0));
  const limit = Math.min(50, Math.max(1, Math.floor(opts.limit ?? REELS_PAGE_SIZE)));
  const sorted = sortReels(reels, sort, opts.nowMs ?? Date.now());
  const filtered = opts.excludeId
    ? sorted.filter((r) => r.id !== opts.excludeId)
    : sorted;
  const items = filtered.slice(cursor, cursor + limit);
  const nextCursor = cursor + items.length < filtered.length ? cursor + items.length : null;
  return {
    items,
    total: filtered.length,
    nextCursor,
    sort,
  };
}

export function getStaticReels(nowMs = Date.now()): ReelItem[] {
  const active = demos.filter((d) => !d.unavailable && (d.videoUrl || d.photos?.length) && d.poster);
  return orderReels(active.map((d) => toReelItem(d, nowMs)), nowMs);
}

/**
 * Loads reels for Server Components and API routes.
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

  const bundled = getStaticReels(nowMs);
  try {
    const res = await fetch(REMOTE_DEMOS_URL, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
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
        (typeof row.videoUrl !== "string" &&
          !(row.mediaType === "photo" && Array.isArray(row.photos) && row.photos.length > 0)) ||
        typeof row.poster !== "string" ||
        typeof row.title !== "string"
      ) {
        continue;
      }
      const projects: string[] = Array.isArray(row.projects)
        ? row.projects.filter((x: unknown): x is string => typeof x === "string")
        : [];
      const categories: string[] = Array.isArray(row.categories)
        ? row.categories.filter((x: unknown): x is string => typeof x === "string")
        : [];
      const platforms: string[] = Array.isArray(row.platforms)
        ? row.platforms.filter((x: unknown): x is string => typeof x === "string")
        : [];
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
    return parsed.length >= bundled.length ? orderReels(parsed, nowMs) : bundled;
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
  if (reel.photos?.length) {
    const text = reel.summary + " View PCB art shared by @" + reel.creatorHandle + " on X and learn PCB design techniques.";
    return clampText(text, 155);
  }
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
  const schema = {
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
        thumbnailUrl: [reel.posterOg],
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
  }
  if (reel.photos?.length) {
    const page = schema["@graph"][0] as Record<string, unknown>;
    const media = schema["@graph"][1] as Record<string, unknown>;
    page.mainEntity = { "@id": pageUrl + "#image" };
    media["@type"] = "ImageObject";
    media["@id"] = pageUrl + "#image";
    media.contentUrl = reel.posterOg;
    delete media.embedUrl;
    delete media.duration;
    delete media.uploadDate;
  }
  return schema;
}

/**
 * Returns only the top hot clip IDs for static prebuilding so build time stays
 * constant as the catalog scales to thousands. Remaining clips render on-demand via ISR.
 */
export function staticReelIds(limit = STATIC_PREBUILD_REELS): string[] {
  return getStaticReels()
    .slice(0, limit)
    .map((r) => r.id);
}
