import projects from "@/data/ai-categories.json";

export const tinymlLinks = new Set(
  projects["tinyml-sensors"].flatMap((project) => project.links),
);
