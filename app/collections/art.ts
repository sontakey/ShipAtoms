const scenes: Record<string, string> = {
  "edge-ai-vision": "featured-robots",
  "local-ai-devices": "featured-projects",
  "ai-smart-glasses": "featured-software",
  "ai-hardware-design": "featured-blog",
};

export function collectionArt(slug: string) {
  return scenes[slug] ?? "collections";
}
