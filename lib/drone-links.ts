import projects from "@/data/ai-categories.json";

export const droneLinks = new Set(
  projects["ai-drones-rovers"].flatMap((project) => project.links),
);
