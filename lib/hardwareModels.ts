import registry from "@/data/3d-models-registry.json";
export const hardwareModel = (slug: string) =>
  registry.find(
    (m) => m.slug === slug && m.modulePath === "lib/hardwareViewer.ts",
  );
