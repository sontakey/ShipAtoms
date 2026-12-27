import products from "@/data/products.json";
import repositories from "@/data/software.json";
export { products };
export type Product = (typeof products)[number];
export type Repo = Omit<(typeof repositories)[number], "compatibleHardware"> & {
  compatibleHardware: string[];
};
export const sdkByProject: Record<string, string> = {
  "openai--openai-live-esp32": "espressif--esp-idf",
  "slvdev--esp32-ai": "espressif--arduino-esp32",
};
export const software: Repo[] = repositories;
export const repoPath = (s: Repo) =>
  s.projectSlug ? "/projects/" + s.projectSlug : "/software/" + s.slug;
export const productPath = (p: Product) => "/products/" + p.slug;
export const hardwarePages = products.map((p) => ({
  name: p.brand + " / " + p.name,
  summary: p.summary,
  section: "products",
  href: productPath(p),
}));
export const softwarePages = software
  .filter((s) => !s.projectSlug)
  .map((s) => ({
    name: s.repo,
    summary: s.repo + " · " + s.description,
    section: "software",
    href: repoPath(s),
  }));
export const specs = {
  chip: "Chip",
  cpu: "CPU",
  ram: "RAM",
  flash: "Flash",
  psram: "PSRAM",
  wireless: "Wireless",
  usb: "USB",
  gpioAndInterfaces: "GPIO and interfaces",
  display: "Display",
  camera: "Camera",
  audio: "Audio",
  sensors: "Sensors",
  powerAndBattery: "Power and battery",
  dimensions: "Dimensions",
  frameworks: "Frameworks",
  variants: "Variants",
  buildTarget: "Build target",
};
export function values(p: Product) {
  return Object.keys(specs).map((k) => {
    const v = p[k as keyof typeof specs];
    return Array.isArray(v) ? v.join(", ") : String(v);
  });
}
export function boardCard(p: Product) {
  return {
    name: p.name,
    href: productPath(p),
    collection: p.collection,
    tag: p.chip === "Unverified" ? p.brand : p.brand + " / " + p.chip,
    text: p.category,
    slug: p.slug,
    alt: p.image.alt,
    width: p.image.width,
    height: p.image.height,
  };
}
export function repoCard(s: Repo) {
  return {
    name: s.repo,
    href: repoPath(s),
    tag: s.category + " / " + s.language,
    text: s.description,
    meta:
      s.stars.toLocaleString("en-US") +
      " stars · " +
      s.license +
      (s.archived ? " · Archived" : ""),
  };
}
