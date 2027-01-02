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
export function budget(metadata: unknown) {
  if (new TextEncoder().encode(JSON.stringify(metadata)).length > 6500)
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
  switch (kind) {
    case "design": {
      let title = uploadedName;
      if (title === undefined) {
        const d = parseDesign(value);
        if (encodeDesign(d) !== value) throw Error("Invalid design.");
        title = d.title;
      }
      m.designs = [
        {
          code: value,
          name: (title.trim() || "PCB design").slice(0, 40),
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
