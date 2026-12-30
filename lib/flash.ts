import hub from "@/data/flash-hub.json";
export type Entry = (typeof hub.entries)[number];
export type Part = NonNullable<Entry["parts"]>[number];
export type AppMedia = {
  image: string;
  thumb?: string;
  alt: string;
  source: string;
  credit: string;
  page?: string;
  youtube?: string;
  video?: string;
  motion?: string;
  posterSource?: string;
};
export type Project = {
  slug: string;
  name: string;
  summary: string;
  about: string;
  category: string;
  creator: string;
  license: string;
  repo: string;
  collection?: string;
  upstream?: string;
  commit?: string;
  version?: string;
  requirements?: string[];
  setup?: string[];
  controls?: string;
  features?: string[];
  requiredKeys?: string[];
  settings?: string[][];
  release?: string;
  cover?: string;
  coverImages?: string[];
  media?: AppMedia[];
};
export const projects: Record<string, Project> = hub.projects;
export const methods: Record<string, string> = {
  direct: "Flash in browser",
  web: "Official web flasher",
  release: "GitHub releases",
  download: "Board download",
  source: "Build from source",
  guide: "Installation instructions",
};
export const vendors: Record<string, string> = {
  waveshare: "Waveshare",
  m5stack: "M5Stack",
  "seeed-studio": "Seeed Studio",
  lilygo: "LILYGO",
  generic: "Generic ESP32",
};
export const pixelDirectory = "/flash/firmware/app-pixels/";
const pixelBuilds = new Set([
  "app-pixels-1x1-flappy",
  "app-pixels-1x1",
  "app-pixels-ai-assistant-claude",
  "app-pixels-ai-chat",
  "app-pixels-bubble-level",
  "app-pixels-clock",
  "app-pixels-color-picker",
  "app-pixels-countdown",
  "app-pixels-dice",
  "app-pixels-division-flappy",
  "app-pixels-filehub",
  "app-pixels-guitar-tuner",
  "app-pixels-http-trigger",
  "app-pixels-klicker",
  "app-pixels-magic-8ball",
  "app-pixels-orbital-arcade",
  "app-pixels-pomodoro",
  "app-pixels-recorder",
  "app-pixels-stopwatch",
  "app-pixels-sun-moon",
  "app-pixels-trivia",
  "app-pixels-usb-stick",
  "app-pixels-weather",
  "app-pixels-worldclock",
]);

export function releasePart(id: string) {
  for (const entry of hub.entries) {
    if (entry.mode !== "direct") continue;
    const part = entry.parts?.find((p) => p.id === id);
    if (!part) continue;
    if (pixelBuilds.has(entry.project)) {
      const p = projects[entry.project];
      if (
        id === entry.project &&
        p.slug === id &&
        p.collection === "app-pixels" &&
        entry.board === "waveshare-amoled18" &&
        entry.flashMB === 16 &&
        entry.parts?.length === 1 &&
        part.role === "merged" &&
        part.offset === 0 &&
        /^v\d+\.\d+\.\d+$/.test(p.version ?? "") &&
        part.url === pixelDirectory + id + "-" + p.version + ".bin"
      )
        return part;
      continue;
    }
    if (!part.url.startsWith("https://")) continue;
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

// Only firmware with a browser install path gets the Flash in browser button.
export const browserFlashable = new Set(
  hub.entries
    .filter((e) => e.mode === "direct" || e.mode === "web")
    .map((e) => e.project),
);
export const browserProjects = Object.entries(projects)
  .filter(([id]) => browserFlashable.has(id))
  .map(([, p]) => p);

export function appPath(
  project: Project,
  entry?: Pick<Entry, "board" | "variant">,
) {
  const path = "/flash/apps/" + project.slug;
  if (!entry) return path;
  const params = new URLSearchParams({ board: entry.board });
  if (entry.variant) params.set("variant", entry.variant);
  return path + "?" + params;
}

// Match individual targets first so vendor, chip and installation method
// all describe the same hardware. Each group contributes once to a facet.
export function groupApps<T extends { entry: Entry }>(rows: T[]) {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const key = row.entry.project;
    const group = groups.get(key);
    if (!group) groups.set(key, [row]);
    else if (row.entry.mode === "direct" && group[0].entry.mode !== "direct")
      group.unshift(row);
    else group.push(row);
  }
  return [...groups.values()];
}

// Each shelf also supplies the three related projects on an app page.
export const pixelShelves = [
  ["Clocks and weather", "clock", "worldclock", "sun-moon", "weather"],
  [
    "Voice and audio",
    "ai-assistant-claude",
    "ai-chat",
    "recorder",
    "guitar-tuner",
  ],
  ["Games and play", "orbital-arcade", "dice", "magic-8ball", "color-picker"],
  ["Learning", "1x1", "1x1-flappy", "division-flappy", "trivia"],
  ["Timers and counters", "countdown", "stopwatch", "pomodoro", "klicker"],
  [
    "Tools and connectivity",
    "bubble-level",
    "filehub",
    "usb-stick",
    "http-trigger",
  ],
].map(([title, ...slugs]) => ({
  title,
  ids: slugs.map((slug) => "app-pixels-" + slug),
}));
