import type { Resource } from "../../resources";

export const guide: Resource = {
  section: "guides",
  slug: "prototype-to-manufacturing",
  title: "PCBA prototype guide: from your first board to manufacturing",
  answer: "A PCBA prototype is a circuit board with its parts installed, so you can test the real circuit. From prototype to manufacturing, a fab makes the bare board, turnkey PCB assembly buys and places the parts, and a contract manufacturer (CM) runs repeat low volume builds with programming, testing and packing. Your quote sets where each job ends.",
  headers: [
    "Build",
    "Example quantity",
    "Who builds it",
    "Evidence to keep"
  ],
  rows: [
    [
      "Bench proof",
      "1",
      "Your team, on a development board and breadboard",
      "Wiring photo, firmware and expected readings"
    ],
    [
      "First PCBA prototype",
      "2 to 5",
      "JLCPCB, PCBWay or Seeed Fusion",
      "First article photos, measurements and open faults"
    ],
    [
      "Small turnkey batch",
      "10 to 250",
      "MacroFab, JLCPCB, PCBWay or Elecrow",
      "Approved parts list, fixture results and rework history"
    ],
    [
      "Repeat production",
      "Lots based on demand",
      "Your contract manufacturer and its approved suppliers",
      "Controlled release, process limits and unit records"
    ]
  ],
  steps: [
    "Freeze the Rev A schematic and record the bench readings to match.",
    "Check each fitted part's stock, price, package and pinout before you lock the layout.",
    "Run electrical, layout and factory checks, then inspect the exported layers and placement yourself.",
    "Get a written quote for that revision and agree when the factory pauses for approval.",
    "Inspect the first article and power it up current-limited before releasing the rest.",
    "Finish engineering and design validation, then qualify the line with the real fixtures and operators.",
    "Hand approved files, reference units, test limits and the change process to the repeat-order team."
  ],
  notes: [
    [
      "When a PCBA prototype is worth ordering",
      "Say a USB room logger reads right on your desk but runs warm with the lid on. One assembled board shows whether moving the temperature sensor off the regulator helps, whether the plug fits the wall and whether the programming pads are reachable.\n\nStill proving the sensor talks to the processor? Use the [bench prototype guide](/guides/prompt-to-hardware-prototype) first. Keep one sample untouched for comparison."
    ],
    [
      "Turnkey PCB assembly versus consigned parts",
      "Turnkey means the factory buys the parts. Consigned means you ship them in. Mix the two if you hold a scarce processor and the assembler stocks the rest.\n\nAsk about extra feeder tape, spares, labels and unused reels. Five loose chips can fill five boards by hand but may not load on the quoted machine. Confirm minimums and who covers damaged parts. Each shop sets its own limits."
    ],
    [
      "How to freeze a Rev A schematic for assembly",
      "Give the design a revision, a variant and an owner, and list which optional parts this order fits. Save the schematic PDF with the source and library versions.\n\nTrace USB input through protection and regulation to every supply pin. Check reset, programming and startup settings against the datasheet. Used [AI PCB design tools](/blog/ai-pcb-design-tools)? Check their changed connections against the netlist (which pins connect)."
    ],
    [
      "How to prepare Gerbers and NC drill files",
      "Export [Gerber files](/glossary/gerbers) for copper, solder mask, legend and outline, plus paste layers for a stencil. RS-274X embeds apertures in each layer. X2 adds attributes that name each layer's function. Send numerical control (NC) drill files, usually Excellon, and mark plated and unplated holes, slots and cutouts.\n\nOpen the set in a separate viewer and measure between mounting holes. Holes off their pads mean a unit or origin error."
    ],
    [
      "### What belongs on the PCB fabrication drawing",
      "Layer images leave the factory choices. State thickness, copper weights, finish, material and the stackup (the order and spacing of copper and insulating layers). Dimension critical edges from one reference.\n\nFor controlled impedance, list the traces, targets and tolerance, and get the factory's stackup before you calculate widths. If the shop takes ODB++, agree whether it replaces the plot files. Never send two competing versions."
    ],
    [
      "How to scrub a BOM before requesting a quote",
      "The bill of materials (BOM) maps every fitted location to a part you can buy: manufacturer, full [manufacturer part number](/glossary/mpn), value, package, quantity per board, designators such as R3 and R7, and approved alternates with any restrictions.\n\nMark empty spots DNP (do not populate) on the list and both assembly views. Expand grouped designators and count them. R3 and R7 on one row with quantity one is an error."
    ],
    [
      "### Using the JLCPCB parts library to reduce setup fees",
      "Search by exact manufacturer number and note the library code, stock and Basic or Extended class. Basic parts can skip the loading fee many Extended parts carry. Check the live quote. In this [ESP32 custom PCB design](/blog/from-esp32-breadboard-to-custom-pcb#bom), the radio module alone forces Standard assembly.\n\nSort by loading cost. Merging three pull-ups onto one value may save a feeder setup, once current and timing check out. Keep a precision feedback resistor that sets an output voltage. A saved setup fee is worth little if every board then needs repair."
    ],
    [
      "### Where to check LCSC, DigiKey, Mouser and Octopart stock",
      "Find distributors on Octopart, then confirm the suffix, minimum quantity and ship date with each. DigiKey and Mouser suit small quantities and datasheets. Distributor stock isn't reserved for you, so compare LCSC listings with the assembler's stock.\n\nSave a dated snapshot. A hundred units with two sensors each need two hundred placements plus losses. The [component sourcing guide](/guides/electronics-bom-and-component-sourcing) covers reorders."
    ],
    [
      "### How to qualify a substitute component",
      "Start with the package drawing and pin table. Two regulators in the same outline can swap input and output. Then compare operating range, capacitors, enable behavior, thermal limits and dropout. For a sensor, check bus address, registers and accuracy.\n\nA new footprint or wiring change needs a new revision through the [PCB design process](/guides/prompt-to-pcb) and repeated tests. Log the installed part in each lot record."
    ],
    [
      "How to check CPL coordinates and rotation",
      "The [component placement list](/glossary/cpl-pick-and-place) (pick-and-place or XY file) gives each part's designator, center, side and rotation. Document origin, units, angle direction and bottom-side view, since library zero angles vary.\n\nOverlay the supplier's preview on your drawings and check an asymmetric corner part first. If it lands in the opposite corner, fix mirroring or origin before touching single angles."
    ],
    [
      "### First article orientation checks for diodes and QFNs",
      "Match the diode cathode on the drawing to the datasheet marking. On a quad flat no-lead (QFN) package, match the pin-one dot to pad one in the top view, since an underside drawing flips the order. Check that connectors face the reachable edge and latches have room to move.\n\nFix a wrong preview in your library or export mapping, then regenerate. A fix made only in the supplier's web tool can come back next order."
    ],
    [
      "Automated DFM and DFA checks before fabrication",
      "Design for manufacturing (DFM) asks whether the factory can make the board. Design for assembly (DFA) asks whether it can place and solder the parts. Run electrical and design rule checks with the process limits for spacing, hole size, copper around holes and edge distance.\n\nThen run the supplier's [automated DFM checks](/blog/automated-dfm-checks) and record why you accept any warning. The [DFM and DFA glossary](/glossary/dfm-dfa) defines the terms."
    ],
    [
      "### Where to put fiducials and test points",
      "Fiducials are bare marks the placement camera aligns to. Ask whether the assembler wants them per board, on panel rails or both. Agree who builds the panel. A breakaway tab by a flush connector can leave an edge that won't slide into the case.\n\nPut ground, input, regulated supply, reset and programming pads on one side. Print the layout full size and try reaching each with a probe."
    ],
    [
      "Choosing JLCPCB, PCBWay, Seeed Fusion or MacroFab",
      "Filter shops with the [PCB fab capabilities matrix](/charts/pcb-fab-capabilities-matrix). JLCPCB fits when its library covers most placements. Ask PCBWay to review mixed supplied and hand-fitted parts, Seeed Fusion for a quote with your functional test, and MacroFab for repeat pricing.\n\nSend identical requests (see [JLCPCB versus PCBWay](/compare/jlcpcb-vs-pcbway)). Make each reply list omitted parts, testing, shipping origin and delivery assumptions."
    ],
    [
      "### Quoting brackets and cases with SendCutSend and Xometry",
      "For a flat plate, send SendCutSend a scaled profile with material, thickness and finish. For a bent bracket, check bend radius and minimum flange length before placing holes. Xometry helps when pockets, threads or tight dimensions make machining worth comparing.\n\nAdd up the board edge, hole and opening tolerances. If a plug barely clears a centered board, test at both limits the screws allow before ordering a batch."
    ],
    [
      "### How fab MCPs handle automated quoting",
      "A Model Context Protocol (MCP) server lets an assistant call supplier or design tools. The [fab MCP directory](/fab-mcps) lists supported operations. [Tool or Die /fab](/projects/toolordie--fab) shows which instant-quote shops run an official server and which tools send out your design.\n\nCompare five and one hundred units on equal terms, and save the line items, currency and expiry. Per the [factory API permissions guide](/guides/fab-mcps-and-apis), approve design uploads, substitutions and purchases separately. An estimate reserves no stock."
    ],
    [
      "PCBA prototype costs and lead times for three builds",
      "Example budgets in US dollars, for a board about 50 by 50 mm with stocked parts and one assembled side:\n\nFive simple two-layer boards, mostly Basic parts: $50 to $200 total, one to three weeks. Five four-layer boards with several Extended parts and a pricier processor: $150 to $500, two to four weeks. A hundred simple boards with $8 of parts each: $1,200 to $2,500, three to six weeks.\n\nTimes start after approval. Prices exclude transit, taxes, custom fixtures, engineering, enclosures and compliance. Use dated quotes."
    ],
    [
      "### How to read PCB assembly setup and stencil fees",
      "In a JLCPCB Economic assembly quote, $8.18 setup plus a $1.53 stencil adds $4.86 per board at two units or $1.94 at five. Bare boards, parts, feeder loading and joints are extra, and through-hole parts can add manual charges.\n\nCheck the [fab estimator](/tools/fab-estimator) against the live breakdown. In the hundred-board example, $800 of parts leaves $400 to $1,700 for fabrication, assembly and testing."
    ],
    [
      "How to release one manufacturing package per revision",
      "Each revision gets one manifest: revision, variant, filenames, quantities and approval date. Bundle the drawings, plots, drills, BOM, placement data and test steps, and archive the exact upload.\n\nCheck layers and part matches with the [JLCPCB ordering walkthrough](/blog/how-to-order-pcb-from-jlcpcb) before you pay. Ask whether the supplier can hold the rest while you inspect one board. Settle every question in writing."
    ],
    [
      "### First article inspection and current-limited power-up",
      "Photograph both sides and check markings, polarity and solder bridges. With all power off, measure each rail's resistance to ground. Capacitors make it drift, so chase a low reading that stays low before you power up.\n\nUse a current-limited supply at the intended input, with other sources disconnected and the limit set from the predicted startup load. Watch the current and check each rail before flashing.\n\nIf it current-limits at once or a rail is out of range, switch off and investigate. The [electronics calculators](/guides/electronics-fundamentals-and-calculators) help predict loads."
    ],
    [
      "### Writing a functional test that catches bad assemblies",
      "Each measurement needs a probe point, condition, expected range and failure action. A 3.3 V rail at five percent spans 3.135 to 3.465 V, so allow for meter error near the edges.\n\nLog the serial number, firmware checksum and readings. For the logger, replug USB and confirm a fresh temperature record reaches the host. A power light won't catch a broken data line. Quarantine failures and keep the original results with any repair and retest."
    ],
    [
      "EVT and DVT for a finished electronic product",
      "Engineering validation testing (EVT) checks the design against key requirements, such as regulator startup and readings against a reference. Design validation testing (DVT) repeats relevant tests on the real product with production materials, firmware and cables.\n\nGive each test a sample, procedure, limit and pass evidence. The [EVT, DVT and PVT guide](/guides/evt-dvt-pvt) explains why board count alone doesn't prove readiness. Include connector wear, heat and handling from your requirements."
    ],
    [
      "### FCC and CE costs before production tooling",
      "Ask a qualified lab which US and European requirements apply to your markets. As a contingency, budget $1,000 to $3,000 for pre-compliance and several thousand more for formal lab work. A radio product for several markets can reach five figures. Get a scoped estimate that includes scheduling, reports and retests.\n\nScan emissions with the final cable and busiest modes while the enclosure can still change. A pre-scan is not FCC authorization. CE marking needs the applicable assessments, technical documentation and an EU declaration of conformity."
    ],
    [
      "### Designing a production test fixture for a small batch",
      "A simple fixture presses the board onto spring contacts while a script loads firmware and measures the rails. Support the board near the contacts and key it so it can't go in backwards. Say when to clean or replace worn contacts, and how to tell a fixture fault from a board fault.\n\nEach shift, run a known-good unit and a safe known fault, such as a disconnected test signal, to prove the station rejects failures. Time each step. If flashing dominates, faster clamps won't help."
    ],
    [
      "PVT and contract manufacturing transfer",
      "Production validation testing (PVT) builds at the planned rate with the real operators, fixtures and packing instructions. Give the CM a known-good unit, fixture drawings, programming image, test script and limits.\n\nIf 94 of 100 pass first time, first-pass yield is 94 percent, whatever passes after repair. Report retests separately. Trace packed serials to parts lots. Agree who stops the line and approves changes, and revalidate when a part or process changes."
    ],
    [
      "PCBA glossary for reading a factory quote",
      "A lot is units built under recorded conditions. A panel holds boards until they are separated. A stencil sets where solder paste lands, a feeder presents parts to the placement machine and reflow melts the paste into joints.\n\nAutomated optical inspection (AOI) compares visible features to a reference, so ask what it covers for hidden joints. A nonrecurring engineering (NRE) charge pays for one-time work like a fixture."
    ],
    ["Mill a carrier or send it out?", "To check whether two headers line up, a desktop mill such as the [Iterx A1](/products/iterx-a1) can cut isolation gaps around copper traces. Budget for blanks, cutters and setup. For plated holes, solder mask or repeatable batch assembly, use a board house and check its fabrication preview."],
  ],
  faq: [
    [
      "Can I order bare PCBs and assemble them myself?",
      "Yes, for easy-to-reach parts and small quantities. Count tools, paste, inspection and fault-finding time when you compare quotes."
    ],
    [
      "Does turnkey PCB assembly include firmware?",
      "Only if the quote includes programming. Supply an approved image, a version check and recovery steps, and ask for a sample test record."
    ],
    [
      "Must the BOM and CPL have identical rows?",
      "No. One BOM row can cover many locations. Match expanded designators to placements, and count hand-fitted, mechanical and empty positions separately."
    ],
    [
      "What should stop a pilot run?",
      "Wrong orientation, unexplained current draw, repeated programming failures or an unauthorized part. Find the affected serial numbers, fix the cause and repeat first article inspection."
    ],
    [
      "When does a test fixture pay for itself?",
      "Weigh its cost against labor saved and missed faults. A $300 fixture that saves $3 per test pays back after 100 tests, before maintenance."
    ],
    [
      "Can I combine EVT, DVT and PVT on a short run?",
      "Share samples where the tests allow, but keep the engineering, product and factory decisions separate. A modified engineering sample is no evidence for an unchanged production design."
    ],
    [
      "How do I reorder the same PCBA months later?",
      "Pull the approved package and compare stock, mappings and process options with the last lot. Get changes in writing, and inspect a new first article if anything changed."
    ]
  ],
  related: ["/guides/pcb-art", "/tools/pcb-art"],
  sources: [
    [
      "Ucamco Gerber format specifications",
      "https://www.ucamco.com/en/gerber"
    ],
    [
      "KiCad PCB Editor manual",
      "https://docs.kicad.org/9.0/en/pcbnew/pcbnew.html"
    ],
    [
      "JLCPCB assembly pricing",
      "https://jlcpcb.com/help/article/pcb-assembly-price"
    ],
    [
      "JLCPCB bill of materials",
      "https://jlcpcb.com/help/article/bill-of-materials-for-pcb-assembly"
    ],
    [
      "JLCPCB placement file",
      "https://jlcpcb.com/help/article/pick-place-file-for-pcb-assembly"
    ],
    [
      "JLCPCB parts library",
      "https://jlcpcb.com/parts"
    ],
    [
      "PCBWay assembly services",
      "https://www.pcbway.com/pcb-assembly.html"
    ],
    [
      "Seeed Fusion assembly",
      "https://www.seeedstudio.com/fusion_pcb.html"
    ],
    [
      "MacroFab manufacturing",
      "https://www.macrofab.com/"
    ],
    [
      "SendCutSend design guidelines",
      "https://sendcutsend.com/guidelines/"
    ],
    [
      "Xometry manufacturing services",
      "https://www.xometry.com/"
    ],
    [
      "Instrumental validation stages",
      "https://www.instrumental.com/build-better-handbook/evt-dvt-pvt"
    ],
    [
      "FCC equipment authorization",
      "https://www.fcc.gov/oet/ea/rfdevice"
    ],
    [
      "European Union CE marking",
      "https://europa.eu/youreurope/business/product-requirements/labels-markings/ce-marking/index_en.htm"
    ]
  ],
  art: "layers",
  checkedOn: null,
  link: "/guides/prompt-to-hardware-prototype"
};
