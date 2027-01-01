import { wirePage } from "./wirePage";
import { guides as pillarGuides } from "./pillars/guides";
import { hardware } from "./prototypeGuides";
import { workshop } from "./workshop";
import {
  boards,
  insertRows,
  processes,
  fabs,
  checked,
  specs,
  current,
} from "./spec";
export type Source = [string, string];
type Pair = [string, string];
export type Resource = {
  section: string;
  slug: string;
  title: string;
  answer: string;
  headers: string[];
  rows: string[][];
  sources: Source[];
  noteSources?: number[][];
  faq: Pair[];
  notes: Pair[];
  art: string;
  checkedOn?: string | null;
  related?: string[];
  code?: Record<number,string>;
  pair?: string[];
  overview?: string[][];
  steps?: string[];
  stepsTitle?: string;
  referenceTitle?: string;
  noteTables?: Record<string, { headers: string[]; rows: string[][] }>;
  link: string;
};
export const resources: Resource[] = [];
const ref: Record<string, Source> = {
  inserts: ["CNC Kitchen · Dimensions & Design Guidelines, p. 2", specs.insert],
  fit: ["Protolabs Network · dimensional accuracy", specs.fit],
  trace: ["AdvancedPCB · IPC-2221 curve fit", specs.trace],
  pcb: [
    "KiCad · PCB Editor manual",
    "https://docs.kicad.org/9.0/en/pcbnew/pcbnew.html",
  ],
  sch: [
    "KiCad · Schematic Editor manual",
    "https://docs.kicad.org/9.0/en/eeschema/eeschema.html",
  ],
  bom: [
    "JLCPCB · bill of materials",
    "https://jlcpcb.com/help/article/bill-of-materials-for-pcb-assembly",
  ],
  cpl: [
    "JLCPCB · pick and place",
    "https://jlcpcb.com/help/article/pick-place-file-for-pcb-assembly",
  ],
  gerber: ["Ucamco · Gerber format", "https://www.ucamco.com/en/gerber"],
  stack: [
    "OSH Park · four-layer stackup",
    "https://docs.oshpark.com/services/four-layer/",
  ],
  odb: ["Siemens · ODB++Design", "https://odbplusplus.com/design/"],
  mcp: [
    "Model Context Protocol · introduction",
    "https://modelcontextprotocol.io/docs/getting-started/intro",
  ],
  api: ["JLCPCB · API platform", "https://api.jlcpcb.com/"],
  partner: [
    "PCBWay · partner API",
    "https://www.pcbway.com/api_cooperation.html",
  ],
  macro: ["MacroFab · platform", "https://www.macrofab.com/platform"],
  ato: ["atopile · repository", "https://github.com/atopile/atopile"],
  ts: ["tscircuit · repository", "https://github.com/tscircuit/tscircuit"],
  jitx: ["JITX · design environment", "https://www.jitx.com"],
  almon: [
    "Altium Monkey · repository",
    "https://github.com/wavenumber-eng/altium_monkey",
  ],
  zoo: ["Zoo · Design Studio", "https://zoo.dev/"],
  build: ["build123d · repository", "https://github.com/build123d/build123d"],
  hey: ["HeyPCB · editor", "https://heypcb.ai/"],
  book: [
    "Nicholas Negroponte · Being Digital",
    "https://books.google.com/books?vid=ISBN9780679762904",
  ],
  mit: ["MIT · Center for Bits and Atoms", "https://cba.mit.edu/about/"],
  wired: [
    "Chris Anderson · In the Next Industrial Revolution, Atoms Are the New Bits",
    "https://www.wired.com/2010/01/ff_newrevolution/",
  ],
};
const espRefs: Source[] = boards.map((b) => [b.name, b.url]);
for (const chip of ["esp32", "esp32-s3", "esp32-c3"])
  espRefs.push([
    chip.toUpperCase() + " · series datasheet",
    "https://www.espressif.com/sites/default/files/documentation/" +
      chip +
      "_datasheet_en.pdf",
  ]);
