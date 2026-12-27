import registry from "@/data/3d-models-registry.json";

const models = new Map(
  registry
    .filter(
      (m) =>
        m.modulePath === "lib/hardwareViewer.ts" &&
        m.sourceType === "official-mesh",
    )
    .map((m) => [
      m.slug,
      {
        ...m,
        credit: m.attribution?.split(/ · | \(/)[0].replace(" M5_Hardware", ""),
      },
    ]),
);

export const hardwareModel = (slug: string) => models.get(slug);

export function showPhotoCaption(slug: string) {
  return slug !== "pollen-robotics-microduck" && !hardwareModel(slug);
}
