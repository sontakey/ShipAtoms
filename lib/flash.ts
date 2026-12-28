import hub from "@/data/flash-hub.json";
export type Entry = (typeof hub.entries)[number];
export type Part = NonNullable<Entry["parts"]>[number];
export type Project = (typeof hub.projects)[keyof typeof hub.projects] & {
  release?: string;
};
export const projects: Record<string, Project> = hub.projects;
export const methods: Record<string, string> = {
  direct: "Flash in browser",
  web: "Official web flasher",
  release: "GitHub releases",
  download: "Board download",
  source: "Build from source",
};
export const vendors: Record<string, string> = {
  waveshare: "Waveshare",
  m5stack: "M5Stack",
  "seeed-studio": "Seeed Studio",
  lilygo: "LILYGO",
  generic: "Generic ESP32",
};
export function releasePart(id: string) {
  for (const entry of hub.entries) {
    if (entry.mode !== "direct") continue;
    const part = entry.parts?.find((p) => p.id === id);
    if (!part) continue;
    const source = new URL(part.url);
    if (source.search || source.hash || source.username || source.password)
      continue;
    const repo =
      entry.project === "tas"
        ? "https://github.com/tasmota/install"
        : projects[entry.project].repo;
    const prefix =
      entry.url.replace("/releases/tag/", "/releases/download/") + "/";
    if (
      source.origin === "https://github.com" &&
      prefix.startsWith(repo + "/releases/download/") &&
      part.url.startsWith(prefix) &&
      /^[\w.-]+\.(bin|zip)$/.test(part.url.slice(prefix.length))
    )
      return part;
    const official: Record<string, string> = {
      micro: "https://micropython.org/resources/firmware/",
      cp: "https://downloads.circuitpython.org/bin/",
      wled: "https://install.wled.me/bin/boot/",
    };
    if (
      official[entry.project] &&
      part.url.startsWith(official[entry.project]) &&
      part.url.endsWith(".bin")
    )
      return part;
  }
}
export function issueDraft(
  repo: string,
  boards: string,
  chip: string,
  link: string,
) {
  if (
    !/^https:\/\/github\.com\/[a-z\d][a-z\d-]{0,38}\/[\w.-]+\/?$/i.test(repo) ||
    /\/\.{1,2}\/?$/.test(repo)
  )
    throw Error(
      "Enter a public GitHub repository URL, including owner and project.",
    );
  if (!boards.trim() || !chip.trim() || boards.length > 160 || chip.length > 60)
    throw Error("Add the board model and chip.");
  let target: URL;
  try {
    target = new URL(link);
  } catch {
    throw Error("Enter the full release or web flasher URL.");
  }
  if (
    target.protocol !== "https:" ||
    target.username ||
    target.password ||
    !target.hostname.includes(".") ||
    target.href.length > 500
  )
    throw Error("Use a public HTTPS link without credentials.");
  return (
    "https://github.com/sontakey/ShipAtoms/issues/new?" +
    new URLSearchParams({
      title: "Firmware submission · " + new URL(repo).pathname.slice(1),
      body: [
        "Repository: " + repo,
        "Boards and revisions: " + boards,
        "Chip: " + chip,
        "Release or web flasher: " + target.href,
      ].join("\n"),
    })
  );
}
