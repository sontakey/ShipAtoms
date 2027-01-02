export interface GalleryItem {
  id: string;
  title: string;
  creator: string;
  handle: string;
  xUrl: string;
  reelsUrl?: string;
  category: "wall-art" | "backlit-lamps" | "business-cards" | "badges" | "gold-enig";
  metrics: string;
  date: string;
  summary: string;
  technique: string;
}

export interface SubpageSpec {
  slug: "business-cards" | "wall-art" | "badges" | "backlit-lamps" | "kicad";
  href: string;
  keyword: string;
  title: string;
  seoTitle: string;
  description: string;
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
    metrics: "4,731 likes · 1,398 bookmarks · 146k views",
    date: "2026-12-31",
    summary: "Three fabricated PCB wall-art panels proving that copper pours, soldermask and gold plating compete directly with framed prints.",
    technique: "Multi-tone copper pours + soldermask contrast on rigid FR-4 panels.",
  },
  {
    id: "soumya-lamp",
    title: "Circuitry backlit PCB art lamp",
    creator: "Soumya.design",
    handle: "@soumya_design",
    xUrl: "https://x.com/soumya_design/status/2137909545326502347",
    reelsUrl: "/reels?id=2137909545326502347",
    category: "backlit-lamps",
    metrics: "148 likes · 54 bookmarks · 80k views (8s video)",
    date: "2026-12-29",
    summary: "Illuminated circuitry lamp where rear LEDs glow warmly through exposed FR-4 fiberglass windows between dark copper traces.",
    technique: "Copper-free translucent FR-4 windows with matching F.Mask and B.Mask openings.",
  },
  {
    id: "modeotec-bitcoin",
    title: "24k Gold ENIG Bitcoin PCB Art",
    creator: "Fzero x Modeotec",
    handle: "@ModeotecArt / @bleepsignal",
    xUrl: "https://x.com/ModeotecArt/status/2138918510541803543",
    category: "gold-enig",
    metrics: "Credited collaboration (photo in parent post by @bleepsignal)",
    date: "2027-01-01",
    summary: "High-contrast Bitcoin artwork on matte black soldermask with 24k gold ENIG exposed copper and crisp white silkscreen. Photo on parent post: https://x.com/bleepsignal/status/2138820149465755988.",
    technique: "Matte black soldermask + ENIG gold copper pours + white silkscreen legend.",
  },
  {
    id: "tixlegeek-badge",
    title: "Cool Kids Badge (leHack 2026, Paris)",
    creator: "Tixlegeek (cyberpunk.company)",
    handle: "@tixlegeek",
    xUrl: "https://x.com/tixlegeek/status/2138621258971455976",
    reelsUrl: "/reels?id=2138621258971455976",
    category: "badges",
    metrics: "40 likes · 11 bookmarks · 2k views (19s video)",
    date: "2026-12-31",
    summary: "Hand-designed electronic conference badge for leHack 2026 featuring seven network and hardware hacking challenges and animated LED effects. Full write-up and source code marked coming soon at cyberpunk.company.",
    technique: "Hand-drawn PCB art + animated LED matrix + interactive CTF hardware.",
  },
  {
    id: "tsugumasa-dj-card",
    title: "DJ Controller PCB Business Card",
    creator: "tsugumasa320",
    handle: "@tsugumasa320",
    xUrl: "https://x.com/tsugumasa320/status/2138180574925946915",
    category: "business-cards",
    metrics: "335 likes · 125 bookmarks · 17.8k views",
    date: "2026-12-30",
    summary: "Custom-outline Japanese PCB business card shaped and detailed like a miniature DJ controller with jog wheels and faders.",
    technique: "Custom Edge.Cuts outline + exposed metallic pads + high-density silkscreen.",
  },
  {
    id: "bonecato-2027",
    reelsUrl: "/reels/2138239930627448840",
    title: "Graphic designers entering PCB art",
    creator: "Vee",
    handle: "@bonecato",
    xUrl: "https://x.com/bonecato/status/2138239930627448840",
    category: "wall-art",
    metrics: "7,175 likes · 2,446 bookmarks · 146k views",
    date: "2026-12-30",
    summary: "Viral showcase of graphic-design-first PCB artwork highlighting why designers are adopting EDA tools and prototype fabs as a new print medium.",
    technique: "Vector illustration separated into copper, mask and silkscreen layers.",
  },
  {
    id: "sourcode-shaped",
    title: "Shaped sci-fi PCB art",
    creator: "SourCode",
    handle: "@SourCode2026",
    xUrl: "https://x.com/SourCode2026/status/2139031914250195386",
    reelsUrl: "/reels/2139031914250195386",
    category: "wall-art",
    metrics: "1,425 likes · 407 bookmarks · 35k views",
    date: "2027-01-01",
    summary: "Photographs of a butterfly-shaped PCB and two angular pale blue and black boards that fit together around a circular diagram.",
    technique: "Custom outlines, metallic graphics, fine silkscreen labels and small peach accents.",
  },
  {
    id: "cqcqcqdx-wave",
    title: "Hokusai Great Wave Circuit Board Art",
    creator: "RossRadio (spotted on Etsy)",
    handle: "@cqcqcqdx",
    xUrl: "https://x.com/cqcqcqdx/status/2137629762663420087",
    category: "wall-art",
    metrics: "581 likes · 96 bookmarks · 12.2k views",
    date: "2026-12-28",
    summary: "Blue soldermask and gold ENIG tribute to Hokusai's Great Wave mounted on a wooden desk stand — a clear example of commercial Etsy PCB art demand.",
    technique: "Royal blue soldermask + ENIG gold copper + white silkscreen foam.",
  },
];

