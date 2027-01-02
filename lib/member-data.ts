import { parseDesign, encodeDesign } from "./pcb-art-studio/share";
export type Member = {
  designs: { code: string; name: string; savedAt: number }[];
  projects: { slug: string; savedAt: number }[];
  follows: string[];
  preferences: {
    newsletterOptIn: boolean;
    pcbArtDrops: boolean;
    deviceAlerts: boolean;
    updatedAt: number;
  };
};
export function emptyMember(): Member {
  return {
    designs: [],
    projects: [],
    follows: [],
    preferences: {
      newsletterOptIn: false,
      pcbArtDrops: false,
      deviceAlerts: true,
      updatedAt: 0,
    },
  };
}
export function verifiedEmail(
  address?: {
    emailAddress: string;
    verification: { status: string } | null;
  } | null,
) {
  return address?.verification?.status === "verified"
    ? address.emailAddress.trim().toLowerCase()
    : "";
}
const utf8 = new TextEncoder();
export const memberLimits = {
  bytes: 7000,
  code: 4096,
  name: 80,
  slug: 96,
  platform: 48,
} as const;
// Count escapes, field names, timestamps and punctuation as Clerk receives them.
export function budget(metadata: unknown, limit: number = memberLimits.bytes) {
  if (utf8.encode(JSON.stringify(metadata)).length > limit)
    throw Error("Storage full. Remove a save or shorten the design.");
}
export function changeMember(
  member: Member,
  action: unknown,
  catalog: Set<string>,
  devices: Set<string>,
  uploadedName?: string,
) {
  const m = structuredClone(member);
  if (!action || typeof action !== "object") throw Error("Invalid action.");
  const { kind, value } = action as Record<string, unknown>;
  const now = Date.now();
  if (typeof value !== "string" || !value) throw Error("Missing value.");
  const cap =
    kind === "design"
      ? memberLimits.code
      : kind === "project"
        ? memberLimits.slug
        : kind === "follow"
          ? memberLimits.platform
          : undefined;
  if (cap && utf8.encode(value).length > cap)
    throw Error("Limit reached. Shorten this item.");
  switch (kind) {
    case "design": {
      let title = uploadedName;
      if (title === undefined) {
        const d = parseDesign(value);
        if (encodeDesign(d) !== value) throw Error("Invalid design.");
        title = d.title;
      }
      let name = "";
      for (const char of title.trim() || "PCB design") {
        if (
          name.length >= 40 ||
          utf8.encode(name + char).length > memberLimits.name
        )
          break;
        name += char;
      }
      m.designs = [
        {
          code: value,
          name,
          savedAt: now,
        },
        ...m.designs.filter((x) => x.code !== value),
      ];
      break;
    }
    case "delete":
      m.designs = m.designs.filter((x) => x.code !== value);
      break;
    case "project":
      if (!catalog.has(value)) throw Error("Unknown project.");
      m.projects = [
        { slug: value, savedAt: now },
        ...m.projects.filter((x) => x.slug !== value),
      ];
      break;
    case "remove":
      m.projects = m.projects.filter((x) => x.slug !== value);
      break;
    case "follow":
      if (!devices.has(value)) throw Error("Unknown device.");
      m.follows = m.follows.includes(value)
        ? m.follows.filter((x) => x !== value)
        : [...m.follows, value];
      break;
    case "preference":
      if (value !== "pcbArtDrops" && value !== "deviceAlerts")
        throw Error("Unknown preference.");
      m.preferences[value] = !m.preferences[value];
      m.preferences.updatedAt = now;
      break;
    case "newsletter":
      if (value !== "requested") throw Error("Invalid consent.");
      m.preferences.newsletterOptIn = true;
      m.preferences.updatedAt = now;
      break;
    default:
      throw Error("Unknown action.");
  }
  if (m.designs.length > 25 || m.projects.length > 50 || m.follows.length > 20)
    throw Error("Limit reached. Remove an item first.");
  budget({ shipatoms: m });
  return m;
}
