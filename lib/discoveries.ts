import records from "@/data/discoveries.json";

export const discoveries = records;
export const discoveryPath = "/collections/x-hardware-discoveries";
export const guides = records.filter((r) => r.href.startsWith("/discoveries/"));
export const discoveryPages = guides.map((r) => ({
  href: r.href,
  name: r.name!,
  summary: r.summary!,
  section: "projects",
}));
