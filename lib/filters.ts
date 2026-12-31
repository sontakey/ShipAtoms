import { aiCategories } from "./ai-categories";
export const types = {
  project: "Projects",
  hardware: "Hardware",
  software: "Software / firmware",
  research: "Research / articles",
};
export const facets = {
  type: "Type",
  brand: "Manufacturer / platform",
  device: "Device",
  chip: "Chip / MCU",
  topic: "Category / topic",
  license: "License",
};
export type Key = keyof typeof facets;
export const keys = Object.keys(facets) as Key[];
export type State = Partial<Record<Key | "q" | "sort", string>>;
export type Item = {
  href: string;
  name: string;
  summary: string;
  date: string;
  score: number;
  terms: string;
  image: string;
} & Record<Key, string[]>;
export const norm = (s: string) =>
  s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
export const token = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function readState(search: string) {
  const params = new URLSearchParams(search);
  return Object.fromEntries(
    [...keys, "q", "sort"]
      .filter((k) => params.get(k))
      .map((k) => [k, params.get(k)!]),
  ) as State;
}
export function query(s: State) {
  return new URLSearchParams(Object.entries(s).filter(([, v]) => v)).toString();
}
export function match(x: Item, s: State, skip?: Key) {
  return (
    x.terms.includes(norm(s.q || "")) &&
    keys.every((k) => k === skip || !s[k] || x[k].includes(s[k]!))
  );
}
export const hubs = [
  ...aiCategories.map(({ slug, name, summary }) => ({ slug, name, summary, guide: summary, filter: { topic: slug, device: undefined } })),
  {
    slug: "ai-hardware",
    name: "AI hardware directory",
    filter: { topic: "ai-hardware" },
    summary: "Explore desktop robots, AI glasses and AI wearables. Compare sensors, find firmware and try one small experiment before connecting a model.",
    guide: "Trace one input from a sensor to a screen, speaker or motor.",
  },
  {
    slug: "x-hardware-discoveries",
    name: "Hardware discoveries from X",
    filter: { topic: "x-hardware-discoveries" },
    summary: "Explore builds shared on X, from wearable sensors to robot arms. Filter by topic or chip, then open a project for a first experiment and source files.",
    guide: "Compare the design with its original repository before choosing parts.",
  },
  {
    slug: "voice-assistants",
    name: "AI Voice Assistants",
    filter: { topic: "ai-voice-assistants" },
    summary: "Follow a spoken question from microphone to speaker. Compare ESP32 companions, local voice servers and speech tools by where they process your audio.",
    guide: "Choose a device and decide which parts of a conversation can leave your network.",
  },
  {
    slug: "open-wearables",
    name: "Open-Source Wearables",
    filter: { topic: "open-source-wearables" },
    summary: "Compare watches, rings, bands and body sensors. Find out which files you can reuse and what has actually been built.",
    guide: "Choose a reference design and follow eight checks from a first conversation to a physical prototype.",
  },
  {
    slug: "microduck",
    name: "Microduck & open-source bipeds",
    filter: { topic: "microduck" },
    summary: "Explore walking robots, desktop companions and community builds.",
    guide:
      "Start in simulation, compare the open hardware designs and check servo mappings before transferring a policy.",
  },
  {
    slug: "stackchan",
    name: "StackChan",
    filter: { device: "m5stack-stackchan" },
    summary:
      "StackChan is a small, open-source desk robot with a moving head and an animated face. Compare firmware and voice projects for the M5Stack K151 and custom builds.",
    guide:
      "For a first test, use StackChan-BSP to check touch and movement. Choose m5stack/StackChan for the factory app and controller, or stack-chan/stack-chan to try a MOD in the simulator. Dotty moves speech processing to your own host. Older M5GoBottom builds need a separate wiring check.",
  },
  {
    slug: "cardputer",
    name: "M5Stack Cardputer",
    filter: { device: "m5stack-cardputer" },
    summary:
      "Explore the original keyboard handheld, its display libraries, radio tools and community applications.",
    guide:
      "Start with the keyboard and display examples before adding wireless tasks. Check the exact revision on the case before flashing an image. The ADV uses a different keyboard interface.",
  },
  {
    slug: "esp32-s3",
    name: "ESP32-S3",
    filter: { chip: "esp32-s3" },
    summary:
      "Compare ESP32-S3 boards, camera projects, audio firmware and development frameworks.",
    guide:
      "Pick a board by its exposed pins and memory first. Camera buffers compete with display frames for RAM. Confirm the flash and PSRAM settings against your module before loading a prebuilt image.",
  },
] satisfies {
  slug: string;
  name: string;
  filter: State;
  summary: string;
  guide: string;
}[];
