import { PillarBacklink } from "@/components/PillarBacklink";
import { LeadersLink } from "@/components/LeadersLink";
import { SectionNav } from "@/components/PageKit";
import { hubs } from "@/lib/filters";
import { index } from "@/lib";
import snapshot from "@/data/category-trends.json";

import { CategoryTrendingStrip } from "@/components/CategoryTrendingStrip";
import { DailyTeaser } from "@/components/DailyTeaser";
import Feed from "./Feed";
import { Hub } from "@/components/Hub";
import Trends from "./Trends";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/trends");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/trends" /><LeadersLink from="/trends" />
    </>
  );
}

function Page() {
  const paths: Record<string, string> = {
    "pcb-tools": "/pcb-tools",
    cad: "/directory/body",
    fab: "/directory/fab",
    "physical-ai": "/physical-ai",
    "esp32-projects": "/esp32-projects",
  };
  for (const h of hubs) paths[h.slug] = "/collections/" + h.slug;
  const names: Record<string, string> = {
    ...Object.fromEntries(hubs.map((h) => [h.slug, h.name])),
    "pcb-tools": "PCB tools",
    "ai-hardware-design": "AI hardware design",
    "edge-ai-vision": "Edge AI vision",
    "ai-lab-instruments": "AI lab instruments",
    "ai-underwater-robots": "Underwater robots",
    "ai-precision-agriculture": "Crop monitoring",
    "ai-audio-dsp": "Audio & DSP",
    "ai-3d-printing": "3D printing",
    "open-biosignal-ai": "Biosignals",
    "ai-eink-gadgets": "E-ink gadgets",
    "ai-drones-rovers": "Drones & rovers",
    "ai-smart-home": "Smart home",
    "local-ai-devices": "Local AI",
    "ai-smart-glasses": "Smart glasses",
    "open-wearables": "Open wearables",
    "voice-assistants": "Voice assistants",
    cad: "CAD & enclosures",
    fab: "Fabrication",
  };

  return (
    <Hub path="/trends">
      <CategoryTrendingStrip group="all" expanded>
        <SectionNav label="Browse picks by category">
          <a href="/top">Weekly Top 10</a>
          {Array.from(
            new Set([
              "pcb-tools",
              "cad",
              "ai-underwater-robots",
              "ai-precision-agriculture",
              "ai-audio-dsp",
              "ai-3d-printing",
              "open-biosignal-ai",
              "open-wearables",
              "voice-assistants",
              "edge-ai-vision",
              "local-ai-devices",
              "ai-smart-glasses",
              "ai-hardware-design",
              ...Object.keys(snapshot.categories),
            ]),
          )
            .filter(
              (key) => key === "ai-underwater-robots" || key === "ai-precision-agriculture" || key === "ai-audio-dsp" || key === "ai-3d-printing" || key === "open-biosignal-ai" || (key !== "all" && Object.hasOwn(snapshot.categories, key)),
            )
            .map((key) => {
              const path = paths[key] ?? "/esp32-projects/" + key;
              const name = names[key] ?? index.get(path)?.name;
              return name ? (
                <a key={key} href={Object.hasOwn(snapshot.categories, key) ? path + "#right-now" : path}>
                  {name}
                </a>
              ) : null;
            })}
        </SectionNav>
      </CategoryTrendingStrip>
      <DailyTeaser />
      <Trends />
      <Feed />
    </Hub>
  );
}