export const PCB_ART_SUBPAGES: SubpageSpec[] = [
  {
    slug: "business-cards",
    href: "/guides/pcb-art/business-cards",
    keyword: "pcb business card",
    title: "PCB business cards: design, QR codes, NFC and ordering guide",
    seoTitle: "PCB Business Cards: Design, Templates & Fab Pricing",
    description:
      "Design and order custom PCB business cards (85 x 55 mm) with ENIG gold QR codes, custom outlines and optional NFC. Compare fab prices and export Gerbers free.",
    answer:
      "A standard PCB business card is 85 x 55 mm on 2-layer FR-4 (0.8 mm to 1.6 mm thick) with matte black soldermask, ENIG gold lettering and a scannable QR code. Ordering 10 to 30 bare cards directly from a prototype fab costs roughly $21 to $29 in ENIG gold (before shipping), compared to $18 to $50 per custom card from retail sellers.",
    checkedOn: "2027-01-01",
    keyFacts: [
      ["Standard size", "85 x 55 mm (ISO/IEC 7810 ID-1)"],
      ["Ideal thickness", "0.8 mm (wallet) or 1.6 mm (rigid)"],
      ["Best finish", "Matte black + ENIG gold"],
      ["Fab cost (10-30 pcs)", "$21.60 - $28.90 ENIG (bare PCB)"],
    ],
    sections: [
      {
        heading: "Choosing thickness, outline and finish",
        body: [
          "Standard 1.6 mm FR-4 feels substantial on a desk and never bends, while 0.8 mm or 1.0 mm slips comfortably into a wallet alongside credit cards. Both thicknesses cost the same at JLCPCB and PCBWay on standard 2-layer runs.",
          "Custom silhouettes — like @tsugumasa320's DJ controller business card or a mini synth outline — add zero extra tooling cost at most prototype fabs as long as the entire board fits inside 100 x 100 mm and avoids tight internal corners smaller than a 1.0 mm routing bit.",
        ],
      },
      {
        heading: "Making QR codes actually scan on a PCB",
        body: [
          "Phone cameras rely on reflectance contrast. Exposed ENIG gold on matte black soldermask scans reliably when the QR code is at least 22 x 22 mm with a 1.5 mm quiet zone around it. Keep the URL short (under 40 characters) so the QR version stays at Version 2 or 3 with large, crisp modules.",
        ],
        bullets: [
          "Avoid placing silkscreen ink inside the QR modules; fabs clip ink near mask openings.",
          "Keep bright overhead glare in mind — matte black soldermask outperforms glossy green for camera scanning.",
          "Always test-scan your preview on a phone screen before submitting Gerbers.",
        ],
      },
      {
        heading: "Passive cards vs NFC business cards",
        body: [
          "Passive PCB cards require zero soldering and zero BOM parts — just upload your Gerber ZIP and hand them out. If you want tap-to-share vCards, you can route a 13.56 MHz spiral copper antenna on F.Cu and solder a single NTAG215 or ST25TV IC plus a tuning capacitor, or stick a thin NTAG215 sticker cleanly on the back.",
        ],
      },
    ],
    faqs: [
      {
        q: "How much does it cost to fabricate 10 or 30 PCB business cards?",
        a: "At JLCPCB (verified 2026-10-01 quote engine), 2-layer boards under 100 x 100 mm cost $21.60 for 10 pcs or $28.90 for 30 pcs in ENIG 1u gold, or $6.10 for 10 pcs in lead-free HASL, plus shipping. PCBWay offers 10 pcs HASL from $5 promo pricing with ENIG quoted live.",
      },
      {
        q: "What thickness is best for a PCB business card?",
        a: "Choose 0.8 mm or 1.0 mm if recipients will keep the card in a wallet, or 1.6 mm if you want a rigid desk-piece feel or plan to mount tactile switches or a USB edge connector.",
      },
      {
        q: "How do I stop the fab from printing an order number on my card?",
        a: "Select 'Remove Order Number' (usually a $1 to $2 add-on) or place the fab's 'JLCJLCJLCJLC' marker text on the back silkscreen in an unobtrusive corner.",
      },
    ],
    featuredGalleryIds: ["tsugumasa-dj-card", "modeotec-bitcoin"],
    toolCtaHref: "/tools/pcb-art?mode=card",
    toolCtaLabel: "Open Business Card Builder",
  },
  {
    slug: "wall-art",
    href: "/guides/pcb-art/wall-art",
    keyword: "pcb wall art",
    title: "PCB wall art, coasters and jewelry: sizing, frames and ENIG gold",
    seoTitle: "PCB Wall Art, Coasters & Jewelry: Design & Fab Guide",
    description:
      "Turn illustrations into framed PCB wall art, 90 mm hex coasters or gold ENIG earrings. Learn layer contrast, mounting holes, pricing and Gerber export.",
    answer:
      "PCB wall art, coasters and jewelry use the same 2-layer FR-4 process as functional electronics, substituting graphic copper pours and ENIG gold plating for printed ink. Standard 100 x 100 mm panels and 90 mm coasters stay inside prototype promo tiers ($18 to $29 for 5 to 30 ENIG boards), while retail Etsy pieces sell for $18 to $35+ per single board.",
    checkedOn: "2027-01-01",
    keyFacts: [
      ["Coaster size", "90 x 90 mm (hex or circle)"],
      ["Desk / wall panel", "100 x 100 mm to 200 x 150 mm"],
      ["Jewelry / earrings", "25 - 45 mm, 0.8 mm thick, ENIG"],
      ["Retail benchmark", "$18 - $35+ per piece on Etsy"],
    ],
    sections: [
      {
        heading: "Why ENIG gold and matte black dominate wall art",
        body: [
          "The most shared PCB wall art pieces — from Soumya.design's framed circuitry panels to Fzero x Modeotec's 24k gold ENIG Bitcoin board and Hokusai Great Wave tributes — rely on three high-contrast layers: deep matte black or royal blue soldermask, gleaming ENIG gold exposed copper, and crisp white silkscreen highlights.",
          "Adding a fourth subtle tone via copper-under-soldermask gives flat graphic illustrations physical relief that catches room light as you walk past the frame.",
        ],
      },
      {
        heading: "Designing coasters, stands and jewelry",
        body: [
          "For coasters (90 x 90 mm), choose 1.6 mm thickness, round or hexagonal Edge.Cuts, and attach stick-on cork backing so hot mugs do not scratch tables. For earrings and pendants, drop thickness to 0.8 mm to keep weight low, always specify lead-free ENIG (never leaded HASL for skin contact), and place a 2.0 mm to 3.2 mm plated hole at the top edge for jump rings.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is PCB jewelry safe to wear against skin?",
        a: "Order lead-free ENIG (RoHS compliant) rather than leaded HASL, and optionally seal the edges with a thin clear acrylic or epoxy coat so raw fiberglass edges stay smooth.",
      },
      {
        q: "How do I mount PCB wall art?",
        a: "Add four 3.2 mm M3 mounting holes inset 5 mm from the corners for brass standoffs, or omit holes and float-mount the board inside a shadow-box frame or slotted wooden desk stand.",
      },
    ],
    featuredGalleryIds: ["soumya-wall-art", "modeotec-bitcoin", "bonecato-2027", "cqcqcqdx-wave"],
    toolCtaHref: "/tools/pcb-art",
    toolCtaLabel: "Convert Image to PCB Wall Art",
  },
  {
    slug: "badges",
    href: "/guides/pcb-art/badges",
    keyword: "pcb badge",
    title: "Electronic conference badges and badge life: PCB art that runs code",
    seoTitle: "PCB Conference Badges & Badge Life: Design Guide",
    description:
      "Learn how DEF CON, leHack and SAO electronic conference badges combine hand-drawn PCB art, rear LEDs and microcontrollers. Includes real examples and fab specs.",
    answer:
      "Electronic conference badges — known in the hardware community as badge life — turn a lanyard-worn PCB into both a piece of art and an interactive gadget with LEDs, Wi-Fi/BLE or hardware hacking challenges. Designers pair custom board outlines and exposed ENIG artwork with rear-mounted LEDs shining through translucent FR-4 windows and standard 6-pin SAO headers.",
    checkedOn: "2027-01-01",
    keyFacts: [
      ["Typical size", "70 x 90 mm to 100 x 100 mm"],
      ["Add-on standard", "6-pin SAO (Simple Add-On) v1.69bis"],
      ["Power", "2x AA/AAA, CR2032 or USB-C"],
      ["Lanyard holes", "Two 4 mm holes or top slot"],
    ],
    sections: [
      {
        heading: "What makes badge life different from static PCB art",
        body: [
          "On a conference badge, the artwork is the enclosure. Components go on the back side whenever possible so the front face stays clean and uninterrupted. Reverse-mount 0603 or 0805 LEDs solder onto the rear copper layer and shine forward through copper-free, soldermask-free FR-4 windows directly behind eyes, logos or circuit lines.",
          "A great recent example is Tixlegeek's Cool Kids Badge built for leHack 2026 in Paris: hand-designed PCB art (no AI) paired with seven network and hardware hacking challenges and animated LED effects. Watch the clip on ShipAtoms Reels or follow cyberpunk.company for the upcoming open-source release.",
        ],
      },
      {
        heading: "SAO headers and badge compatibility",
        body: [
          "Adding a 2x3 (6-pin) 2.54 mm SAO header with 3.3 V, GND, SDA, SCL and two GPIO pins lets attendees plug mini PCB art add-ons directly into your badge. Keep the SAO socket clear of tall batteries and silkscreen pin 1 clearly on the back.",
        ],
      },
    ],
    faqs: [
      {
        q: "How do conference badges get glowing LED effects without visible parts on the front?",
        a: "Builders solder reverse-mount LEDs on the back of the board over small windows where both top and bottom copper and soldermask have been removed. Light diffuses smoothly through the translucent FR-4 fiberglass.",
      },
      {
        q: "Should badge artwork polygons connect to GND?",
        a: "If the badge uses Wi-Fi, BLE or NFC, keep copper art pours away from the RF antenna keepout zone. Elsewhere, tying large background pours to GND with 0.3 mm clearance reduces EMI and keeps copper density balanced.",
      },
    ],
    featuredGalleryIds: ["tixlegeek-badge", "soumya-lamp"],
    toolCtaHref: "/tools/pcb-art",
    toolCtaLabel: "Prototype a Badge Faceplate",
  },
  {
    slug: "backlit-lamps",
    href: "/guides/pcb-art/backlit-lamps",
    keyword: "backlit pcb art",
    title: "Backlit PCB art lamps: designing translucent FR-4 light panels",
    seoTitle: "Backlit PCB Art Lamps: Translucent FR-4 Design Guide",
    description:
      "Design backlit PCB art lamps where rear LEDs shine through exposed FR-4 fiberglass. Learn exact mask openings, 0.8 mm thickness and LED diffuser spacing.",
    answer:
      "A backlit PCB art lamp uses the natural translucency of bare FR-4 fiberglass as a built-in light diffuser. Wherever you remove both front and back copper and open both front and back soldermask, rear LEDs glow warm amber-white through the board while solid copper pours block the light to create razor-sharp silhouettes.",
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
          "Copper is 100% opaque, even at standard 1 oz (35 um) thickness. Soldermask is semi-opaque (matte black blocks almost all light; white diffuses softly). Bare FR-4 fiberglass with both soldermask layers opened transmits warm, diffused light like frosted stained glass.",
          "As seen in Soumya.design's 80k-view Circuitry Art Lamp video, combining opaque copper traces, matte dark soldermask and glowing FR-4 windows produces a dramatic illuminated wall or desk lamp from a single flat board.",
        ],
      },
      {
        heading: "Step-by-step backlit lamp design rules",
        body: [
          "Follow four mechanical and layer rules so your first backlit panel lights evenly with no dark hotspots:",
        ],
        bullets: [
          "Order 0.8 mm or 1.0 mm FR-4 thickness — 1.6 mm absorbs noticeably more light and shifts the glow darker amber.",
          "Open BOTH F.Mask and B.Mask over every glowing region, and remove copper from BOTH F.Cu and B.Cu in those exact coordinates.",
          "Place a 5 V WS2812B LED strip or warm-white COB ring 12 to 20 mm behind the board inside a simple 3D-printed frame with white interior walls to bounce light evenly.",
          "Test the glow before ordering by toggling Backlit FR-4 Windows and Simulate Rear LED Glow inside the ShipAtoms PCB Art Converter.",
        ],
      },
    ],
    howToSteps: [
      { name: "Separate glowing windows from opaque traces", text: "Map the brightest or designated lamp regions to bare FR-4 (no F.Cu, no B.Cu, open F.Mask and open B.Mask) while keeping foreground lines in copper." },
      { name: "Set board thickness to 0.8 mm or 1.0 mm", text: "Choose thinner FR-4 in your fab quote so rear LEDs shine through brightly without needing high-power drivers." },
      { name: "Export and verify both mask layers", text: "Inspect F_Mask.gts and B_Mask.gbs in a Gerber viewer to confirm every backlit window is open on both sides and free of bottom copper pour." },
      { name: "Mount rear LEDs with 12-20 mm standoff", text: "Place warm-white or addressable 5 V LEDs behind the panel inside a shallow 3D-printed bezel so the FR-4 diffuses individual LED points into a smooth glow." },
    ],
    faqs: [
      {
        q: "Does black soldermask let LED light through?",
        a: "Matte black soldermask blocks almost all light. To let LEDs shine through cleanly, you must add soldermask openings on both F.Mask and B.Mask over copper-free FR-4 regions.",
      },
      {
        q: "What color does bare FR-4 glow when backlit with white LEDs?",
        a: "Standard FR-4 has a natural pale yellow-green fiberglass resin tint, so cool-white LEDs glow warm cream-amber and warm-white LEDs glow rich golden amber.",
      },
    ],
    featuredGalleryIds: ["soumya-lamp", "soumya-wall-art"],
    toolCtaHref: "/tools/pcb-art",
    toolCtaLabel: "Try Backlit Lamp Preset in Converter",
  },
  {
    slug: "kicad",
    href: "/guides/pcb-art/kicad",
    keyword: "pcb art kicad",
    title: "How to make PCB art in KiCad: polygons, GND nets and SVG tools",
    seoTitle: "How to Make PCB Art in KiCad: Polygons, GND & SVG Tools",
    description:
      "Learn how to make PCB art in KiCad: copper polygons vs GND nets, Image Converter, svg2shenzhen, Gerbolyze, PCBmodE and browser image-to-Gerber export.",
    answer:
      "To make PCB art in KiCad, convert your artwork into filled polygons on F.Cu, F.Mask and F.Silkscreen using KiCad's built-in Image Converter, svg2shenzhen (Inkscape) or Gerbolyze. For passive art boards, floating copper polygons work fine; on active circuits, tie large copper art zones to GND with 0.25-0.5 mm clearance around signal traces.",
    checkedOn: "2027-01-01",
    keyFacts: [
      ["Built-in tool", "KiCad Image Converter (GPL-3.0)"],
      ["Inkscape plugin", "svg2shenzhen-next"],
      ["Direct SVG-to-Gerber", "Gerbolyze (MIT)"],
      ["Code-driven art EDA", "PCBmodE (MIT)"],
    ],
    sections: [
      {
        heading: "Polygons vs GND nets: answering the #1 KiCad PCB art question",
        body: [
          "Builders new to PCB art often ask (as @malexhc8o recently did on X): are PCB art graphics just polygons, and should they be tied to GND or another net? The short answer is yes — every metallic gold shape or raised trace is a copper polygon or zone on F.Cu.",
          "If your board has no active electronics (wall art, coasters, passive business cards), leave art polygons unconnected (no net). Fabs etch them without issue. If your board has a microcontroller, USB port or RF antenna, connect large background art fills to GND so they behave as a predictable reference plane, keep a keepout around RF antennas, and run DRC before exporting.",
        ],
      },
      {
        heading: "Comparing verified PCB art tools (2027)",
        body: [
          "Pick the workflow that matches how you prefer to draw:",
        ],
        bullets: [
          "ShipAtoms Browser Converter (/tools/pcb-art): Zero install; upload PNG/JPG/SVG, tune 5 tone layers including backlit FR-4, and export fab-ready RS-274X Gerbers directly in your browser.",
          "KiCad Image Converter (built into KiCad 8/9/10): Converts monochrome bitmaps into .kicad_mod footprints placed on F.Cu, F.Mask or F.Silkscreen. Best when adding a single logo or graphic to a real circuit board.",
          "svg2shenzhen (github.com/badgeek/svg2shenzhen-next): Inkscape extension that maps named SVG layers directly into a full KiCad PCB project with Edge.Cuts, copper, mask and silkscreen.",
          "Gerbolyze (github.com/jaseg/gerbolyze, MIT): Command-line tool that composites SVG overlays directly onto existing Gerber and Excellon files without bloating your KiCad layout.",
          "PCBmodE (github.com/boldport/pcbmode, MIT): Python-based EDA tool built by Boldport specifically for organic, curved, artistic circuit boards.",
        ],
      },
    ],
    howToSteps: [
      { name: "Prepare high-contrast layers", text: "Separate your artwork into 3 to 5 flat tones: silkscreen white, exposed ENIG gold, copper-under-mask, bare soldermask and optional backlit FR-4." },
      { name: "Import into KiCad or convert directly to Gerbers", text: "Use KiCad Image Converter or svg2shenzhen for KiCad projects, or use /tools/pcb-art to generate RS-274X Gerbers directly from a PNG or SVG." },
      { name: "Assign nets and check clearances", text: "Leave passive art polygons unconnected, or tie background pours to GND on active boards while maintaining at least 0.2 mm trace/space clearance." },
      { name: "Preview Gerbers and remove order number", text: "Inspect F.Cu, F.Mask, B.Mask, F.Silkscreen and Edge.Cuts in a Gerber viewer, then upload the ZIP and select Remove Order Number." },
    ],
    faqs: [
      {
        q: "Can I make PCB art without installing KiCad?",
        a: "Yes. You can upload any PNG, JPG or SVG to the free ShipAtoms Image to PCB Art Converter (/tools/pcb-art) and export a validated RS-274X Gerber ZIP right in your browser.",
      },
      {
        q: "Why did my silkscreen disappear over my gold artwork?",
        a: "PCB fabs automatically clip silkscreen ink wherever there is a soldermask opening so ink does not contaminate exposed metal pads. Keep silkscreen lines outside F.Mask openings.",
      },
    ],
    featuredGalleryIds: ["bonecato-2027", "modeotec-bitcoin", "tixlegeek-badge"],
    toolCtaHref: "/tools/pcb-art",
    toolCtaLabel: "Skip Setup: Try Browser Converter",
  },
];

export const PCB_ART_SUBPAGE_MAP = new Map(PCB_ART_SUBPAGES.map((s) => [s.slug, s]));
