import guides from "@/data/project-setup.json";
export function setupFor(slug: string) {
  return Object.hasOwn(guides, slug)
    ? guides[slug as keyof typeof guides]
    : undefined;
}
