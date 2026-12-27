import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
export type ProjectProfile = {
  tagline: string;
  overview: string[];
  features: { title: string; detail: string }[];
  howItWorks: string[];
  hardwareAndRequirements: {
    supportedHardware: string[];
    prerequisites: string[];
    notes: string;
  };
  setupAndUsage: string[];
  useCases: string[];
  alternatives: string;
  limitations: string[];
  faqs: { q: string; a: string }[];
  links: Partial<Record<"docs" | "demo" | "video" | "manufacturer", string>>;
};
export const profiles: Record<string, ProjectProfile> = Object.create(null);
for (let i = 1; i <= 8; i++) {
  const file = join(process.cwd(), "data", "profiles", "batch-0" + i + ".json");
  if (!existsSync(file)) continue;
  const text = readFileSync(file, "utf8").trim();
  if (!text) continue;
  const batch = JSON.parse(text);
  for (const [slug, item] of Object.entries(batch || {})) {
    if (!item || !Object.keys(item).length) continue;
    if (profiles[slug]) throw new Error("Duplicate project profile: " + slug);
    profiles[slug] = item as ProjectProfile;
  }
}
