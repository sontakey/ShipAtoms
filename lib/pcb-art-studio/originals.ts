import { artTemplates } from "./templates";
// Only artwork made for ShipAtoms belongs here. The guide's artist credits
// and external examples are intentionally separate from this inventory.
export const marketPath = "/pcb-art/marketplace";
export const badgePath = "/pcb-art/event-badges";
export const originator = "ShipAtoms Originals";
const categoryOrder = [
  "All",
  "Landmarks",
  "Trading cards",
  "Ornaments",
  "Wall art",
  "Business cards",
  "Badges",
  "Coasters",
  "Lamps",
] as const;
// The zodiac goat and the redrawn Fire Goat Card read alike. Keep the zodiac
// card's printed name in the template and show a distinct name on pages.
const displayNames: Record<string, string> = {
  "sa-z08-goat": "Zodiac Fire Goat Card",
};
export type Original = {
  slug: string;
  name: string;
  edition?: string;
  summary: string;
  categories: Exclude<(typeof categoryOrder)[number], "All">[];
  starter: number;
  tone: "sage" | "peach" | "sky" | "linen";
  // Supplied, DRC-checked KiCad originals. Editable studio plates use
  // the same artwork on a 0.2 mm grid and generate their own archives.
  archive?: { sha256: string; mask: string; copperEdge?: number };
  sweep?: boolean;
  photoAngle?: boolean;
  zodiac?: string;
  code?: string;
  // Approved originals supplied as a front render and a KiCad Gerber ZIP.
  // They have no studio plate, so there is no 3D view or remix.
  render?: {
    w: number;
    h: number;
    mask: string;
    shape: string;
    slots: string[];
    front: [number, number];
    card: [number, number];
  };
};
export const originals: Original[] = [
  {
    slug: "texas-capitol-first-frost",
    name: "Texas Capitol",
    edition: "First Frost",
    summary:
      "A winter moon rises behind the dome. Gold columns meet a broken reflection.",
    categories: ["Landmarks", "Wall art"],
    starter:
      5 + artTemplates.findIndex((t) => t.id === "texas-capitol-first-frost"),
    tone: "sky",
    sweep: true,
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
    starter:
      5 + artTemplates.findIndex((t) => t.id === "mount-fuji-torii-reflection"),
    tone: "peach",
    sweep: true,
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
    starter:
      5 + artTemplates.findIndex((t) => t.id === "lake-travis-night-skyline"),
    tone: "sage",
    sweep: true,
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
  ...artTemplates.flatMap((t, i): Original[] =>
    t.sha256
      ? [
          {
            slug: t.id,
            name: displayNames[t.id] ?? t.name,
            summary: t.summary!,
            starter: 5 + i,
            tone: t.tone ?? "linen",
            categories:
              t.outline === "die-cut"
                ? ["Ornaments", "Wall art"]
                : ["Trading cards"],
            archive: {
              sha256: t.sha256,
              mask: t.mask,
              copperEdge: t.copper_edge_mm,
            },
            photoAngle: t.photo_angle,
            ...(t.zodiac ? { zodiac: t.zodiac, code: t.code } : {}),
          },
        ]
      : [],
  ),
];
// Added 2027-01-02 from the approved Fire Goat and shaped-board folders.
// Each passed KiCad DRC and scripts/pcb-art-gerber-audit.mjs.
const render = (
  w: number,
  h: number,
  mask: string,
  shape: string,
  slots: string[],
  front: [number, number],
  card: [number, number],
): Original["render"] => ({ w, h, mask, shape, slots, front, card });
export const releases: Original[] = [
  {
    slug: "fire-goat-card",
    name: "Fire Goat Card",
    edition: "2027",
    summary:
      "The Fire Goat redrawn for Lunar New Year 2027. Gold lines on red mask under a title banner.",
    categories: ["Trading cards"],
    starter: -1,
    tone: "peach",
    render: render(63, 88, "Red", "Rounded card", ["Title", "Edition", "Flavor line"], [859, 1200], [458, 640]),
  },
  {
    slug: "fire-goat-ornament",
    name: "Fire Goat Ornament",
    edition: "2027",
    summary:
      "A 110 × 155 mm plaque with a hanging tab. The goat leaps past lanterns and a gold moon on red mask.",
    categories: ["Ornaments", "Wall art"],
    starter: -1,
    tone: "peach",
    render: render(110, 155.15, "Red", "Plaque with hanging tab", ["Banner"], [851, 1200], [454, 640]),
  },
  {
    slug: "crescent-moon-pagoda",
    name: "Crescent Moon",
    edition: "Pagoda",
    summary:
      "A die-cut crescent with horns up. A pagoda, pine and blossoms fill the curve in gold on blue.",
    categories: ["Ornaments"],
    starter: -1,
    tone: "sky",
    render: render(88, 69.21, "Blue", "Die-cut crescent", ["Name plate"], [1164, 916], [640, 504]),
  },
  {
    slug: "ginkgo-leaf-veins",
    name: "Ginkgo Leaf",
    edition: "Veins",
    summary:
      "A ginkgo leaf cut to shape, with routed slots between the veins. Gold on white mask.",
    categories: ["Ornaments", "Wall art"],
    starter: -1,
    tone: "linen",
    render: render(74.42, 86.58, "White", "Die-cut leaf with vein slots", ["Name plate"], [1026, 1194], [550, 640]),
  },
  {
    slug: "hill-country-ridges",
    name: "Hill Country",
    edition: "Ridges",
    summary:
      "A Texas Hill Country skyline cut along the ridges. A windmill and a rising moon in gold on black.",
    categories: ["Wall art"],
    starter: -1,
    tone: "sage",
    render: render(96, 56.06, "Black", "Die-cut skyline", ["Name plate"], [1200, 688], [640, 367]),
  },
  {
    slug: "koi-lotus-pendant",
    name: "Koi Pendant",
    edition: "Lotus",
    summary:
      "Two koi circle a lotus on green mask. A bail hole takes a clasp or a cord.",
    categories: ["Ornaments"],
    starter: -1,
    tone: "sage",
    render: render(53, 72.2, "Green", "Pendant with bail hole", ["Name plate"], [881, 1200], [470, 640]),
  },
  {
    slug: "texas-bluebonnet-badge",
    name: "Texas Bluebonnet",
    edition: "Badge",
    summary:
      "The Texas outline with a star window cut through and a hang hole. Bluebonnets and a windmill in gold on black.",
    categories: ["Badges", "Wall art"],
    starter: -1,
    tone: "sky",
    render: render(87.52, 91.12, "Black", "Texas outline with star window", ["Name plate"], [1060, 1099], [617, 640]),
  },
];
// Everything the marketplace lists: studio-backed originals, then releases.
export const listed: Original[] = [...originals, ...releases];
export const findListed = (slug: string) =>
  listed.find((item) => item.slug === slug);
export const categories = categoryOrder.filter(
  (c) => c === "All" || listed.some((item) => item.categories.includes(c)),
);
export const features = artTemplates
  .filter((t) => t.feature != null)
  .sort((a, b) => a.feature! - b.feature!)
  .map((t) => originals.find((o) => o.slug === t.id)!);
// Release order starts with Lunar New Year 2027. Keep the artwork's printed
// series codes independent of release order and never invent a missing SKU.
export const zodiacSet = [
  "Goat",
  "Monkey",
  "Rooster",
  "Dog",
  "Pig",
  "Rat",
  "Ox",
  "Tiger",
  "Rabbit",
  "Dragon",
  "Snake",
  "Horse",
].map((animal) => ({
  animal,
  item: originals.find((item) => item.zodiac === animal),
}));
// Each illustration is quoted as a distinct PCB job, never as one panel.
export function setEstimate(quantity: 5 | 50) {
  let cents = 0;
  for (const { item } of zodiacSet) {
    const price = artTemplates.find((t) => t.id === item?.slug)
      ?.price_estimates_usd?.[quantity];
    if (price == null) return;
    cents += Math.round(price * 100);
  }
  return "$" + (cents / 100).toFixed(2);
}
export const originalPath = (item: Original) => marketPath + "/" + item.slug;
export const remixPath = (item: Original) =>
  "/tools/pcb-art-studio?starter=" + item.slug;
export const originalTitle = (item: Original) =>
  [item.name, item.edition].filter(Boolean).join(" · ");
export const originalZip = (item: Original) =>
  marketPath + "/gerbers/" + item.slug + "-gerbers.zip";
export function originalImage(
  item: Original,
  view: "front" | "card" | "angled" | "back" = "front",
) {
  return marketPath + "/" + item.slug + "-" + view + ".webp";
}
export const originalMovie = (item: Original) =>
  marketPath + "/" + item.slug + "-light-sweep.mp4";
export const findOriginal = (slug: string) =>
  originals.find((item) => item.slug === slug);
export const marketplacePages = [
  {
    href: "/pcb-art/shipping",
    name: "PCB art shipping and lead times",
    summary:
      "ShipAtoms PCB art is made to order in 5 to 10 business days. Free US shipping from $75, $6.95 under that and $16.95 international.",
    section: "static",
  },
  {
    href: "/pcb-art/returns",
    name: "PCB art returns and refunds",
    summary:
      "Damaged or wrong PCB art boards are replaced or refunded within 30 days. Unused boards can be returned within 30 days.",
    section: "static",
  },
  {
    href: "/pcb-art/terms",
    name: "PCB art terms of sale",
    summary:
      "What you buy from ShipAtoms: gold-finished collector boards in editions of 250, each with a numbered certificate card, paid through Stripe.",
    section: "static",
  },
  {
    href: badgePath,
    name: "PCB badges for your event",
    summary:
      "Plan custom PCB badges for a hackathon, meetup or company event. Send ShipAtoms your date, quantity and artwork ideas.",
    section: "static",
  },
  {
    href: marketPath,
    name: "PCB Art Marketplace",
    summary:
      "Explore ShipAtoms Originals in gold, ink and fiberglass. Personalize a zodiac card or landmark and get the files for your fab.",
    section: "static",
  },
  ...listed.map((item) => ({
    href: originalPath(item),
    name: originalTitle(item) + " PCB art",
    summary:
      item.summary +
      (item.render
        ? " Download the KiCad Gerbers for your fab."
        : item.archive
          ? " Remix the board or download the KiCad Gerbers."
          : " Remix the board and export its Gerbers."),
    section: "static",
  })),
];