const fabRefs: Source[] = [
  ...fabs.map((f) => [f.name, f.url] as Source),
  ["JLCPCB · FR-4 build time", "https://jlcpcb.com/"],
  ["PCBWay · prototype build time", "https://www.pcbway.com/"],
];
const insertTable = insertRows.map(([m, l, d, h, w]) => [
  m,
  ...[l, d, h, w, l + 1].map((x) => x.toFixed(1)),
]);
const boardTable = boards.map((b, i) => [
  b.name,
  b.pins.length.toString(),
  b.pins.filter((p) => /ADC/.test(p[3])).length.toString(),
  [
    "D0–D3, CLK, CMD for flash",
    "GPIO35–37 on octal variants",
    "GPIO2, 8, 9 at reset",
  ][i],
]);
const fabTable = fabs.map((f) => [
  f.name,
  f.limit.toFixed(4),
  f.limit.toFixed(4),
  f.lead,
]);
const types = [
  "Heat-set insert dimensions",
  "ESP32 family comparison chart",
  "PCB fab capabilities matrix",
  "3D print tolerance chart",
  "PCB trace width calculator and current chart",
];
const chartSlugs = [
  "heat-set-insert-dimensions",
  "esp32-family-comparison-chart",
  "pcb-fab-capabilities-matrix",
  "3d-print-tolerance-chart",
  "pcb-trace-width-current-chart",
];
const toolSlugs = [
  "heat-set-insert-calculator",
  "esp32-pinout",
  "fab-estimator",
];
const titles = [
  "Heat-set insert calculator",
  "ESP32 pinout for DevKitC, ESP32-S3 and ESP32-C3",
  "PCB fab estimator",
];
const answers = [
  "For a standard CNC Kitchen M3 × 5.7 brass insert, start with a 4.0 mm bore. Leave at least 1.6 mm of material around the bore and 6.7 mm of depth in a blind hole.",
  "Match your ESP32 pinout to the board revision. DevKitC V4 has 38 header positions, S3-DevKitC-1 v1.1 has 44 and C3-DevKitM-1 has 30, including power and ground.",
  "Check your narrowest copper trace and smallest gap separately. For a two-layer board with 1 oz copper, JLCPCB lists 0.10 mm for both. OSH Park specifies 6 mil, or 0.1524 mm.",
  "A tolerance describes how far the print may deviate from the model. For a 20 mm feature, Protolabs Network lists desktop FDM at ±0.5 mm and desktop SLA at ±0.10 mm. Small holes can still need a test print.",
  "Enter the current to estimate trace width for 1 oz copper at a 10 °C rise. The IPC-2221 curve gives different widths for inner and outer layers. Verify the result on your board.",
];
const tables: [string[], string[][]][] = [
  [
    ["Thread", "L · mm", "Outer Ø", "Bore Ø", "Wall min", "Depth min"],
    insertTable,
  ],
  [["Dev kit", "Header pins", "ADC labels", "Watch for"], boardTable],
  [["Service", "Trace mm", "Gap mm", "Published timing"], fabTable],
  [
    ["Process", "Rate", "Floor ± mm", "20 mm ±", "150 mm ±"],
    processes.map(([name, rate, floor]) => [
      name,
      rate + "%",
      floor.toFixed(2),
      ...[20, 150].map((d) => Math.max(floor, (d * rate) / 100).toFixed(3)),
    ]),
  ],
  [
    ["Width · mil", "Outer · A", "Inner · A"],
    [6, 8, 10, 12, 16, 20, 30, 50, 80, 100].map((w) => [
      String(w),
      current(w, true, 10).toFixed(2),
      current(w, false, 10).toFixed(2),
    ]),
  ],
];
const sources: Source[][] = [
  [ref.inserts, ref.fit],
  espRefs,
  fabRefs,
  [ref.fit],
  [ref.trace],
];
const explain = [
  "All dimensions are millimeters. Add 1 mm to insert length for minimum blind depth. Add twice the wall thickness to the bore for minimum boss diameter. The calculator adds your measured undersize to the nominal bore. Use the separate clearance check for a sliding shaft. Its tolerance is the larger of the process floor and the percentage of the nominal size.",
  "Each row comes from an Espressif header table. Count every connector position once, including repeated grounds. The ADC column counts positions labeled with an analog-to-digital channel. It says nothing about whether that channel is available while other peripherals run. Check the [wiring examples for displays and microphones](/pinouts) before assigning those pins.",
  "One mil is 0.0254 mm. Published metric minima take precedence where the vendor rounds its mil equivalent. Both width and gap must clear their own minima. Seeed lists a separate 6 mil rule for RF coils.",
  "Multiply the dimension by the rate and use the larger of that value and the floor. These figures cover desktop FDM and SLA, and SLS. For mating parts, subtract the largest likely shaft from the smallest likely hole.",
  "For a 10 °C rise, multiply k by 10 raised to 0.44 and by the cross section in square mils raised to 0.725. Use k = 0.048 outside or 0.024 inside. For 1 oz copper, area is width in mils times 1.378. AdvancedPCB notes that the original curves stop at 35 A and 400 mil. The calculator omits estimates beyond those limits.",
];
const questions: Pair[] = [
  [
    "Can I swap in a short insert?",
    "Check its drawing first. A short insert changes the depth and may have a different knurl diameter.",
  ],
  [
    "Is a header number a GPIO number?",
    "No. J3.2 means the second position on header J3. Look for GPIO in the function column to find the chip signal.",
  ],
  [
    "Does the build time include delivery?",
    "No. A build window covers production. File review and transit can add time. OSH Park states a shipping window instead.",
  ],
  [
    "Is tolerance the same as clearance?",
    "Clearance is the gap you draw. Tolerance is the variation you budget around each drawn size.",
  ],
  [
    "Is this a fuse rating?",
    "No. The curve predicts temperature rise. It does not predict fault survival. Verify power paths with a thermal test.",
  ],
];
const advice = [
  "Print a coupon in the final material and orientation. Measure the bore after cooling. Keep a cured resin part away from the insertion iron.",
  "Check the module variant before assigning pins to a peripheral. A signal can appear in the header table and still be wired to onboard memory.",
  "Use the result as a routing check. Annular rings, drills and the chosen finish still need their own review.",
  "Print a pin and a matching hole side by side. Test the fit after curing or cooling. Record the orientation with the result.",
  "Start at the narrowest neck near a pad. If the board runs hot, measure that neck under continuous load before increasing current.",
];
for (const [i, title] of types.entries()) {
  const base = {
    answer: answers[i],
    headers: tables[i][0],
    rows: tables[i][1],
    sources: sources[i],
    faq: [
      questions[i],
      ...((
        {
          1: [
            [
              "Where is GPIO27 on the ESP32-DevKitC V4?",
              "On the WROOM-32E version, find position 11 on J2. Count from the marked end of that header. GPIO27 is the signal name.",
            ],
            [
              "Can I reuse the same LED pin on the ESP32-S3 and C3?",
              "The S3-DevKitC-1 v1.1 uses GPIO38 for the addressable LED. The C3-DevKitM-1 uses GPIO8. Check your exact revision before flashing.",
            ],
          ],
          4: [
            [
              "How do I calculate PCB trace width from current?",
              "Divide current by the layer coefficient times the temperature rise raised to 0.44. Raise that quotient to 1/0.725 for area in square mils. Divide by 1.378 for width in mils at 1 oz. Check fabrication limits separately.",
            ],
          ],
        } as Record<number, Pair[]>
      )[i] ?? []),
    ],
    art: ["insert", "silicon", "layers", "insert", "layers"][i],
  };
  resources.push({
    ...base,
    section: "charts",
    slug: chartSlugs[i],
    title,
    notes: [
      ["How to read this chart", explain[i]],
      ["What should I check on the bench?", advice[i]],
      ...(i === 4 ? [["From pad to harness", "Check the [wire gauge amp chart](/charts/wire-gauge-amp-chart) for the leads between the board and supply."] as Pair] : []),
    ],
    link: "/tools/" + toolSlugs[i === 3 ? 0 : i === 4 ? 2 : i],
  });
  if (i < 3)
    resources.push({
      ...base,
      section: "tools",
      slug: toolSlugs[i],
      title: titles[i],
      notes: [
        ["How the numbers are calculated", explain[i]],
        ["How do I validate the result?", advice[i]],
      ],
      link: "/charts/" + chartSlugs[i],
    });
}
export const pipeline = [
 ["Bits","Sketch the circuit, place each component and route copper tracks between the pads."],
 ["DFM gate","Check the layout against the factory’s limits for spacing, holes and board edges. This is design for manufacturing."],
 ["Atoms","Fabricate the board, solder the parts and fit the case. Test one complete unit before making a batch."],
];
const deeper: Record<string, string> = {
  gerbers:
    "Load the exported layers in a separate viewer. Turn off everything except the outline and drills. A mounting hole outside the outline often means the exports used different origins.",
  "cpl-pick-and-place":
    "Pick one polarized part on each populated side. Compare pin one in the placement preview to the mark on the silkscreen. A mirrored bottom layer can look convincing at first glance. The [JLCPCB ordering guide](/blog/how-to-order-pcb-from-jlcpcb) walks through checking the assembly preview before approval.",
  "erc-drc":
    "Try disconnecting a power pin in a copy of the schematic. If the check stays silent, review the pin types before trusting a clean report. Check resistor dissipation separately with the [Ohm’s law calculator](/tools/ohm-law-calculator).",
  "4-layer-stackup":
    "Follow a fast trace from its driver to its receiver. Look at the adjacent plane along the entire route. A split under the trace forces return current to take a detour.",
  mpn: "Copy the complete code from the manufacturer drawing. Look up that exact suffix at the distributor and compare the package dimensions before accepting a substitute.",
  "dfm-dfa":
    "Print the board outline at actual size. Put the real connector on the drawing and try plugging in the cable with the lid in place.",
  "heat-set-insert":
    "Print the screw boss by itself first. Let the installed insert cool, then check whether the screw enters straight and whether tightening it splits the wall.",
  "prompt-to-pcb":
    "Give the tool a connector location measured from the board edge. Inspect the generated model with the mating cable in place before accepting the change.",
  "fab-mcp":
    "When comparing [fab MCP servers](/fab-mcps), start with a lookup for a part you already know. Compare the result with the distributor listing and check when the catalog was last updated.",
  "odb-plus-plus":
    "Compare [PCB viewers by file format](/pcb-tools) to find one that accepts ODB++. Open the package and select a component. Check that its pad locations match the expected nets before sharing the archive.",
};
function term(
  slug: string,
  name: string,
  answer: string,
  rows: string[][],
  refs: string[],
  faq: Pair,
  art = "layers",
  link = "/guides/prompt-to-pcb",
) {
  resources.push({
    section: "glossary",
    slug,
    title: "What Is " + name + "?",
    answer,
    rows,
    headers: ["Reference", "What to check"],
    sources: refs.map((r) => ref[r]),
    faq: [faq],
    art: slug === "dfm-dfa" ? "body" : art,
    link,
    notes: [["How do I use this?", deeper[slug] || ""]],
  });
}
term(
  "bits-to-atoms",
  "Bits to Atoms",
  "Bits to atoms means turning a digital design into a physical object. A hardware team can review a circuit change like a software pull request, check whether the factory can build it, then release the files that tell machines where to cut, print or place parts.",
  pipeline,
  ["book", "mit", "wired"],
  [
    "What does vibe manufacturing add?",
    "A builder can describe a change in words and review the resulting design files before a machine acts on them.",
  ],
);
resources.at(-1)!.notes = [
  [
    "Where did the phrase come from?",
    "Nicholas Negroponte drew the distinction between information and physical goods in Being Digital. MIT’s Center for Bits and Atoms studies how data becomes things. Chris Anderson brought that idea to makers in his Wired article “In the Next Industrial Revolution, Atoms Are the New Bits.”",
  ],
  [
    "What makes a hardware change reviewable?",
    "Keep the input and the export together. If a connector moves in the board layout, show the new clearance in the enclosure model before releasing either file.",
  ],
];
term(
  "gerbers",
  "a Gerber File",
  "A Gerber file describes a layer of artwork for a printed circuit board. A fabricator uses those images to form copper tracks, open the solder mask and print markings. Send the outline and drill data too, so the factory knows where the board ends and where holes belong.",
  [
    ["Copper", "Open every copper layer separately, including inner layers."],
    ["Solder mask", "Check openings over the pads on each populated face."],
    ["Legend", "Read the references from the side where they will print."],
    ["Outline", "Check for a closed perimeter."],
    ["Drills", "Overlay the holes on their pads."],
  ],
  ["gerber", "pcb"],
  [
    "Can Gerbers place the components?",
    "An assembler typically also needs a parts list and placement data.",
  ],
);
resources
  .at(-1)!
  .sources.push(
    [
      "KiCad · Gerber Viewer",
      "https://docs.kicad.org/9.0/en/gerbview/gerbview.html",
    ],
    [
      "JLCPCB · Gerber preparation",
      "https://jlcpcb.com/help/article/gerber-files-preparation",
    ],
  );
