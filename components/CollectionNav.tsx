import type { ReactNode } from "react";
import { hubs } from "@/lib/filters";
import { SectionNav } from "./PageKit";

const shortNames: Record<string, string> = {
  "ai-underwater-robots": "Underwater robots",
  "ai-precision-agriculture": "Crop monitoring",
  "ai-audio-dsp": "Audio & DSP",
  "ai-3d-printing": "3D printing",
  "open-biosignal-ai": "Biosignals",
  "ai-eink-gadgets": "E-ink gadgets",
  "ai-lab-instruments": "Lab instruments",
  "ai-drones-rovers": "Drones & rovers",
  "ai-smart-home": "Smart home",
  "ai-hardware": "AI hardware",
  stackchan: "StackChan",
  microduck: "Microduck",
  "open-wearables": "Wearables",
  "voice-assistants": "Voice AI",
  cardputer: "Cardputer",
  "esp32-s3": "ESP32-S3",
  "x-hardware-discoveries": "X discoveries",
};
export function CollectionNav({
  current,
  children,
  label,
}: {
  current?: string;
  children: ReactNode;
  label: string;
}) {
  const order = Object.keys(shortNames);
  function rank(slug: string) {
    if (current === "ai-underwater-robots" && ["edge-ai-vision", "ai-drones-rovers"].includes(slug)) return -1;
    if (current === "ai-precision-agriculture" && ["edge-ai-vision", "tinyml-sensors"].includes(slug)) return -1;
    if (slug === "ai-hardware" && ["ai-smart-glasses", "open-wearables", "stackchan", "microduck"].includes(current || "")) return -1;
    if (current === "ai-audio-dsp" && ["tinyml-sensors", "voice-assistants", "esp32-s3"].includes(slug)) return -1;
    if (current === "ai-3d-printing" && ["ai-hardware-design", "edge-ai-vision", "local-ai-devices", "ai-lab-instruments"].includes(slug)) return -1;
    if (current === "open-biosignal-ai" && slug === "open-wearables") return -2;
    if (current === "open-biosignal-ai" && slug === "tinyml-sensors") return -1;
    if (slug === current) return Infinity;
    const index = order.indexOf(slug);
    return index < 0 ? order.length : index;
  }
  return (
    <SectionNav label={label}>
      <a href="/collections" aria-label="All collections">
        All
      </a>
      {[...hubs]
        .sort((a, b) => rank(a.slug) - rank(b.slug))
        .map((h) => (
          <a
            key={h.slug}
            title={h.name}
            href={"/collections/" + h.slug}
            aria-current={current === h.slug ? "page" : undefined}
          >
            {shortNames[h.slug] || h.name}
          </a>
        ))}
      {children}
    </SectionNav>
  );
}
