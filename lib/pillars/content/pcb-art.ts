import type { Resource } from "../../resources";

export const guide: Resource = {
  section: "guides",
  slug: "pcb-art",
  title: "PCB art: how to design and fabricate circuit board art",
  answer:
    "PCB art treats a standard two-layer printed circuit board as a five-color print medium: silkscreen ink, exposed ENIG gold or HASL silver, raised copper under soldermask, matte soldermask over FR-4, and bare translucent FR-4 substrate for backlit lamps. You draw shapes as copper polygons (unconnected or tied to GND), open the soldermask where you want gold or light transmission, export RS-274X Gerbers, and order five to fifty boards from a prototype fab.",
  art: "layers",
  checkedOn: "2027-01-01",
  link: "/tools/pcb-art",
  referenceTitle: "The five-layer PCB art paint palette",
  headers: ["Visual tone", "Gerber layers used", "Best use"],
  rows: [
    ["Crisp white (or black on white mask)", "F.Silkscreen", "Fine lettering, line art, borders and contrast highlights"],
    ["Gleaming gold (ENIG) or silver (HASL)", "F.Cu + F.Mask opening", "Primary artwork, QR codes, Bitcoin/geometric panels, metallic logos"],
    ["Raised satin midtone", "F.Cu under F.Mask (no opening)", "Subtle circuit traces, textured shadows and depth behind foreground art"],
    ["Deep matte background", "F.Mask only (no copper)", "High-contrast matte black, royal blue, emerald green or crimson canvas"],
    ["Warm translucent amber (backlit)", "F.Mask + B.Mask openings (no copper)", "Backlit PCB art lamps and glowing LED conference badges"],
  ],
  notes: [
    [
      "Are PCB art shapes just polygons, and should they connect to GND?",
      "Yes. Almost all PCB art is built from copper polygons or filled zones on F.Cu. For purely decorative wall art, coasters or passive business cards, floating (unconnected) copper polygons fabricate cleanly at every standard fab. When your board also carries active electronics (an LED driver, NFC antenna or microcontroller badge), tie large background art pours to GND and keep a 0.25 mm to 0.5 mm clearance around signal traces so the artwork acts as a clean ground plane instead of an unintended antenna.",
    ],
    [
      "Choosing a finish: ENIG gold vs lead-free HASL",
      "ENIG (Electroless Nickel Immersion Gold) deposits a flat, tarnish-resistant 1u or 2u gold surface over every exposed copper pad and polygon. On matte black soldermask with white silkscreen — like the 24k gold ENIG Bitcoin PCB art by Fzero x Modeotec — ENIG delivers museum-grade contrast that never oxidizes. Lead-free HASL costs less (around $2 to $5 for 5 to 10 small boards) and produces a bright silver tin finish, though large copper pours can look slightly wavy compared to ENIG.",
    ],
    [
      "Backlit PCB art lamps and translucent FR-4",
      "Standard FR-4 fiberglass is naturally translucent yellow-amber. When you remove copper from both sides and add matching openings on both F.Mask and B.Mask, rear LEDs shine cleanly through the fiberglass while copper pours block the light completely. Order 0.8 mm or 1.0 mm board thickness instead of 1.6 mm for noticeably brighter transmission and crisper silhouettes.",
    ],
    [
      "Electronic conference badges (badge life)",
      "From DEF CON to leHack in Paris, electronic conference badges turn the PCB itself into wearable art with hidden hardware and network challenges, SAO (Simple Add-On) headers and animated LED effects. Projects like Tixlegeek's hand-drawn Cool Kids Badge for leHack 2026 combine custom board outlines, exposed gold graphics and rear-mounted LEDs shining through FR-4 cutouts.",
    ],
    [
      "Verified fab costs and lead times (2026-2027)",
      "Bare 2-layer 100 x 100 mm prototype pricing (excluding shipping): JLCPCB quotes $2.00 (5 pcs) / $5.00 (10 pcs) for leaded HASL or OSP, $3.10 (5 pcs) for lead-free HASL, and $18.60 (5 pcs) / $21.60 (10 pcs) / $28.90 (30 pcs) for ENIG 1u gold (a flat $16.60 ENIG upcharge, verified from JLCPCB's quote engine). PCBWay promotes standard 2-layer prototypes from $5 for 10 pcs in HASL with ENIG and custom finishes available on instant quote. Bare-board fab takes as fast as 24 to 48 hours, plus 3 to 7 days for international shipping.",
    ],
    [
      "Common first-build mistakes to avoid",
      "Always select Remove Order Number (or specify a hidden spot on the back) so the factory does not silkscreen a tracking code across your front artwork. Keep silkscreen off exposed gold pads (fabs clip silkscreen over mask openings), hold minimum trace/gap widths at 0.2 mm or wider for reliable etching, and inspect every Gerber layer before paying. For full DFM checks and production handoff steps, see our [prototype to manufacturing guide](/guides/prototype-to-manufacturing).",
    ],
  ],
  faq: [
    [
      "Are PCB art designs just copper polygons, and should they tie to GND?",
      "Yes. PCB art shapes are copper polygons or filled zones on F.Cu. On passive art boards, floating unconnected polygons etch cleanly. On active circuits with LEDs or microcontrollers, tie background art pours to GND with 0.25 to 0.5 mm clearance from signal traces.",
    ],
    [
      "How do backlit PCB art lamps glow through the circuit board?",
      "Remove copper from both F.Cu and B.Cu and open both F.Mask and B.Mask over the glowing shapes. Bare 0.8 mm or 1.0 mm FR-4 fiberglass transmits warm diffused light from rear LEDs while copper pours block it cleanly.",
    ],
    [
      "How much does it cost to order custom PCB art?",
      "For 2-layer boards under 100 x 100 mm, JLCPCB's quote engine lists $2.00 to $3.10 for 5 pcs HASL, or $18.60 (5 pcs) / $21.60 (10 pcs) / $28.90 (30 pcs) in ENIG 1u gold before shipping. PCBWay offers 10-board HASL promos from $5 with ENIG quoted live.",
    ],
    [
      "Can I convert a PNG or SVG to PCB art without installing KiCad?",
      "Yes. Upload any PNG, JPG or SVG to the free ShipAtoms Image to PCB Art Converter (/tools/pcb-art) to map tones to silkscreen, ENIG gold, copper under mask and backlit FR-4 and export a validated RS-274X Gerber ZIP in your browser.",
    ],
    [
      "How do I stop the factory from printing an order number across my artwork?",
      "Select Remove Order Number in your fab quote or place the factory marker string on the back silkscreen in an unobtrusive corner so the front art stays clean.",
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
