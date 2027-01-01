import type { Resource } from "../resources";
import { guide as electronics } from "./content/electronics-fundamentals";
import { guide as manufacturing } from "./content/prototype-to-manufacturing";
import { guide as prototype } from "./content/prompt-to-hardware-prototype";
import { guide as wearable } from "./content/open-source-wearable-hardware";
import { guide as robotics } from "./content/physical-ai-and-open-robotics";

import { guide as landscape } from "./content/vibe-manufacturing-platforms";

import { guide as hardware } from "./content/vibe-hardware";

import { guide as phoneAgent } from "./content/esp32-iphone-agent";
import { guide as pcbArt } from "./content/pcb-art";

import { guide as lessons } from "./content/vibe-hardware-lessons";

export const guides: Resource[] = [lessons, electronics, manufacturing, prototype, wearable, robotics, landscape, hardware, phoneAgent, pcbArt];
