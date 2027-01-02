// Only artwork made for ShipAtoms belongs here. The guide's artist credits
// and external examples are intentionally separate from this inventory.
export const marketPath = "/pcb-art/marketplace";
export const originator = "ShipAtoms Originals";
export const categories = [
  "All",
  "Landmarks",
  "Wall art",
  "Business cards",
  "Badges",
  "Coasters",
  "Lamps",
] as const;
export type Original = {
  slug: string;
  name: string;
  edition?: string;
  summary: string;
  categories: Exclude<(typeof categories)[number], "All">[];
  starter: number;
  tone: "sage" | "peach" | "sky" | "linen";
  // Supplied, DRC-checked KiCad originals. Editable studio plates use
  // the same artwork on a 0.2 mm grid and generate their own archives.
  archive?: { sha256: string; mask: "Blue" | "Black" };
};
export const originals: Original[] = [
  {
    slug: "texas-capitol-first-frost",
    name: "Texas Capitol",
    edition: "First Frost",
    summary:
      "A winter moon rises behind the dome. Gold columns meet a broken reflection.",
    categories: ["Landmarks", "Wall art"],
    starter: 5,
    tone: "sky",
    archive: {
      sha256:
        "98e90b192b9500a63077e035949b6368d733467f9d54c9bf6d2f4b4b224fb3f4",
      mask: "Blue",
    },
  },
  {
    slug: "mount-fuji-torii-reflection",
    name: "Mount Fuji",
    edition: "Torii Reflection",
    summary:
      "White ink caps the mountain. Fine gold lines reflect the gate in the water.",
    categories: ["Landmarks", "Wall art", "Coasters"],
    starter: 6,
    tone: "peach",
    archive: {
      sha256:
        "23ebd2e8bfd813dd362d09079058c56c92603608ca632d7da4cca52f85ae16cc",
      mask: "Black",
    },
  },
  {
    slug: "lake-travis-night-skyline",
    name: "Lake Travis",
    edition: "Night Skyline",
    summary:
      "A crescent moon hangs over the shore. Broken gold traces scatter the city lights across the lake.",
    categories: ["Landmarks", "Wall art", "Coasters"],
    starter: 7,
    tone: "sage",
    archive: {
      sha256:
        "6f9af63f76150ffe928661726f2cf8bb4370d85b063d3e7c8c871414f092ce96",
      mask: "Black",
    },
  },
  {
    slug: "afterglow",
    name: "Afterglow",
    starter: 0,
    tone: "linen",
    categories: ["Business cards"],
    summary:
      "A gold sunset on a black card. Add your name in white ink or a QR code for your work.",
  },
  {
    slug: "luna",
    name: "Luna",
    starter: 1,
    tone: "peach",
    categories: ["Badges"],
    summary:
      "A moth spreads its wings across a purple badge with a lanyard slot and six plated holes.",
  },
  {
    slug: "helios",
    name: "Helios",
    starter: 2,
    tone: "sage",
    categories: ["Coasters"],
    summary:
      "Concentric rings of gold surround a small star. Copper beneath the green mask adds a second shade to the rays.",
  },
  {
    slug: "undercurrent",
    name: "Undercurrent",
    starter: 3,
    tone: "sky",
    categories: ["Wall art"],
    summary:
      "Silver solder picks out two fish in blue water. Four corner holes let you hang the board.",
  },
  {
    slug: "nocturne",
    name: "Nocturne",
    starter: 4,
    tone: "linen",
    categories: ["Lamps"],
    summary:
      "Light shines through bare fiberglass in the moon and stars. Add your own stand and light source behind the panel.",
  },
];
export const originalPath = (item: Original) => marketPath + "/" + item.slug;
export const remixPath = (item: Original) =>
  "/tools/pcb-art-studio?starter=" + item.slug;
export const originalTitle = (item: Original) =>
  [item.name, item.edition].filter(Boolean).join(" · ");
export const originalZip = (item: Original) =>
  marketPath + "/gerbers/" + item.slug + "-gerbers.zip";
export function originalImage(
  item: Original,
  view: "front" | "card" | "angled" = "front",
) {
  return marketPath + "/" + item.slug + "-" + view + ".webp";
}
export const originalMovie = (item: Original) =>
  marketPath + "/" + item.slug + "-light-sweep.mp4";
export const findOriginal = (slug: string) =>
  originals.find((item) => item.slug === slug);
export const marketplacePages = [
  {
    href: marketPath,
    name: "PCB Art Marketplace",
    summary:
      "Explore eight ShipAtoms Originals. Turn each board in 3D, remix the artwork or download the files to get it made.",
    section: "static",
  },
  ...originals.map((item) => ({
    href: originalPath(item),
    name: originalTitle(item) + " PCB art",
    summary:
      item.summary +
      (item.archive
        ? " Remix the board or download the KiCad Gerbers."
        : " Remix the board and export its Gerbers."),
    section: "static",
  })),
];
