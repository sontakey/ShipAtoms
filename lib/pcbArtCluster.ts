export interface GalleryItem {
  id: string;
  title: string;
  creator: string;
  handle: string;
  xUrl: string;
  reelsUrl?: string;
  category: "wall-art" | "backlit-lamps" | "business-cards" | "badges" | "gold-enig";
  date: string;
  summary: string;
}

export interface SubpageSpec {
  slug: "business-cards" | "wall-art" | "badges" | "backlit-lamps" | "kicad";
  href: string;
  keyword: string;
  title: string;
  seoTitle: string;
  description: string;
  blurb: string;
  answer: string;
  checkedOn: string;
  keyFacts: [string, string][];
  sections: { heading: string; body: string[]; bullets?: string[] }[];
  faqs: { q: string; a: string }[];
  howToSteps?: { name: string; text: string }[];
  featuredGalleryIds: string[];
  toolCtaHref: string;
  toolCtaLabel: string;
}

export const PCB_ART_GALLERY: GalleryItem[] = [
  {
    id: "soumya-wall-art",
    title: "Framed PCB wall-art panels",
    creator: "Soumya.design",
    handle: "@soumya_design",
    xUrl: "https://x.com/soumya_design/status/2138531475805049315",
    category: "wall-art",
    date: "2026-12-31",
    summary: "Three framed wall-art panels in copper, mask and gold.",
  },
  {
    id: "soumya-lamp",
    title: "Circuitry backlit PCB art lamp",
    creator: "Soumya.design",
    handle: "@soumya_design",
    xUrl: "https://x.com/soumya_design/status/2137909545326502347",
    reelsUrl: "/reels?id=2137909545326502347",
    category: "backlit-lamps",
    date: "2026-12-29",
    summary: "A lamp that glows through bare FR-4 between copper traces.",
  },
  {
    id: "modeotec-bitcoin",
    title: "24k Gold ENIG Bitcoin PCB Art",
    creator: "Fzero x Modeotec",
    handle: "@ModeotecArt / @bleepsignal",
    xUrl: "https://x.com/ModeotecArt/status/2138918510541803543",
    category: "gold-enig",
    date: "2027-01-01",
    summary: "Bitcoin art in gold ENIG on matte black. Photo in the parent post: https://x.com/bleepsignal/status/2138820149465755988.",
  },
  {
    id: "tixlegeek-badge",
    title: "Cool Kids Badge (leHack 2026, Paris)",
    creator: "Tixlegeek (cyberpunk.company)",
    handle: "@tixlegeek",
    xUrl: "https://x.com/tixlegeek/status/2138621258971455976",
    reelsUrl: "/reels?id=2138621258971455976",
    category: "badges",
    date: "2026-12-31",
    summary: "A hand-drawn leHack 2026 badge with seven hacking challenges.",
  },
  {
    id: "tsugumasa-dj-card",
    title: "DJ Controller PCB Business Card",
    creator: "tsugumasa320",
    handle: "@tsugumasa320",
    xUrl: "https://x.com/tsugumasa320/status/2138180574925946915",
    category: "business-cards",
    date: "2026-12-30",
    summary: "A business card shaped like a small DJ controller.",
  },
  {
    id: "bonecato-2027",
    reelsUrl: "/reels/2138239930627448840",
    title: "Graphic designers entering PCB art",
    creator: "Vee",
    handle: "@bonecato",
    xUrl: "https://x.com/bonecato/status/2138239930627448840",
    category: "wall-art",
    date: "2026-12-30",
    summary: "PCB art by graphic designers, including muShenzhen badges in four mask colors.",
  },
  {
    id: "sourcode-shaped",
    title: "Shaped sci-fi PCB art",
    creator: "SourCode",
    handle: "@SourCode2026",
    xUrl: "https://x.com/SourCode2026/status/2139031914250195386",
    reelsUrl: "/reels/2139031914250195386",
    category: "wall-art",
    date: "2027-01-01",
    summary: "A butterfly-shaped PCB and two angular boards that fit together around one circular diagram.",
  },
  {
    id: "cqcqcqdx-wave",
    title: "Hokusai Great Wave Circuit Board Art",
    creator: "RossRadio (spotted on Etsy)",
    handle: "@cqcqcqdx",
    xUrl: "https://x.com/cqcqcqdx/status/2137629762663420087",
    category: "wall-art",
    date: "2026-12-28",
    summary: "Hokusai's Great Wave in blue and gold, sold on Etsy.",
  },
];

