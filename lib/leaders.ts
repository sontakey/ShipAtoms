import bundled from "@/data/leaders.json";

export type LeaderSignals = {
  stars?: number;
  forks?: number;
  capturedAt: string;
  growth7?: number | null;
  growth7Days?: number | null;
  growth30?: number | null;
  growth30Days?: number | null;
  growthSince?: number | null;
  growthSinceDay?: string | null;
  growthSinceDays?: number | null;
  pushedAt?: string | null;
  daysSincePush?: number | null;
  lastRelease?: string | null;
  lastReleaseAt?: string | null;
  daysSinceRelease?: number | null;
  downloads?: { kind: string; package: string; count: number; days: number } | null;
  xClips?: number;
  xLikes?: number;
  xViews?: number;
  archived?: boolean;
  catalogProjects?: number;
  softwareGuides?: number;
  catalogUses?: number;
  usesSince?: number | null;
  sinceDay?: string | null;
};

export type Leader = {
  id: string;
  name: string;
  repo?: string;
  href: string;
  image: string | null;
  kind?: string | null;
  brand?: string | null;
  summary?: string | null;
  signals: LeaderSignals;
  components: { adoption: number | null; momentum: number | null; quality: number | null };
  score: number;
  status: string;
  rank: number;
  previousRank?: number | null;
  change?: number | "new" | null;
  growthStatus?: string;
};

export type Unranked = { name: string; href?: string | null; kind?: string | null; missingSignals: string[] };

export type LeaderCategory = {
  slug: string;
  name: string;
  short: string;
  kind: "boards" | "github";
  about: string;
  why: string;
  links: [string, string][];
  count: number;
  leaders: Leader[];
  excluded: Leader[];
  unranked: Unranked[];
};

export type Change = {
  type: "new-leader" | "new-top5" | "up" | "down";
  category: string;
  categoryName: string;
  name: string;
  href: string;
  from?: string | number;
  rank?: number;
  move?: number;
};

export type Mover = {
  category: string;
  categoryName: string;
  name: string;
  href: string;
  image: string | null;
  rank: number;
  weekChange: number | null;
  growth: number | null;
  growthDays: number | null;
  stars: number | null;
};

export type LeadersData = {
  day: string;
  updatedAt: string;
  previousDay: string | null;
  weekReferenceDay: string | null;
  historyStart: string;
  growth: { base7: string | null; base30: string | null; sinceDay: string | null; note: string };
  method: { weights: { momentum: number; adoption: number; quality: number }; summary: string };
  changes: Change[];
  movers: Mover[];
  fastestGrowing: Mover[];
  categories: LeaderCategory[];
};

const REMOTE_LEADERS_URL =
  "https://raw.githubusercontent.com/sontakey/ShipAtoms/main/data/leaders.json";

export function getStaticLeaders(): LeadersData {
  return bundled as unknown as LeadersData;
}

/** Bundled at build; on Vercel ISR reads raw GitHub main so the daily data commit shows without a code change. */
export async function loadLeaders(): Promise<LeadersData> {
  const local = getStaticLeaders();
  const isVercelRuntime =
    process.env.VERCEL === "1" && process.env.NEXT_PHASE !== "phase-production-build";
  if (!isVercelRuntime) return local;
  try {
    const res = await fetch(REMOTE_LEADERS_URL, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return local;
    const remote = (await res.json()) as LeadersData;
    if (!remote || !Array.isArray(remote.categories) || !remote.day) return local;
    return remote.day >= local.day ? remote : local;
  } catch {
    return local;
  }
}

export function formatDay(day: string | null | undefined) {
  if (!day) return "";
  return new Date(day + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const fmt = (n: number | null | undefined) =>
  n == null ? "n/a" : n.toLocaleString("en-US");

export function signed(n: number | null | undefined) {
  if (n == null) return "building";
  return (n > 0 ? "+" : "") + n.toLocaleString("en-US");
}

export function growthLabel(s: LeaderSignals) {
  if (s.growth7 != null) return signed(s.growth7) + " in " + (s.growth7Days ?? 7) + " days";
  if (s.growthSince != null) return signed(s.growthSince) + " since " + formatDay(s.growthSinceDay).replace(/, \d{4}$/, "");
  if (s.catalogUses != null) return "building";
  return "building";
}
