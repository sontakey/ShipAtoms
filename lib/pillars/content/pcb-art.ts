import type { Resource } from "../../resources";

export const guide: Resource = {
  section: "guides",
  slug: "pcb-art",
  title: "PCB art: how to design and fabricate circuit board art",
  answer:
    "PCB art treats a two-layer circuit board as a print medium. Copper, solder mask, silkscreen and bare fiberglass give you five tones. Draw the art, export Gerbers and order boards from a fab.",
  art: "layers",
  checkedOn: "2027-01-01",
  link: "/tools/pcb-art",
  referenceTitle: "The five-layer PCB art paint palette",
  headers: ["Visual tone", "Gerber layers used", "Best use"],
  rows: [
    ["White or black", "F.Silkscreen", "Lettering and line art"],
    ["Gold (ENIG) or silver (HASL)", "F.Cu + F.Mask opening", "Main art and logos"],
    ["Satin midtone", "F.Cu under F.Mask (no opening)", "Shading behind the main art"],
    ["Matte background", "F.Mask only (no copper)", "The background color"],
    ["Backlit amber", "F.Mask + B.Mask openings (no copper)", "Lamps and glowing badges"],
  ],
  notes: [
    [
      "Should PCB art polygons connect to GND?",
      "Only if the board has electronics. Then tie large copper pours to GND, 0.25 to 0.5 mm from signals. Otherwise leave them unconnected.",
    ],
    [
      "Black PCB with gold: ENIG or HASL?",
      "ENIG is flat gold that won't tarnish and gives the most contrast on a black PCB. HASL is cheaper and silver, but large pours can look wavy.",
    ],
    [
      "Backlit PCB art",
      "Bare FR-4 is translucent. Where you remove copper and open the mask on both sides, LEDs behind it shine through.",
    ],
    [
      "Conference badges",
      "Badges from DEF CON to leHack are PCB art you wear, often lit from behind.",
    ],
    [
      "Fab costs (2026-2027)",
      "At JLCPCB, five 100 x 100 mm boards cost $2.00 to $3.10 in HASL or $18.60 in ENIG gold, before shipping. Allow 1 to 2 days to make and 3 to 7 to ship.",
    ],
    [
      "First-build mistakes",
      "Select Remove Order Number. Keep silkscreen off exposed gold, and keep traces and gaps at 0.2 mm or wider. For full checks, see the [prototype to manufacturing guide](/guides/prototype-to-manufacturing).",
    ],
  ],
  faq: [
    [
      "Should PCB art polygons tie to GND?",
      "Only if the board has electronics. On an art-only board, leave them unconnected.",
    ],
    [
      "How does backlit PCB art glow?",
      "Remove copper and open the mask on both sides so LEDs behind thin FR-4 shine through.",
    ],
    [
      "How much does PCB art cost?",
      "About $2 to $19 for five small boards at JLCPCB, depending on the finish.",
    ],
    [
      "Can I make PCB art without KiCad?",
      "Yes. The free ShipAtoms converter (/tools/pcb-art) makes Gerbers in your browser.",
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