export const PCB_ART_SUBPAGES: SubpageSpec[] = [
  {
    slug: "business-cards",
    blurb: "Card size, QR codes that scan, and NFC.",
    href: "/guides/pcb-art/business-cards",
    keyword: "pcb business card",
    title: "PCB business cards: QR codes, NFC and ordering",
    seoTitle: "PCB Business Cards: Design, Templates & Fab Pricing",
    description:
      "A PCB business card template guide: size, QR codes, NFC and fab prices for a circuit board business card, with free Gerber export in your browser.",
    answer:
      "A standard PCB business card is 85 x 55 mm, on two-layer FR-4 that is 0.8 to 1.6 mm thick. Ten to 30 bare ENIG cards cost about $21 to $29 from a prototype fab before shipping. Retail sellers charge $18 to $50 per card.",
    checkedOn: "2027-01-01",
    keyFacts: [
      ["Standard size", "85 x 55 mm (ISO/IEC 7810 ID-1)"],
      ["Ideal thickness", "0.8 mm (wallet) or 1.6 mm (rigid)"],
      ["Best finish", "Matte black + ENIG gold"],
      ["Fab cost (10-30 pcs)", "$21.60 - $28.90 ENIG (bare PCB)"],
    ],
    sections: [
      {
        heading: "Circuit board business card size, thickness and finish",
        body: [
          "Use 1.6 mm for a rigid card, or 0.8 to 1.0 mm if it should fit in a wallet. Both cost the same on standard 2-layer runs at JLCPCB and PCBWay.",
          "Custom outlines, like @tsugumasa320's DJ controller card, cost nothing extra at most fabs. Keep the board inside 100 x 100 mm and make inside corners wide enough for a 1.0 mm router bit.",
        ],
      },
      {
        heading: "Setting up a PCB business card template with a QR code",
        body: [
          "Exposed ENIG gold on matte black mask scans well. Make the code at least 22 x 22 mm with a 1.5 mm quiet zone, and keep the URL under 40 characters so the modules stay large.",
        ],
        bullets: [
          "Keep silkscreen out of the QR code. Fabs clip ink near mask openings.",
          "Scan the preview with your phone before you order.",
        ],
      },
      {
        heading: "Passive cards vs NFC business cards",
        body: [
          "A passive card has no parts. Upload the Gerbers and hand the cards out. For tap-to-share, route a 13.56 MHz copper antenna and solder an NTAG215 or ST25TV chip with a tuning capacitor. Or stick a thin NTAG215 sticker on the back.",
        ],
      },
    ],
    faqs: [
      {
        q: "How much does it cost to fabricate 10 or 30 PCB business cards?",
        a: "At JLCPCB (quoted 2026-10-01), 2-layer boards under 100 x 100 mm cost $21.60 for 10 or $28.90 for 30 in ENIG gold, or $6.10 for 10 in lead-free HASL, plus shipping. PCBWay starts at $5 for 10 in HASL.",
      },
      {
        q: "What thickness is best for a PCB business card?",
        a: "Use 0.8 or 1.0 mm for a wallet card. Use 1.6 mm for a rigid card, or one with switches or a USB edge connector.",
      },
      {
        q: "How do I stop the fab from printing an order number on my card?",
        a: "Select Remove Order Number, usually a $1 to $2 add-on. Or put the fab's marker text (JLCJLCJLCJLC at JLCPCB) in a corner on the back.",
      },
    ],
    featuredGalleryIds: ["tsugumasa-dj-card", "modeotec-bitcoin"],
    toolCtaHref: "/tools/pcb-art?mode=card",
    toolCtaLabel: "Open Business Card Builder",
  },
  {
    slug: "wall-art",
    blurb: "Panels, coasters and earrings in ENIG gold.",
    href: "/guides/pcb-art/wall-art",
    keyword: "pcb wall art",
    title: "PCB wall art, coasters and jewelry",
    seoTitle: "PCB Wall Art, Coasters & Jewelry: Design & Fab Guide",
    description:
      "Make PCB wall art, a 90 mm PCB coaster, PCB jewelry or PCB earrings in lead-free ENIG gold. Sizes, mounting holes, layer contrast and fab prices.",
    answer:
      "PCB wall art, coasters and jewelry use the same 2-layer FR-4 process as any circuit board, with copper and gold in place of ink. Five to 30 ENIG boards up to 100 x 100 mm cost $18 to $29. Etsy pieces sell for $18 to $35 or more each.",
    checkedOn: "2027-01-01",
    keyFacts: [
      ["Coaster size", "90 x 90 mm (hex or circle)"],
      ["Desk / wall panel", "100 x 100 mm to 200 x 150 mm"],
      ["Jewelry / earrings", "25 - 45 mm, 0.8 mm thick, ENIG"],
      ["Retail benchmark", "$18 - $35+ per piece on Etsy"],
    ],
    sections: [
      {
        heading: "Why ENIG gold and matte black dominate PCB wall art",
        body: [
          "Most popular pieces, from Soumya.design's framed panels to the Fzero x Modeotec Bitcoin board, put gold ENIG and white silkscreen on matte black or blue mask. Copper under the mask adds a subtler fourth tone that catches the light.",
        ],
      },
      {
        heading: "PCB coasters",
        body: [
          "Make coasters 90 x 90 mm and 1.6 mm thick, round or hexagonal. Stick cork on the back so mugs don't scratch the table.",
        ],
      },
      {
        heading: "PCB jewelry and PCB earrings",
        body: [
          "Use 0.8 mm boards to keep them light. Order lead-free ENIG, never leaded HASL, for anything that touches skin. Put a 2.0 to 3.2 mm plated hole at the top for the jump ring.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is PCB jewelry safe to wear against skin?",
        a: "Order lead-free ENIG (RoHS compliant), not leaded HASL. You can also seal the edges with clear acrylic or epoxy so the fiberglass stays smooth.",
      },
      {
        q: "How do I mount PCB wall art?",
        a: "Add four 3.2 mm (M3) holes 5 mm in from the corners for brass standoffs. Or skip the holes and use a shadow-box frame or a slotted wooden stand.",
      },
    ],
    featuredGalleryIds: ["soumya-wall-art", "modeotec-bitcoin", "bonecato-2027", "cqcqcqdx-wave"],
    toolCtaHref: "/tools/pcb-art",
    toolCtaLabel: "Convert Image to PCB Wall Art",
  },
  {
    slug: "badges",
    blurb: "Wearable boards with LEDs and SAO headers.",
    href: "/guides/pcb-art/badges",
    keyword: "pcb badge",
    title: "Electronic conference badges and badge life",
    seoTitle: "PCB Conference Badges & Badge Life: Design Guide",
    description:
      "Design a PCB badge or electronic conference badge with hand-drawn art, reverse-mount LEDs and SAO headers, with DEF CON and leHack examples.",
    answer:
      "Electronic conference badges, known as badge life, are PCB art you wear on a lanyard, with LEDs, radios or hacking challenges built in. Makers put the parts on the back and shine LEDs through bare FR-4 windows.",
    checkedOn: "2027-01-01",
    keyFacts: [
      ["Typical size", "70 x 90 mm to 100 x 100 mm"],
      ["Add-on standard", "6-pin SAO (Simple Add-On) v1.69bis"],
      ["Power", "2x AA/AAA, CR2032 or USB-C"],
      ["Lanyard holes", "Two 4 mm holes or top slot"],
    ],
    sections: [
      {
        heading: "What makes a PCB badge different from static PCB art",
        body: [
          "On a badge, the art is the enclosure, so put the parts on the back. Reverse-mount 0603 or 0805 LEDs on the rear shine forward through windows with no copper or mask.",
          "Tixlegeek's Cool Kids Badge for leHack 2026 in Paris pairs hand-drawn art with seven network and hardware hacking challenges. Watch the clip on ShipAtoms Reels. Tixlegeek says the source is coming at cyberpunk.company.",
        ],
      },
      {
        heading: "SAO headers and badge compatibility",
        body: [
          "A 2x3, 2.54 mm SAO header (3.3 V, GND, SDA, SCL and two GPIO) lets people plug small add-on boards into your badge. Keep it clear of tall batteries and mark pin 1 on the back.",
        ],
      },
    ],
    faqs: [
      {
        q: "How do conference badges get glowing LED effects without visible parts on the front?",
        a: "Solder reverse-mount LEDs on the back, under small windows with copper and mask removed on both sides. The FR-4 spreads the light.",
      },
      {
        q: "Should badge artwork polygons connect to GND?",
        a: "If the badge uses Wi-Fi, BLE or NFC, keep art pours out of the antenna keepout. Elsewhere, tie large background pours to GND with 0.3 mm clearance.",
      },
    ],
    featuredGalleryIds: ["tixlegeek-badge", "soumya-lamp"],
    toolCtaHref: "/tools/pcb-art",
    toolCtaLabel: "Prototype a Badge Faceplate",
  },
  {
    slug: "backlit-lamps",
    blurb: "Let LEDs glow through bare FR-4.",
    href: "/guides/pcb-art/backlit-lamps",
    keyword: "backlit pcb art",
    title: "Backlit PCB art lamps",
    seoTitle: "Backlit PCB Art Lamps: Translucent FR-4 Design Guide",
    description:
      "Make backlit PCB art lamps: LEDs glow through bare FR-4 where copper and mask are removed. Mask openings, 0.8 mm boards and LED spacing.",
    answer:
      "A backlit PCB art lamp uses bare FR-4 as a diffuser. Where you remove copper and open the mask on both sides, LEDs behind the board glow through. Solid copper blocks the light and draws sharp outlines.",
    checkedOn: "2027-01-01",
    keyFacts: [
      ["Best thickness", "0.8 mm or 1.0 mm FR-4"],
      ["Light window layers", "No F.Cu/B.Cu + F.Mask & B.Mask open"],
      ["Light block layer", "Solid F.Cu or B.Cu copper pour"],
      ["LED spacing", "10 - 20 mm behind board for even glow"],
    ],
    sections: [
      {
        heading: "How light travels through a two-layer PCB",
        body: [
          "Copper blocks all light. Black mask blocks almost all of it, and white mask diffuses it. Bare FR-4 with both masks open glows warm, like frosted glass.",
          "Soumya.design's Circuitry Art Lamp video shows the effect: dark traces over glowing FR-4 windows.",
        ],
      },
      {
        heading: "Step-by-step backlit lamp design rules",
        body: [
          "Four rules for an even glow:",
        ],
        bullets: [
          "Order 0.8 or 1.0 mm FR-4. A 1.6 mm board absorbs more light and looks darker.",
          "Over every glowing area, remove copper on F.Cu and B.Cu and open F.Mask and B.Mask.",
          "Put a 5 V WS2812B strip or warm-white COB ring 12 to 20 mm behind the board, in a frame with white inner walls.",
          "Preview the glow with Backlit FR-4 Windows and Simulate Rear LED Glow in the ShipAtoms PCB Art Converter.",
        ],
      },
    ],
    howToSteps: [
      { name: "Separate glowing windows from opaque traces", text: "Map glowing areas to bare FR-4 (no copper, both masks open) and keep foreground lines in copper." },
      { name: "Set board thickness to 0.8 mm or 1.0 mm", text: "Pick thinner FR-4 in the quote so LEDs shine through without high-power drivers." },
      { name: "Export and verify both mask layers", text: "Open F_Mask.gts and B_Mask.gbs in a Gerber viewer. Check that every window is open on both sides with no bottom copper." },
      { name: "Mount rear LEDs with 12-20 mm standoff", text: "Put the LEDs in a shallow 3D-printed bezel behind the panel so the FR-4 blends them into a smooth glow." },
    ],
    faqs: [
      {
        q: "Does black soldermask let LED light through?",
        a: "Barely. Matte black blocks almost all light, so open both F.Mask and B.Mask over copper-free areas.",
      },
      {
        q: "What color does bare FR-4 glow when backlit with white LEDs?",
        a: "FR-4 has a pale yellow-green tint. Cool-white LEDs glow cream-amber, and warm-white LEDs glow golden amber.",
      },
    ],
    featuredGalleryIds: ["soumya-lamp", "soumya-wall-art"],
    toolCtaHref: "/tools/pcb-art",
    toolCtaLabel: "Try Backlit Lamp Preset in Converter",
  },
  {
    slug: "kicad",
    blurb: "Polygons, GND nets and SVG tools.",
    href: "/guides/pcb-art/kicad",
    keyword: "pcb art kicad",
    title: "How to make PCB art in KiCad",
    seoTitle: "How to Make PCB Art in KiCad: Polygons, GND & SVG Tools",
    description:
      "SVG to KiCad for PCB art: copper polygons, GND nets, Image Converter, svg2shenzhen, Gerbolyze and PCBmodE, or make Gerbers in your browser.",
    answer:
      "Turn your art into filled polygons on F.Cu, F.Mask and F.Silkscreen with KiCad's Image Converter, svg2shenzhen or Gerbolyze. Leave the polygons floating on art-only boards. On circuits, tie large art zones to GND with 0.25 to 0.5 mm clearance.",
    checkedOn: "2027-01-01",
    keyFacts: [
      ["Built-in tool", "KiCad Image Converter (GPL-3.0)"],
      ["Inkscape plugin", "svg2shenzhen-next"],
      ["Direct SVG-to-Gerber", "Gerbolyze (MIT)"],
      ["Code-driven art EDA", "PCBmodE (MIT)"],
    ],
    sections: [
      {
        heading: "Polygons vs GND nets in KiCad PCB art",
        body: [
          "@malexhc8o asked on X whether PCB art is just polygons, and whether to tie it to GND. It is: every gold shape is a copper polygon or zone on F.Cu.",
          "On boards with no electronics, leave the polygons unconnected. On boards with a microcontroller, USB port or antenna, connect large art fills to GND, keep clear of the antenna and run DRC.",
        ],
      },
      {
        heading: "SVG to KiCad: comparing PCB art tools (2027)",
        body: [
          "Pick the one that fits how you draw:",
        ],
        bullets: [
          "ShipAtoms Browser Converter (/tools/pcb-art): nothing to install. Upload a PNG, JPG or SVG, set five tones and download Gerbers.",
          "KiCad Image Converter (built into KiCad 8, 9 and 10): turns a bitmap into a footprint on F.Cu, F.Mask or F.Silkscreen. Good for one logo on a real circuit.",
          "svg2shenzhen (github.com/badgeek/svg2shenzhen-next): an Inkscape extension that turns named SVG layers into a full KiCad board.",
          "Gerbolyze (github.com/jaseg/gerbolyze, MIT): a command-line tool that adds SVG art to existing Gerber and drill files.",
          "PCBmodE (github.com/boldport/pcbmode, MIT): Boldport's Python EDA tool for curved, organic boards.",
        ],
      },
    ],
    howToSteps: [
      { name: "Prepare high-contrast layers", text: "Split the art into 3 to 5 flat tones, one for each PCB layer." },
      { name: "Import into KiCad or convert directly to Gerbers", text: "Use KiCad Image Converter or svg2shenzhen, or make Gerbers from a PNG or SVG at /tools/pcb-art." },
      { name: "Assign nets and check clearances", text: "Leave art polygons floating on passive boards. On active boards, tie pours to GND and keep at least 0.2 mm clearance." },
      { name: "Preview Gerbers and remove order number", text: "Check every layer in a Gerber viewer, then upload the ZIP and select Remove Order Number." },
    ],
    faqs: [
      {
        q: "Can I make PCB art without installing KiCad?",
        a: "Yes. Upload a PNG, JPG or SVG to the free ShipAtoms converter (/tools/pcb-art) and download Gerbers in your browser.",
      },
      {
        q: "Why did my silkscreen disappear over my gold artwork?",
        a: "Fabs remove silkscreen wherever the mask is open, so ink stays off exposed metal. Keep silkscreen outside F.Mask openings.",
      },
    ],
    featuredGalleryIds: ["bonecato-2027", "modeotec-bitcoin", "tixlegeek-badge"],
    toolCtaHref: "/tools/pcb-art",
    toolCtaLabel: "Skip Setup: Try Browser Converter",
  },
];

export const PCB_ART_SUBPAGE_MAP = new Map(PCB_ART_SUBPAGES.map((s) => [s.slug, s]));
