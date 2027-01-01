const scenes: Record<string, string> = {
  "ai-underwater-robots": "featured-projects",
  "ai-precision-agriculture": "featured-projects",
  "ai-audio-dsp": "featured-projects",
  "ai-3d-printing": "featured-projects",
  "open-biosignal-ai": "featured-projects",
  "ai-eink-gadgets": "featured-projects",
  "ai-lab-instruments": "featured-projects",
  "ai-drones-rovers": "featured-robots",
  "ai-smart-home": "featured-projects",
  "tinyml-sensors": "featured-projects",
  "edge-ai-vision": "featured-robots",
  "local-ai-devices": "featured-projects",
  "ai-smart-glasses": "featured-software",
  "ai-hardware-design": "featured-blog",
};

export function collectionArt(slug: string) {
  return scenes[slug] ?? "collections";
}
