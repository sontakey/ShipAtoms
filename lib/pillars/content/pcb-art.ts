import type { Resource } from "../../resources";

export const guide: Resource = {
  section: "guides",
  slug: "pcb-art",
  title: "PCB art: how to design and fabricate circuit board art",
  answer:
    "PCB art treats a two-layer circuit board as a print medium with five tones. Draw the art, export Gerbers and order boards from a fab.",
  art: "layers",
  checkedOn: "2027-01-01",
  link: "/tools/pcb-art",
  referenceTitle: "The five-layer PCB art paint palette",
  headers: ["Visual tone", "Gerber layers used", "Best use"],
  rows: [
    ["White (or black on white mask)", "F.Silkscreen", "Lettering and line art"],
    ["Gold (ENIG) or silver (HASL)", "F.Cu + F.Mask opening", "Main artwork, logos and QR codes"],
    ["Satin midtone", "F.Cu under F.Mask (no opening)", "Shading behind the main art"],
    ["Matte background", "F.Mask only (no copper)", "The background color"],
    ["Backlit amber", "F.Mask + B.Mask openings (no copper)", "Lamps and glowing badges"],
  ],
  notes: [
    [
      "Should PCB art polygons connect to GND?",
      "Yes, they are copper polygons on F.Cu. Leave them unconnected on an art-only board. If the board has electronics, tie large pours to GND and keep 0.25 to 0.5 mm from signal traces.",
    ],
    [
      "Black PCB with gold: ENIG or HASL?",
      "ENIG is flat gold that won't tarnish, and on a black PCB it gives the strongest contrast. Lead-free HASL is cheaper and silver, but large pours can look wavy.",
    ],
    [
      "Backlit PCB art",
      "Bare FR-4 is translucent. Remove copper and open the mask on both sides, and LEDs behind the board shine through. Use 0.8 or 1.0 mm boards for a brighter glow.",
    ],
    [
      "Conference badges",
      "Badges from DEF CON to leHack are PCB art you wear, often lit from behind.",
    ],
    [
      "Fab costs (2026-2027)",
      "Five bare 100 x 100 mm boards at JLCPCB cost $2.00 in leaded HASL, $3.10 in lead-free HASL or $18.60 in ENIG gold, before shipping. PCBWay starts at $5 for 10 in HASL. Boards take 1 to 2 days, plus 3 to 7 days to ship.",
    ],
    [
      "First-build mistakes",
      "Select Remove Order Number so no code gets printed on your art. Keep silkscreen off exposed gold, where fabs clip it, and keep traces and gaps at 0.2 mm or wider. For full checks, see the [prototype to manufacturing guide](/guides/prototype-to-manufacturing).",
    ],
  ],
  faq: [
    [
      "Should PCB art polygons tie to GND?",
      "Yes. Leave them floating on an art-only board. With electronics, tie them to GND.",
    ],
    [
      "How does backlit PCB art glow?",
      "Remove copper and open the mask on both sides. LEDs behind thin FR-4 then shine through.",
    ],
    [
      "How much does PCB art cost?",
      "Five small boards cost $2.00 to $3.10 in HASL or $18.60 in ENIG gold at JLCPCB, before shipping.",
    ],
    [
      "Can I make PCB art without KiCad?",
      "Yes. The free ShipAtoms PCB Art Converter (/tools/pcb-art) makes Gerbers in your browser.",
    ],
    [
      "How do I keep the order number off my art?",
      "Select Remove Order Number when you order.",
    ],
  ],
  sources: [
    ["JLCPCB Surface Finishes Guide", "https://jlcpcb.com/help/article/jlcpcb-surface-finish"],
    ["JLCPCB vs PCBWay 2026 Comparison", "https://lead-pcb.com/blog/jlcpcb-vs-pcbway/"],
    ["KiCad Documentation", "https://docs.kicad.org/"],
    ["Gerbolyze (MIT)", "https://github.com/jaseg/gerbolyze"],
    ["svg2shenzhen-next", "https://github.com/badgeek/svg2shenzhen-next"],
    ["PCBmodE (MIT)", "https://github.com/boldport/pcbmode"],
  ],
  related: [
    "/tools/pcb-art",
    "/guides/pcb-art/business-cards",
    "/guides/pcb-art/wall-art",
    "/guides/pcb-art/badges",
    "/guides/pcb-art/backlit-lamps",
    "/guides/pcb-art/kicad",
    "/guides/prototype-to-manufacturing",
    "/pcb-tools",
  ],
};
