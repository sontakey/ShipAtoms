import type data from "@/data/ai-categories.json";
export type AiSlug = keyof typeof data;
export type AiProject = (typeof data)[AiSlug][number];
export const aiCategories = [
  {
    slug: "edge-ai-vision",
    name: "Edge AI Vision & Smart Cameras",
    summary:
      "Start with Picamera2. Lock exposure, run a detector, then count false alarms as the light changes.",
    related: [
      ["/platforms/raspberry-pi", "Raspberry Pi"],
      ["/platforms/seeed-studio", "Seeed Studio"],
      ["/collections/local-ai-devices", "Local AI"],
    ],
  },
  {
    slug: "local-ai-devices",
    name: "Local AI on Small Devices",
    summary:
      "Start with Ollama. Run one prompt offline, measure memory use, then add speech with whisper.cpp.",
    related: [
      ["/collections/voice-assistants", "Voice assistants"],
      ["/platforms/m5stack", "M5Stack"],
      ["/collections/edge-ai-vision", "Vision"],
    ],
  },
  {
    slug: "ai-smart-glasses",
    name: "AI Smart Glasses & HUDs",
    summary:
      "Start with Even Demo. Send a line to the display, test paging, then add voice input with consent.",
    related: [
      ["/collections/open-wearables", "Open wearables"],
      ["/collections/edge-ai-vision", "Smart cameras"],
      ["/collections/voice-assistants", "Voice assistants"],
    ],
  },
  {
    slug: "ai-hardware-design",
    name: "AI Tools for Hardware Design",
    summary:
      "Start with mesh2cad. Recover a bracket, change one dimension, then measure the export. Use scripts to check AI edits.",
    related: [
      ["/pcb-tools", "PCB tools"],
      ["/physical-ai", "Physical AI"],
      ["/compare/ai-schematic-generators", "Schematic generators"],
    ],
  },
] satisfies {
  slug: AiSlug;
  name: string;
  summary: string;
  related: string[][];
}[];