resources
  .at(-1)!
  .faq.push(
    [
      "How can I open a Gerber file?",
      "Open the layer in KiCad’s Gerber Viewer. Load the matching drill file and check that holes sit on the pads. Hide the other layers when checking the outline.",
    ],
    [
      "Is a Gerber file a CAD file?",
      "It is a manufacturing export from a CAD tool. A copper image does not preserve the original schematic, component constraints or editable routing decisions. Keep the source project.",
    ],
  );
term(
  "cpl-pick-and-place",
  "a CPL File",
  "A component placement list, or CPL, tells an assembly machine where each part goes. Each row pairs a reference such as R1 with a center position, board side and rotation. Compare the file with the board drawing so the first pin of each chip faces the right way.",
  [
    ["Reference", "Match the BOM designator."],
    ["X and Y", "Use the same origin as the board."],
    ["Rotation", "Check polarity in the assembly preview."],
  ],
  ["cpl", "bom"],
  [
    "Does a CPL replace a BOM?",
    "No. The BOM identifies what to buy. The CPL identifies where to place each instance.",
  ],
);
term(
  "erc-drc",
  "the Difference Between ERC and DRC",
  "Electrical rules checking (ERC) looks at how a schematic connects pins. Design rules checking (DRC) tests the physical layout against constraints such as minimum copper spacing. A circuit can pass both checks and still be wired incorrectly if the drawing itself contains the mistake.",
  [
    ["ERC", "Investigate undriven inputs."],
    ["DRC", "Use the intended fab’s spacing limits."],
  ],
  ["sch", "pcb"],
  [
    "Which check comes first?",
    "Run ERC before layout, then rerun DRC after each routing change.",
  ],
);
term(
  "4-layer-stackup",
  "a 4-Layer Stackup",
  "A four-layer stackup is the ordered sandwich of copper and insulating material inside a circuit board. Designers often put components on the outer faces and reserve an inner layer for ground. The distance to that ground plane affects the electrical behavior of a fast signal.",
  [
    ["Outer copper", "Confirm finished weight."],
    ["Dielectric", "Get thickness from the chosen service."],
    ["Inner copper", "Check return paths under fast signals."],
  ],
  ["stack", "pcb"],
  [
    "Are all four-layer boards equivalent?",
    "No. Check the dielectric thickness and copper weight for the service you will order.",
  ],
);
term(
  "mpn",
  "an MPN",
  "A manufacturer part number (MPN) identifies a particular orderable component. It distinguishes parts that share a value but differ in size, rating or packaging. Put the full manufacturer code in the bill of materials so the assembler can check the requested part against available inventory.",
  [
    ["Maker", "Record the manufacturer."],
    ["Suffix", "Check package and temperature grade."],
    ["Footprint", "Compare the pad pattern to the drawing."],
  ],
  ["bom", "sch"],
  [
    "Is a distributor SKU an MPN?",
    "A distributor assigns its own stock code. Keep the manufacturer code alongside it.",
  ],
  "silicon",
);
term(
  "dfm-dfa",
  "the Difference Between DFM and DFA",
  "Design for manufacturing (DFM) checks whether a process can produce your part. Design for assembly (DFA) checks whether the pieces can go together reliably. On a circuit board, a copper gap concerns fabrication. Room for a placement nozzle concerns assembly.",
  [
    ["DFM", "Compare the smallest gap with the fab rule."],
    ["DFA", "Review access to connectors and fasteners."],
  ],
  ["pcb", "cpl"],
  [
    "When should I check assembly access?",
    "Before fixing the layout. Moving a connector gets harder after routing.",
  ],
  "layers",
  "/tools/fab-estimator",
);
term(
  "heat-set-insert",
  "a Heat-Set Insert",
  "A heat-set insert is a metal threaded sleeve pressed into softened thermoplastic. Plastic flows around the knurled outside and holds it in place as it cools. The screw then bears against metal threads, which helps when you need to take a printed enclosure apart repeatedly.",
  [
    ["M3 × 5.7", "Start at a 4.0 mm bore for CNC Kitchen."],
    ["Minimum depth", "Leave 6.7 mm for this blind pocket."],
  ],
  ["inserts"],
  [
    "Will it work in cured resin?",
    "Cured resin does not remelt like thermoplastic. Choose a fastening method rated for that resin.",
  ],
  "insert",
  "/tools/heat-set-insert-calculator",
);
term(
  "prompt-to-pcb",
  "Prompt-to-PCB",
  "Prompt-to-PCB is a workflow where a builder describes a circuit in ordinary language and software drafts a schematic or board layout. The builder still has to check the actual pin assignments, electrical limits and physical fit before sending the design to a factory.",
  [
    ["Prompt", "Specify power and connector constraints."],
    ["Review", "Compare the netlist with the datasheet."],
    ["Release", "Inspect the exported files independently."],
  ],
  ["hey", "sch", "pcb"],
  [
    "Can I skip the schematic?",
    "Keep a readable schematic so you can trace connections when the board arrives.",
  ],
  "silicon",
);
term(
  "fab-mcp",
  "a Fab MCP Server",
  "A fab MCP server connects an AI client to manufacturing tools through the Model Context Protocol. A server might search a parts catalog or look up the state of an order. Its permissions depend on the underlying service and the credentials supplied to it.",
  [
    ["Read", "Start with catalog queries."],
    ["Write", "Require approval before ordering."],
  ],
  ["mcp", "api", "partner"],
  [
    "Does a community server grant factory access?",
    "No. The provider still controls account permissions and API access.",
  ],
  "layers",
  "/guides/fab-mcps-and-apis",
);
term(
  "odb-plus-plus",
  "ODB++",
  "ODB++ is a manufacturing data format that can carry board geometry and component information in a single structured package. A factory can use the relationships between those records during production planning. Check that the intended recipient accepts the export before relying on it for a job.",
  [
    ["Export", "Check which component data is included."],
    ["Handoff", "Confirm the factory can import this revision."],
  ],
  ["odb", "almon"],
  [
    "Must I also send Gerbers?",
    "Ask which package the factory accepts. Avoid sending two packages with conflicting revisions.",
  ],
);
function compare(
  slug: string,
  title: string,
  pair: string[],
  answer: string,
  rows: string[][],
  sources: Source[],
  pros: string,
  verdict: string,
  faq: Pair,
  link: string,
) {
  const overview: Record<string, string[][]> = {
    "atopile-vs-tscircuit": [
      ["Best fit", "Reuse electrical modules", "Reuse React components"],
      [
        "Watch for",
        "New language syntax",
        "Layout constraints outside the component tree",
      ],
    ],
    "jlcpcb-vs-pcbway": [
      ["Start with", "Assembly catalog", "Board and machining options"],
      [
        "Check before order",
        "Part substitutions",
        "Production and transit windows",
      ],
    ],
    "kicad-vs-altium-monkey": [
      ["Best fit", "Editing the board", "Inspecting existing files"],
      [
        "Tradeoff",
        "Requires a compatible design",
        "Rule checks are experimental",
      ],
    ],
    "esp32-s3-vs-esp32-c3": [
      ["Wiring", "More header positions", "Fewer header positions"],
      ["Check first", "Memory variant", "Boot straps"],
    ],
    "zoo-kittycad-vs-build123d": [
      ["Best fit", "Visual editing", "Scripted part families"],
      ["Check first", "Generated feature history", "Geometry in a viewer"],
    ],
  };
  resources.push({
    section: "compare",
    slug,
    title,
    answer,
    pair,
    overview: overview[slug],
    rows,
    headers: ["Decision", ...title.split(" vs ")],
    sources,
    notes: [
      ["Tradeoffs", pros],
      ["Verdict", verdict],
    ],
    faq: [faq],
    link,
    art: "silicon",
  });
}
compare(
  "atopile-vs-tscircuit",
  "atopile vs tscircuit",
  ["atopile", "tscircuit"],
  "Choose atopile if you want to express connections and constraints in a circuit language. Choose tscircuit if your team already reviews React components and wants the board to live in that workflow.",
  [
    ["Authoring", ".ato", "TypeScript / React"],
    ["Source license", "MIT", "MIT"],
    ["Review target", "Module connections", "Component tree and layout"],
  ],
  [ref.ato, ref.ts],
  "A dedicated language makes circuit intent explicit but adds syntax to learn. React gives a web team a familiar editor, though a good component tree alone says little about the return path.",
  "Try the same connector breakout in each tool. Pick the version your teammate can check without a call.",
  [
    "Does MIT cover the hosted products?",
    "The license refers to the linked repositories. Hosted services have separate terms.",
  ],
  "/guides/code-first-eda",
);
compare(
  "jlcpcb-vs-pcbway",
  "JLCPCB vs PCBWay",
  ["jlcpcb", "pcbway"],
  "Both publish a 0.10 mm minimum trace and gap for the standard boards compared here. If the layout clears that rule, compare part availability and the assembly preview before choosing.",
  [
    ["Trace / gap", "0.10 / 0.10 mm", "0.10 / 0.10 mm"],
    ["Prototype build advertised", "24 hours", "24 hours"],
    ["API route", "Developer platform", "Partner application"],
  ],
  [fabRefs[0], fabRefs[1], ...fabRefs.slice(4), ref.api, ref.partner],
  "JLCPCB connects parts selection to its assembly catalog. PCBWay also handles machined parts. Neither headline time covers a missing component or time in transit.",
  "For an assembled board, choose the service that can source your exact parts and show correct rotations.",
  [
    "Is this a delivered price comparison?",
    "No. Freight and assembly depend on the specific order.",
  ],
  "/tools/fab-estimator",
);
resources
  .at(-1)!
  .faq.push(
    [
      "Is JLCPCB cheaper than PCBWay?",
      "Compare complete delivered totals for the same revision, finish, quantity and destination. For assembly, expand each parts list first. A missing connector or excluded setup fee can reverse the ranking.",
    ],
    [
      "How do I compare delivery estimates?",
      "Record file approval, fabrication and shipping as separate dates. Compare the arrival window for your address after checking part availability.",
    ],
  );
