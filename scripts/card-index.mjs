import { readFileSync, writeFileSync } from "node:fs";

// Do not ship source URLs, credit records or ingestion metadata to browsers.
const media = JSON.parse(readFileSync("data/card-media.json", "utf8"));
const index = {
  projects: Object.keys(media.projects),
  logos: Object.keys(media.logos),
  previews: [...new Set([...media.repositoryPreviews, ...media.githubCards])],
  devices: media.devices,
  links: media.links,
};
writeFileSync("data/card-index.json", JSON.stringify(index, null, 2) + "\n");
