import { packProjects, packData } from "@/lib/buildPacks";
import { projectCard, projects } from "@/lib/catalog";
export function packRows() {
  const catalog = new Map(projects.map((p) => [p.slug, p]));
  const rows = packProjects
    .map((p) => {
      const { g, devices, path, hardware } = packData(p.slug)!;
      const project = catalog.get(p.slug);
      const img = project && projectCard(project).img;
      return {
        image: img?.startsWith("/products/") ? img : undefined,
        repo: p.repo,
        path,
        checked: !!g,
        description: g?.board || hardware[0] || p.summary,
        devices: devices.map((d) => d.label),
      };
    })
    .sort((a, b) => Number(b.checked) - Number(a.checked));
  return rows;
}
