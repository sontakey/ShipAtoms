import type { Resource, Source } from "./resources";
const pcb = "/compare/pcb-design-software",
  free = "/compare/free-pcb-design-software",
  mil = "/tools/mm-to-mil-converter",
  fit = "/charts/3d-print-tolerance-chart",
  snap = "/guides/snap-fit-3d-printing";
const vendors: Source[] = [
  ["KiCad PCB editor", "https://docs.kicad.org/9.0/en/pcbnew/pcbnew.html"],
  ["atopile", "https://docs.atopile.io/"],
  ["tscircuit", "https://docs.tscircuit.com/"],
  ["EasyEDA", "https://docs.easyeda.com/"],
  ["Flux plans", "https://www.flux.ai/pricing"],
  ["Quilter", "https://www.quilter.ai/"],
  ["JITX", "https://www.jitx.com/"],
  ["Altium Designer", "https://www.altium.com/altium-designer"],
  [
    "JLCPCB placement format",
    "https://jlcpcb.com/help/article/pick-place-file-for-pcb-assembly",
  ],
  ["PCBWay assembly", "https://www.pcbway.com/pcb-assembly.html"],
];
const matrix = [
  [
    "KiCad",
    "Free, open source",
    "Desktop GUI, scripting",
    "External plugins or MCP bridges",
    "Plot Gerbers and drills, export position CSV",
    "Offline boards and long-lived source",
  ],
  [
    "atopile",
    "Open core, check hosted services",
    "Text modules with KiCad layout",
    "Agent-editable source",
    "Generate KiCad project, finish exports there",
    "Reusable power and sensor blocks",
  ],
  [
    "tscircuit",
    "Open source, hosted terms vary",
    "TypeScript and JSX",
    "Agent-editable components",
    "Generate Gerbers, check placement output against board JSON",
    "Families of small configurable boards",
  ],
  [
    "EasyEDA",
    "Free editor, paid services",
    "Browser or desktop GUI",
    "Check edition for assistants",
    "Gerber archive and pick-and-place CSV, JLCPCB handoff",
    "Library-driven assembly",
  ],
  [
    "Flux",
    "Plan-dependent cloud access",
    "Browser GUI",
    "Integrated Copilot",
    "Download manufacturing files and placement data, verify plan",
    "Distributed design review",
  ],
  [
    "Quilter",
    "Check evaluation and pricing",
    "Layout automation",
    "AI-generated layout candidates",
    "Return layout to supported host CAD for plots and positions",
    "Testing placement and routing options",
  ],
  [
    "JITX",
    "Commercial, ask about access",
    "Code-first design",
    "Programmatic constraints",
    "Confirm target CAD translator and regenerate release files",
    "Repeated constrained designs",
  ],
  [
    "Altium Designer",
    "Commercial subscription",
    "Desktop GUI and scripts",
    "Check workspace integrations",
    "Output Job for Gerbers, NC drill and pick-and-place",
    "Managed libraries and formal release control",
  ],
];
import { engineeringPages } from "./engineeringPages";
export const workshop: Resource[] = [
  ...engineeringPages,
  {
    section: "tools",
    slug: "mm-to-mil-converter",
    title: "mm to mil converter for PCB design",
    art: "layers",
    answer:
      "Convert millimeters to mils, inches and micrometers in either direction. Divide mm by 0.0254 to get mils or multiply mils by 0.0254 to get mm.",
    headers: ["PCB feature", "mm", "mil", "um"],
    rows: [
      ["Fine trace or gap", "0.0889", "3.5", "88.9"],
      ["Trace or gap", "0.127", "5", "127"],
      ["Trace or gap", "0.1524", "6", "152.4"],
      ["Trace or gap", "0.2032", "8", "203.2"],
      ["Trace or gap", "0.254", "10", "254"],
      ["Via drill", "0.2", "7.874", "200"],
      ["Via drill", "0.3", "11.811", "300"],
      ["Board", "0.8", "31.496", "800"],
      ["Board", "1.0", "39.370", "1000"],
      ["Board", "1.6", "62.992", "1600"],
      ["1 oz/ft² copper, nominal", "0.035", "1.378", "35"],
      ["2 oz/ft² copper, nominal", "0.070", "2.756", "70"],
    ],
    notes: [
      [
        "Will 0.15 mm pass a 6 mil rule?",
        "No. Six mil is 0.1524 mm. Even 0.152 mm falls short. If the editor only accepts hundredths, set the minimum to 0.16 mm. A 3.5 mil gap rounds to 0.089 mm at three decimal places. Check the fab capability for your layer and copper weight before routing.",
      ],
      [
        "How much annular ring remains?",
        "With a 0.6 mm pad and 0.3 mm drill, the radial ring is (0.6 - 0.3) / 2 = 0.15 mm, or 5.906 mil, before registration error. Ask whether the quoted hole is a tool diameter or a finished plated opening.",
      ],
      [
        "Reading a connector drawing",
        "A 0.1 inch header has 100 mil pitch, or 2.54 mm. Across ten pins, nine intervals span 22.86 mm. Check the first and last centers on a full-scale plot.",
      ],
    ],
    faq: [
      [
        "Is a mil a millimeter?",
        "A mil is one thousandth of an inch. One millimeter is about 39.3701 mils.",
      ],
      [
        "Is copper weight a finished thickness?",
        "It expresses mass per square foot. The table uses approximate foil values. Ask for the finished stackup before calculating impedance or temperature rise.",
      ],
    ],
    sources: [
      [
        "NIST units and conversion factors",
        "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors",
      ],
      [
        "JLCPCB capabilities",
        "https://jlcpcb.com/capabilities/pcb-capabilities",
      ],
    ],
    link: "/charts/pcb-trace-width-current-chart",
    related: [
      "/compare/jlcpcb-vs-pcbway",
      "/glossary/gerbers",
      "/tools/esp32-pinout",
      pcb,
    ],
  },
  {
    section: "compare",
    slug: "pcb-design-software",
    title: "PCB design software compared for eight workflows",
    art: "layers",
    answer:
      "Start with KiCad for a locally reproducible board. Choose code-first tools for repeatable variants, or a managed editor when library approval and assembly releases need an audit trail.",
    headers: [
      "Tool",
      "Access",
      "Editor",
      "AI or MCP",
      "Gerber and CPL handoff",
      "Best fit",
    ],
    rows: matrix,
    sources: vendors,
    link: free,
    related: [
      mil,
      "/compare/jlcpcb-vs-pcbway",
      "/glossary/gerbers",
      "/pcb-tools",
      "/discoveries/nevenfo--kicad-agentic-mcp",
      "/software/tscircuit-pcb-viewer",
      "/software/kouhei1970--kouroute",
    ],
    notes: [
      [
        "Run the same revision through two tools",
        "Use a USB-powered sensor board with a polarized LED, a bottom-side resistor and a mounting hole. Move the connector 2 mm after routing. Check whether the courtyard, copper keepout, enclosure opening and drawing all follow. Count manual fixes and have a second person regenerate the files from a clean checkout.",
      ],
      [
        "What an AI integration can change",
        "Model Context Protocol (MCP) connects an assistant to tools. Editable text alone does not imply a native MCP server. Give an assistant read access first. Ask for the nets crossing a keepout, then compare its list with the editor. Review generated changes in a branch and rerun electrical and layout checks.",
      ],
      [
        "Prove the JLCPCB or PCBWay handoff",
        "Open the Gerbers and drill file together in an independent viewer. Match the outline and a known mounting pitch. Join the bill of materials to the component placement list (CPL) by reference. Remove unpopulated parts and verify bottom-side rotation against the assembler preview. A plot can look correct with every LED reversed.",
      ],
    ],
    faq: [
      [
        "Can Quilter replace schematic capture?",
        "Start with a supported design and validated constraints. Review the returned layout in the original editor before release.",
      ],
      [
        "When does code-first pay off?",
        "Try changing the same regulator across three variants. Reuse pays off if each generated board preserves its keepouts, net names and test points.",
      ],
    ],
  },
  {
    section: "compare",
    slug: "free-pcb-design-software",
    title: "Free PCB design software for your first board",
    art: "silicon",
    answer:
      "KiCad is the safest starting point when you need private files, offline editing and manufacturing exports without a subscription. Test the exact export path before investing in a cloud library.",
    headers: ["Tool", "Access model", "First free-workflow test"],
    rows: matrix.map(([name, access], i) => [
      name,
      access,
      [
        "Disconnect the network, reopen a local copy and regenerate plots with project libraries.",
        "Pin the compiler and modules. Confirm a teammate can rebuild the KiCad project.",
        "Lock package versions and compare the generated outline and drills after reinstalling.",
        "Download editable source and placement CSV. Reopen both before committing to supplier parts.",
        "Check private project limits, collaborator roles, AI credits and exports on your account.",
        "Confirm evaluation rights and whether the returned layout opens in your existing editor.",
        "Ask whether collaborators can compile after evaluation access ends.",
        "Check trial expiry and seat requirements before sharing native library dependencies.",
      ][i],
    ]),
    sources: vendors,
    link: pcb,
    related: [
      "/software/kicad--kicad-source-mirror",
      "/software/easyeda2kicad6",
      "/glossary/gerbers",
      mil,
      "/compare/jlcpcb-vs-pcbway",
    ],
    notes: [
      [
        "Choose by the file you must keep",
        "For a student team, hand the project to someone with a fresh account. Have them change a footprint and regenerate the board without your login. For a private client, confirm the default visibility and data retention before uploading a schematic. Treat trials as temporary access.",
      ],
      [
        "Make a zero-cost release rehearsal",
        "Place one polarized diode, a resistor and a header. Set the outline to 25 by 20 mm. Export copper, masks, silkscreen, outline and drills. Open them together, measure the outline and inspect pin one. For assembly, check the placement file has two populated surface-mount rows if the header is hand fitted.",
      ],
      [
        "Archive the escape route",
        "Keep source, footprint libraries, tool versions, schematic PDF, Gerbers, drill data, bill of materials and placement CSV together. Open the archive on another machine. If a symbol resolves only through your personal cloud workspace, fix that dependency before ordering.",
      ],
    ],
    faq: [
      [
        "Which free tool works without an account?",
        "KiCad can edit and plot local projects offline. Save the library files you use beside the design.",
      ],
      [
        "Does free access allow commercial boards?",
        "Review editor terms, component library licenses and design reuse rights separately. Check current provider terms for private collaboration and production exports.",
      ],
    ],
  },
  {
    section: "guides",
    slug: "snap-fit-3d-printing",
    title: "Snap-fit design for 3D printing a removable lid",
    art: "insert",
    answer:
      "Size the cantilever for the travel needed to pass the lip. Print the arm flat, round its root and test a short section of the mating wall before committing to a full enclosure.",
    headers: ["Coupon", "Per-side gap", "Hook overlap", "What to inspect"],
    rows: [
      ["Close fit", "0.15 mm", "0.40 mm", "First-layer rub"],
      ["Starting point", "0.25 mm", "0.40 mm", "Full return after click"],
      ["Loose fit", "0.35 mm", "0.40 mm", "Rattle and retention"],
    ],
    notes: [
      [
        "Estimate root strain before printing",
        "For a uniform rectangular beam with an end load and small deflection, peak surface strain is approximately 1.5 times thickness times tip travel divided by free length squared. A 1.6 mm thick arm deflecting 0.8 mm over 16 mm sees about 0.75%. Shorten it to 12 mm and strain rises to 1.33%. Include misalignment and dimensional error in travel. Width changes force more than strain.",
      ],
      [
        "Choose a strain limit from a printed sample",
        "PLA tends to crack abruptly. Start with long arms for occasional assembly. PETG often tolerates more bending but can creep under preload. ABS can take repeated flex when layer bonding is sound. For each spool print 16 mm long, 1.6 mm thick coupons and deflect them by 0.4, 0.8 and 1.2 mm (0.38%, 0.75%, 1.13%). These are test levels, not allowable material limits. Cycle at service temperature and reject whitening, cracks or permanent set. Derate the lowest failure strain and retest.",
      ],
      [
        "Route the filament along the beam",
        "Lay the arm on its side with continuous perimeters running from wall to hook. An upright tower puts bending tension across layer interfaces. Start with a root radius around half the thickness. Try tapering from 1.6 mm to 0.8 mm at the tip with a 0.4 mm nozzle. Check the slicer for missing roads and retest because the uniform beam formula no longer applies.",
      ],
      [
        "Separate clearance from retention",
        "Print three gap samples at fixed overlap first. Then vary the hook on the best-fitting sample. Add a shallow lead-in ramp and a release slot for a fingertip. Let the arm relax fully when closed. A persistent bend can lose holding force over time.",
      ],
    ],
    faq: [
      [
        "Why did the hook break on removal?",
        "A square retaining face can lock against the wall. Provide access to depress the arm before pulling the lid.",
      ],
      [
        "How can I reduce insertion force?",
        "Lengthen the arm or reduce its width, then check retention. Keep enough wall lines at the root for a continuous path.",
      ],
    ],
    sources: [
      [
        "Protolabs Network snap-fit design",
        "https://www.hubs.com/knowledge-base/how-design-snap-fit-joints-3d-printing/",
      ],
      [
        "Prusa design guidance",
        "https://help.prusa3d.com/article/modeling-with-3d-printing-in-mind_164135",
      ],
    ],
    link: fit,
    related: [
      "/guides/build123d",
      "/charts/heat-set-insert-dimensions",
      "/blog/3d-printing-projects-for-beginners",
    ],
  },
  {
    section: "guides",
    slug: "build123d",
    title: "build123d vs CadQuery for Python enclosures",
    art: "insert",
    answer:
      "Use build123d for explicit solids and operations or CadQuery for chains of workplanes and selectors. Both can turn a board drawing into repeatable STEP models. Start by agreeing on the mounting datum.",
    headers: ["Task", "build123d", "CadQuery"],
    rows: [
      ["Construct", "Algebra or builder contexts", "Fluent Workplane chain"],
      ["Select vertical edges", "edges().filter_by(Axis.Z)", "edges('|Z')"],
      ["Inspect", "OCP CAD Viewer in VS Code", "CQ-editor or OCP CAD Viewer"],
      ["Exchange", "export_step", "exporters.export"],
    ],
    notes: [
      [
        "Define the fit from the board center",
        "Assume a 64 by 40 mm PCB with four 2.7 mm holes on a 56 by 32 mm pattern. The 68 by 44 mm cavity leaves 2 mm per side. The floor ends at Z=2 and bosses end at Z=6. A 1.6 mm board leaves 12.4 mm above it under the flat cover. Reserve extra space for solder joints and connector insertion.",
      ],
      [
        "build123d in algebra mode",
        "All boxes are centered. Move the cutter up so it clears the rim. Each boss has a 2 mm pilot for a test screw. Print a boss coupon and size the pilot to the actual fastener.",
      ],
      [
        "CadQuery with the same dimensions",
        "Build the annular bosses on a workplane at the top of the floor. Export the lid separately in both examples. The flat lid is a blank for clips or external fasteners. The four bosses hold the PCB.",
      ],
      [
        "Check a generated change",
        "Ask an LLM to widen the board by 4 mm while preserving the hole pattern. The outer width and lid should grow to 76 mm, the cavity to 72 mm and the hole centers should stay at plus or minus 28 mm. Diff the parameters and inspect a section through two bosses. A valid solid can still cover a USB port. In a vibe manufacturing workflow, save these dimension checks beside the prompt.",
      ],
    ],
    code: {
      1: `from build123d import Axis, Box, Cylinder, Pos, fillet, export_step
w, d = 72, 48
body = Box(w, d, 20)
body = fillet(body.edges().filter_by(Axis.Z), radius=3)
body = Pos(0, 0, 10) * body - Pos(0, 0, 12) * Box(w-4, d-4, 20)
for x in (-28, 28):
    for y in (-16, 16):
        boss = Cylinder(3, 4) - Cylinder(1, 6)
        body += Pos(x, y, 4) * boss
lid = Box(w, d, 2)
lid = fillet(lid.edges().filter_by(Axis.Z), radius=3)
export_step(body, "base.step")
export_step(lid, "lid.step")`,
      2: `import cadquery as cq
w, d = 72, 48
xy = cq.Workplane("XY")
outer = xy.box(w,d,20).edges("|Z").fillet(3).translate((0,0,10))
body = outer.cut(xy.box(w-4,d-4,20).translate((0,0,12)))
for x in (-28, 28):
    for y in (-16, 16):
        boss = (cq.Workplane("XY", origin=(x,y,2))
                .circle(3).circle(1).extrude(4))
        body = body.union(boss)
lid = xy.box(w,d,2).edges("|Z").fillet(3)
cq.exporters.export(body, "base.step")
cq.exporters.export(lid, "lid.step")`,
    },
    faq: [
      [
        "Can I switch between the libraries?",
        "STEP transfers the solid geometry. Rebuild selectors, dimensions and design intent in the destination script.",
      ],
      [
        "Which example should I modify first?",
        "Try changing the boss height in each. In the centered cylinder version adjust both height and center. In the extrusion version keep the starting plane fixed and change the distance.",
      ],
    ],
    sources: [
      [
        "build123d documentation",
        "https://build123d.readthedocs.io/en/latest/",
      ],
      ["CadQuery documentation", "https://cadquery.readthedocs.io/en/latest/"],
      [
        "OCP CAD Viewer",
        "https://github.com/bernhard-42/vscode-ocp-cad-viewer",
      ],
    ],
    link: snap,
    related: [
      fit,
      "/projects/szymswiat--cq-enclosure",
      "/projects/michaelgale--cq-gridfinity",
      "/vibe-manufacturing",
    ],
  },
];