compare(
  "kicad-vs-altium-monkey",
  "KiCad vs Altium Monkey",
  ["kicad", "altium-monkey"],
  "KiCad and Altium Designer both let you draw a schematic and route a PCB. Altium Monkey is a separate toolkit for inspecting native Altium files. Choose the editor your team can use to revise the source.",
  [
    ["Input", "KiCad project", "Altium project files"],
    ["Interface", "Editor and CLI", "Python and acr CLI"],
    ["Output example", "Gerber", "ODB++"],
    ["License scope", "See KiCad distribution", "AGPL-3.0 repository"],
  ],
  [ref.pcb, ref.almon],
  "KiCad offers interactive correction but expects a compatible project. Altium Monkey works well for scripted checks on native files. Its experimental rule checks deserve independent review.",
  "Keep the original design authoritative. Compare exported layers before changing toolchains.",
  [
    "Is Altium Monkey Altium Designer?",
    "No. It is a separate open-source toolkit for working with Altium files.",
  ],
  "/glossary/odb-plus-plus",
);
const editors = resources.at(-1)!;
editors.title = "KiCad vs Altium Designer and Altium Monkey";
editors.sources.push(
  ["Altium · Designer", "https://www.altium.com/altium-designer"],
  [
    "KiCad · Project workflow",
    "https://docs.kicad.org/9.0/en/getting_started_in_kicad/getting_started_in_kicad.html",
  ],
);
editors.notes.unshift([
  "KiCad vs Altium Designer for a new board",
  "Both editors cover schematic capture through layout. Try the same revision in each. Change a connector, update the board and run the same [electrical and design rule checks](/glossary/erc-drc) in each editor. Have another person reopen the project with the intended libraries. If the team maintains native Altium projects, test a copy before committing to a conversion. The table compares KiCad with the separate Altium Monkey toolkit for file review.",
]);
editors.faq.push([
  "What is better, KiCad or Altium?",
  "Choose KiCad if you want to share a KiCad project and repeat checks with its command line. Keep Altium Designer when collaborators need to edit the original Altium project. Check both workflows with a real library change before switching.",
]);
compare(
  "esp32-s3-vs-esp32-c3",
  "ESP32-S3 vs ESP32-C3",
  ["espressif", "silicon"],
  "On the specific dev kits below, the S3 breaks out more header positions. The C3 fits a simpler wiring plan if the pins you need are available after boot and USB reservations.",
  [
    ["Board", "DevKitC-1 v1.1", "DevKitM-1"],
    ["Header positions", boardTable[1][1], boardTable[2][1]],
    ["USB D− / D+", "GPIO19 / 20", "GPIO18 / 19"],
    ["RGB LED", "GPIO38", "GPIO8"],
  ],
  [espRefs[1], espRefs[2], espRefs[4], espRefs[5]],
  "Extra positions give the S3 more routing options, but octal memory can reserve GPIO35 through GPIO37. The C3 has fewer positions and shares its LED pin with a boot strap.",
  "Write out a pin budget first. Leave USB pins free if the project needs native USB.",
  [
    "Does this apply to every S3 board?",
    "No. The LED assignment here is for DevKitC-1 v1.1. Check the revision printed on your board.",
  ],
  "/tools/esp32-pinout",
);
compare(
  "zoo-kittycad-vs-build123d",
  "Zoo (KittyCAD) vs build123d",
  ["zoo", "build123d"],
  "Pick Zoo to switch between a visual model and KCL. Pick build123d when enclosure dimensions already come from Python code and you want a script to generate each variant.",
  [
    ["Language", "KCL", "Python"],
    ["Workflow", "Design Studio", "Local Python package"],
    ["Model", "Parametric solid", "Open Cascade solid"],
  ],
  [ref.zoo, ref.build],
  "A visual editor makes a face selection easier to inspect. A Python loop makes a family of parts easy to reproduce but needs a viewer to check the result. A third option for printable parts is [open3dbuilds](/software/open3dbuilds--open3dbuilds), an open-source browser workbench where you can adjust sliders or write Replicad JavaScript and connect your own AI model.",
  "Regenerate the lid after changing the board width. Check the screw bosses before deciding which model to keep.",
  [
    "What should I keep with the export?",
    "Keep the editable source and the input dimensions. A mesh alone loses the design rules.",
  ],
  "/charts/3d-print-tolerance-chart",
);
function guide(
  slug: string,
  title: string,
  answer: string,
  headers: string[],
  rows: string[][],
  sources: Source[],
  notes: Pair[],
  faq: Pair,
  link: string,
  steps?: string[],
) {
  resources.push({
    section: "guides",
    slug,
    title,
    answer,
    headers,
    rows,
    sources,
    notes,
    faq: [faq],
    link,
    steps,
    art: slug === "code-first-eda" ? "silicon" : "layers",
  });
}
guide(
  "prompt-to-pcb",
  "PCB design checklist before ordering a board",
  "Use this PCB design checklist to review the prompt, schematic, layout, Gerbers and placement files before you approve a prototype board.",
  ["Stage", "Release check"],
  pipeline,
  [ref.hey, ref.sch, ref.pcb, ref.cpl, fabRefs[0]],
  [
    [
      "What belongs in the prompt?",
      "Name the exact module and its supply. Describe where the cable enters the box. Provide a dimensioned outline and call out any area where copper or components must stay clear.",
    ],
    [
      "What should I check before release?",
      "Trace the supply from the connector to each load. Check every polarized footprint. For a standard two-layer JLCPCB board with 1 oz copper, set trace and gap minima to at least 0.10 mm. Run DRC and review every exception.",
    ],
    ["Choose PCB design software by the file you need", "For code-first EDA, compare [atopile vs tscircuit](/compare/atopile-vs-tscircuit) by building the same two-pin connector. Change its part number and inspect the diff. For a graphical review, follow the [KiCad tutorial](/blog/kicad-tutorial) and cross-probe the connector from schematic to footprint."],
    ["Size the return path too", "Use the [PCB trace width calculator](/tools/pcb-trace-width-calculator) with copper weight and allowable temperature rise. Inspect neck-downs at pads and vias. Open the plots in a [Gerber viewer](/pcb-tools) and compare the outline with the [enclosure model](/blog/text-to-cad)."],
    ["Where does this fit in a build?", "Follow the [hardware prototype playbook](/guides/prompt-to-hardware-prototype) to check the enclosure and stock before layout. Run the [pre-fab checklist](/blog/automated-dfm-checks) on the exported files."],
  ],
  [
    "Why inspect the exported board?",
    "The factory sees the export. Missing outline layers and misaligned drill files may not be apparent in the editor.",
  ],
  "/glossary/erc-drc",
  [
    "Write the electrical and mechanical constraints into the prompt.",
    "Compare each schematic net with the part datasheet and run ERC.",
    "Route using the intended fab rules and run DRC.",
    "Overlay the drills and Gerbers. Check the assembly preview against the BOM and CPL.",
    "Archive one revision and have a person approve the exact files and order.",
  ],
);
guide(
  "code-first-eda",
  "Code-first EDA comparison: atopile vs tscircuit vs JITX vs KiCad",
  "Use the tool whose output your team can review. A reusable circuit generator is useful for repeated boards. A one-off repair may be quicker in a schematic editor.",
  ["Tool", "Design input", "Review surface"],
  [
    ["atopile", ".ato", "Connections and constraints"],
    ["tscircuit", "React", "Component layout"],
    ["JITX", "Python", "Generators and constraints"],
    ["KiCad", "Schematic editor", "Schematic and board files"],
  ],
  [ref.ato, ref.ts, ref.jitx, ref.sch, ref.pcb],
  [
    [
      "Where does code help?",
      "A repeated sensor channel is a useful test. Change one input resistor and see whether the schematic, footprint and parts list stay in agreement across every instance.",
    ],
    [
      "When is an editor simpler?",
      "If a mounting hole moves, dragging the outline over a mechanical drawing can be clearer than reviewing a coordinate diff. Keep a board plot in the review either way. If an assistant will inspect the schematic, try the [KiCad MCP setup and read-only test](/blog/kicad-mcp) on a copy first.",
    ],
  ],
  [
    "Can I automate KiCad checks?",
    "Yes. KiCad includes command-line operations for schematic and board checks.",
  ],
  "/compare/atopile-vs-tscircuit",
);
guide(
  "fab-mcps-and-apis",
  "How fab MCPs and APIs work: JLCPCB vs PCBWay vs MacroFab",
  "An MCP server gives an assistant a tool interface. The factory still decides which account can request a quote or place an order. Start with read-only part lookups and keep purchasing separate.",
  ["Factory", "Access", "First check"],
  [
    ["JLCPCB", "API application", "Confirm endpoint permissions"],
    ["PCBWay", "Partner approval", "Review partner terms"],
    ["MacroFab", "Web platform", "Prepare assembly files"],
  ],
  [ref.mcp, ref.api, ref.partner, ref.macro],
  [
    [
      "Where do the permissions live?",
      "A community integration can search cached parts without having access to a factory account. Check the upstream endpoint and the permissions attached to the key before sharing any design. Try a [local KiCad MCP netlist review](/blog/kicad-mcp) before enabling supplier tools.",
    ],
    [
      "Where can I find shops that run their own MCP?",
      "[Tool or Die /fab](/projects/toolordie--fab) is an open directory of instant-quote shops that marks which ones run an official MCP server. Use it to find candidates, then check each shop's login requirements and keep payment with a person.",
    ],
    [
      "What stays with the buyer?",
      "Freeze the files and quantities. Have a person inspect substitutes and shipping charges. Approve a single order against that revision only.",
    ],
    ["Where does this fit in a build?", "Use the [prototype playbook](/guides/prompt-to-hardware-prototype) to decide when to request a quote. Compare the returned part matches with your [approved BOM](/guides/electronics-bom-and-component-sourcing)."],
  ],
  [
    "Does MacroFab publish a customer ordering endpoint?",
    "The public platform page reviewed here describes a web workflow. We could not verify a public ordering endpoint.",
  ],
  "/fab-mcps",
);
export { checked };

resources.push(...hardware);
resources.push(wirePage);
resources.push(...workshop.map(r => ({ ...r, checkedOn: null })));

resources.push(...pillarGuides);
resources.find(r => r.section === "guides" && r.slug === "prompt-to-pcb")!.faq.push(
  ["What does ERC catch?", "Electrical rules check pin types and missing connections in the schematic. A wrong but electrically plausible pin mapping can still pass."],
  ["What does DRC catch?", "Design rules check geometry against configured limits such as clearances and drill sizes. Load the intended fabricator’s rules first."],
  ["How do I catch a mirrored connector?", "Compare the mating face in the datasheet with the board view, then print the footprint at actual size and place the part on it."],
  ["Can I use a generated footprint?", "Check pad pitch, exposed pad, pin numbering and courtyard against the exact package drawing before use."]
);
