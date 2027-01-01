import type { Resource } from "../../resources";

export const guide: Resource = {
  section: "guides",
  slug: "prototype-to-manufacturing",
  title: "PCBA prototype guide: from your first board to manufacturing",
  answer: "A PCBA prototype is an early printed circuit board assembly with components installed so you can test the circuit in its intended shape. Bare PCB fabrication makes the board and its copper connections. Turnkey PCB assembly adds parts procurement and assembly. A contract manufacturer (CM) can also manage recurring builds, programming, product assembly, testing and packing. Your quote determines where each supplier’s responsibility ends.",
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
      "Your team with a development board and breadboard",
      "Wiring photo, firmware and expected readings"
    ],
    [
      "First PCBA prototype",
      "2 to 5",
      "JLCPCB, PCBWay or Seeed Fusion",
      "First article photos, measurements and unresolved faults"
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
    "Freeze the Rev A schematic and record the bench measurements the new board must reproduce.",
    "Check every fitted part against stock, price, package and pin assignments before locking the layout.",
    "Run electrical, layout and factory checks. Inspect the exported layers and placement preview independently.",
    "Obtain a written quote against the same revision and agree when the factory must pause for approval.",
    "Inspect the first article, bring it up under current-limited power and record the readings before releasing the balance.",
    "Complete engineering and design validation, then qualify the production line with the intended fixtures and operators.",
    "Transfer the approved files, reference units, test limits and change process to the team responsible for repeat orders."
  ],
  notes: [
    [
      "When a PCBA prototype is worth ordering",
      "Imagine a USB room logger that works on a desk but reports a warmer room once you put the lid on. Buying a hundred copies would give you a hundred versions of the same puzzle. A first assembly can tell you whether moving the temperature sensor away from the regulator helps, whether the plug seats through the wall and whether a technician can reach the programming pads. If you still need to establish whether the sensor talks to the processor, use the [bench prototype guide](/guides/prompt-to-hardware-prototype) first. Write down which question each sample will answer. Keep one untouched for comparison when you start cutting traces or moving components."
    ],
    [
      "Turnkey PCB assembly versus consigned parts",
      "With a turnkey order the factory buys the agreed components. With consignment you send components to the factory. A mixed order makes sense if you already hold a scarce processor and the assembler stocks everything else. Ask how much extra tape the feeder needs, how many spare parts to send, what labels the receiving team expects and who owns unused reels. Five loose chips may be enough to populate five boards by hand yet impossible to load on the quoted machine. Confirm minimums, inspection coverage and responsibility for damaged material before shipping anything. The quantities above illustrate choices available at different stages. Each shop sets its own limits."
    ],
    [
      "How to freeze a Rev A schematic for assembly",
      "Give the design a revision, a variant name and an owner. For a logger with an optional display, spell out whether this order includes the display connector and its supporting resistors. Save the schematic PDF alongside the editable design, library versions and approved changes. Trace the path from USB input through protection and regulation to every supply pin. Check reset, programming access and startup settings against the chip documentation. If you used [AI PCB design tools](/blog/ai-pcb-design-tools), ask for a list of changed connections and verify it against the actual netlist. A netlist identifies which pins should share an electrical connection."
    ],
    [
      "How to prepare Gerbers and NC drill files",
      "Export [Gerber files](/glossary/gerbers) for each copper layer, solder mask, printed legend and the board profile. Include paste layers for stencil production as requested. RS-274X describes layer images with embedded aperture definitions. X2 adds attributes that can identify layer functions and features for compatible software. Supply numerical control (NC) drill data in the format the factory requests, commonly Excellon. Distinguish plated holes that carry a connection from unplated mechanical holes. Identify slots and internal cutouts explicitly. Open the exported set in a separate viewer and measure a known distance between mounting holes. A unit or origin mistake becomes obvious when holes land outside their pads."
    ],
    [
      "### What belongs on the PCB fabrication drawing",
      "The layer images alone leave the factory with choices. Specify finished thickness, copper weights, surface finish, material requirements and the stackup, which describes the order and spacing of copper and insulating layers. Dimension critical edges and connector locations from a common reference. For controlled impedance, identify the affected traces, target values and allowed variation. Obtain the factory’s proposed stackup before calculating widths. A trace copied from another four-layer design can behave differently when the distance to the ground plane changes. If the shop accepts ODB++, agree whether that package replaces individual plot files. Sending two competing versions gives the operator an unnecessary decision."
    ],
    [
      "How to scrub a BOM before requesting a quote",
      "The bill of materials (BOM) connects every fitted location to a part someone can buy. Give each row a manufacturer, complete [manufacturer part number](/glossary/mpn), value, package, quantity per board and reference designators such as R3 and R7. Include approved alternates with any restrictions. Mark empty locations DNP, meaning do not populate, on the master list and both relevant assembly views. Follow the shop’s convention for excluding them from purchasing and placement files. Expand grouped references and count them. If R3 and R7 share a row with quantity one, resolve that discrepancy before multiplying by the order quantity."
    ],
    [
      "### Using the JLCPCB parts library to reduce setup fees",
      "Search by exact manufacturer number and record the matched library code, available quantity and Basic or Extended classification for the selected service. Basic parts can avoid individual loading charges that apply to many Extended selections. Check the current quote because eligibility and inventory change. Check the assembly service before optimizing passives. In this [ESP32 custom PCB design](/blog/from-esp32-breadboard-to-custom-pcb#bom), the radio module alone moves the entire order to Standard assembly. Sort the quote by loading cost and look for nearly identical passives. If three pull-up resistors can share one approved value and package, you might remove a feeder setup. Check the resulting current and signal timing first. Keep a precision feedback resistor when its tolerance sets the output voltage. Saving a setup fee has little value if every board needs repair."
    ],
    [
      "### Where to check LCSC, DigiKey, Mouser and Octopart stock",
      "Use Octopart to locate candidate distributors, then check the actual orderable suffix, minimum quantity and ship date at the distributor. Compare LCSC listings with the assembler’s available inventory. A distributor showing stock does not establish that a factory has reserved it. DigiKey and Mouser are useful for checking small quantities, packaging options and manufacturer documents. Save a dated snapshot and ask when the supplier commits inventory. For a hundred units using two sensors each, confirm availability for two hundred placements plus agreed losses. The [component sourcing guide](/guides/electronics-bom-and-component-sourcing) explains how to document the decision for a repeat order."
    ],
    [
      "### How to qualify a substitute component",
      "Start with the manufacturer’s package drawing and pin table. Two regulators in the same outline can exchange their input and output pins. Even if those match, compare operating range, required capacitors, enable behavior, thermal limits and dropout at the intended load. For a sensor, check bus address, register map and accuracy across the required range. Give the buyer explicit authority to select only qualified alternatives. If a new footprint or wiring change is necessary, return to the [PCB design process](/guides/prompt-to-pcb), issue a new revision and repeat the affected tests. Keep the actual installed part in the lot record so later failures can be traced."
    ],
    [
      "How to check CPL coordinates and rotation",
      "A [component placement list](/glossary/cpl-pick-and-place), also called a pick-and-place or XY file, tells the machine where each component belongs. Include its designator, center coordinates, side and rotation. Document the coordinate origin, units, positive angle direction and how the bottom side is viewed. The zero angle in your design library can differ from the factory’s definition. Overlay the supplier’s interpreted positions on the top and bottom assembly drawings. Pick an asymmetric part near one corner first. If it appears at the opposite corner, investigate mirroring or origin settings before adjusting any individual angles."
    ],
    [
      "### First article orientation checks for diodes and QFNs",
      "Mark the diode cathode on the drawing and locate the corresponding package marking in the datasheet. For a quad flat no-lead package (QFN), compare the pin-one dot or chamfer with pad one using the specified top view. A drawing showing the underside can lead you to reverse the pin sequence. Check that connector openings face the accessible edge and that latches have room to move. When the preview is wrong, correct the library or documented export mapping and regenerate the files. Save the approved preview. A rotation corrected only in a supplier’s web interface can come back on the next order."
    ],
    [
      "Automated DFM and DFA checks before fabrication",
      "Design for manufacturing examines whether the factory can make the board. Design for assembly examines whether it can place and solder the components reliably. Begin with electrical rule checks on the schematic and design rule checks on the layout. Load the chosen process limits for trace spacing, hole size, copper around drilled holes and distance from the routed edge. Run the supplier’s [automated DFM checks](/blog/automated-dfm-checks) on the exported files too. Investigate every warning and save the rationale for exceptions. The [DFM and DFA glossary](/glossary/dfm-dfa) helps separate a copper clearance problem from a placement problem."
    ],
    [
      "### Where to put fiducials and test points",
      "Fiducials are exposed reference marks that a placement camera uses to align a board. Ask whether the assembler needs marks on individual boards, panel rails or both, and get its clearance requirements. Agree who creates the panel and where the breakaway tabs belong. A tab beside a flush connector can leave a rough edge that prevents the board from sliding into its case. Reserve accessible ground, input, regulated supply, reset and programming pads. Put them on one side where practical. Print the layout at full size and try reaching each location with a probe while the board rests on a flat surface."
    ],
    [
      "Choosing JLCPCB, PCBWay, Seeed Fusion or MacroFab",
      "Start with the [PCB fab capabilities matrix](/charts/pcb-fab-capabilities-matrix) to filter out processes that cannot meet your design rules. JLCPCB is convenient when its library matches most placements and you want to inspect feeder charges. Request a PCBWay assembly review if you need a mix of supplied parts and hand installation. Ask Seeed Fusion for a comparable PCB assembly quote including any specified functional test. With MacroFab, examine the uploaded design and component matches and request pricing for repeat quantities. Use the [JLCPCB versus PCBWay comparison](/compare/jlcpcb-vs-pcbway) to prepare identical requests. Require each response to identify omitted parts, testing, shipping origin and delivery assumptions."
    ],
    [
      "### Quoting brackets and cases with SendCutSend and Xometry",
      "For a flat mounting plate, export a correctly scaled cutting profile and request material, thickness and finish from SendCutSend. For a bent bracket, check bend radius and minimum flange length before locating holes. Use Xometry to compare a machined enclosure with a sheet metal option when pockets, threads or tight dimensions drive the decision. Supply a drawing for dimensions that affect fit. Check the combined variation in board edge, mounting hole and enclosure opening. If a plug barely clears a perfectly centered board, shift the board to both extremes allowed by the screws and try again before ordering a full batch."
    ],
    [
      "### How fab MCPs handle automated quoting",
      "A Model Context Protocol server can let an assistant call specific supplier or design tools. Check the [fab MCP directory](/fab-mcps) for supported operations, and use [Tool or Die /fab](/projects/toolordie--fab) to see which instant-quote shops run an official MCP server and distinguish a local file checker from a service that transmits design data. Ask for a comparison at five and one hundred units with the same finish, lead time and test coverage. Save the request, returned line items, currency and quote expiration. Verify that quantities mean assembled units rather than panels. Follow the [factory API permissions guide](/guides/fab-mcps-and-apis) and require separate approval for design uploads, substitutions and purchases. An estimated price cannot reserve stock or authorize a build."
    ],
    [
      "PCBA prototype costs and lead times for three builds",
      "For budgeting in US dollars, assume a small rectangular board around 50 by 50 mm, stocked parts, standard processing and one assembled side. Allow $50 to $200 total and one to three weeks for five simple two-layer boards using mostly Basic parts. For five four-layer boards with several Extended parts and a more expensive processor, model $150 to $500 and two to four weeks. For a hundred simple boards with $8 of parts each, try $1,200 to $2,500 and three to six weeks. These illustrative factory budgets start after approval and exclude transit, taxes, custom fixtures, engineering, enclosures and compliance. Replace them with dated quotes before committing funds."
    ],
    [
      "### How to read PCB assembly setup and stencil fees",
      "Consider an Economic assembly quote with $8.18 setup and a $1.53 stencil, using JLCPCB’s fee categories. Together those example charges add $4.86 per board at two units or $1.94 at five. You still pay for bare boards, parts, feeder loading and solder joints. Standard double-sided work has its own setup and stencil rates. Through-hole connectors may incur manual labor and per-joint charges. Compare the [fab estimator](/tools/fab-estimator) with the live order breakdown. For the hundred-board example, subtract $800 in components to see whether the remaining $400 to $1,700 covers fabrication, assembly, inspection and the test time you requested."
    ],
    [
      "How to release one manufacturing package per revision",
      "Create a manifest listing the revision, fitted variant, filenames, quantities and approval date. Include the fabrication and assembly drawings, plots, drills, BOM, placement data and agreed test instructions. Archive the exact upload with the supplier’s responses. Use the [JLCPCB ordering walkthrough](/blog/how-to-order-pcb-from-jlcpcb) to check layer interpretation and part matches before payment. Ask whether the supplier can hold the balance while you inspect one assembled board. Some small orders run together, so a first article hold may require a separate order. Resolve every factory question in writing and replace the entire release if a correction changes several files."
    ],
    [
      "### First article inspection and current-limited power-up",
      "Photograph both faces under good light. Compare markings, polarity and solder bridges against the drawings. With all power disconnected, measure resistance from each supply rail to ground. Capacitors can make the reading change, so investigate a persistent unexpected low value before connecting power. Use a current-limited bench supply at the intended input with other power sources disconnected. Set the limit from the predicted startup load and safe component ratings. Watch current and measure each rail before flashing. If the supply immediately limits or a rail is out of bounds, switch off and investigate. The [electronics calculators](/guides/electronics-fundamentals-and-calculators) can help estimate expected loads."
    ],
    [
      "### Writing a functional test that catches bad assemblies",
      "Give every measurement a probe location, operating condition, expected range and action on failure. For example, a 3.3 V rail with a specified five percent allowance spans 3.135 to 3.465 V. Check that all attached devices tolerate the chosen window and account for meter uncertainty near its boundaries. Record the unit serial number, firmware checksum, measured values and result for each interface. For the logger, disconnect USB, reconnect it and verify that a fresh temperature record reaches the host. A power light alone would miss a broken data connection. Quarantine failures and keep the original results alongside any repair and retest."
    ],
    [
      "EVT and DVT for a finished electronic product",
      "Engineering validation testing (EVT) asks whether the architecture meets key electrical and mechanical requirements. Measure the regulator during startup and compare the logger with a reference at several room conditions. Design validation testing (DVT) repeats the relevant work on the intended product with production materials, firmware and cables. Include connector wear, heat buildup and handling conditions from your requirements. For each test identify the sample, procedure, limit and evidence needed to pass. Size the build around variants, destructive tests and retained samples. The [EVT, DVT and PVT guide](/guides/evt-dvt-pvt) shows why the number of boards alone cannot establish readiness."
    ],
    [
      "### FCC and CE costs before production tooling",
      "Ask a qualified lab to identify the applicable US equipment authorization procedure and European requirements for the markets and configurations you intend to sell. For early budgeting, reserve $1,000 to $3,000 for a pre-compliance session and several thousand dollars more for formal lab work. A radio product covering multiple markets can require a five-figure budget. These are contingency examples. Obtain a scoped estimate including scheduling, reports and retests. Run emissions scans with the final cable and busiest operating modes while the enclosure can still change. A pre-scan grants no FCC authorization. For CE marking, complete applicable assessments, technical documentation and the EU declaration of conformity."
    ],
    [
      "### Designing a production test fixture for a small batch",
      "A simple fixture holds the board against spring contacts while a script loads firmware and measures the rails. Support the board near the contacts so pressure cannot bend it. Add a locating feature that prevents backward insertion. Check a known-good unit at the beginning of a shift and use a safe known fault, such as a disconnected test signal, to prove the station rejects failures. Time loading, programming, testing and unloading separately. If flashing takes most of the cycle, faster clamps will barely change throughput. Specify when to clean or replace worn contacts and how to distinguish a fixture fault from a board fault."
    ],
    [
      "PVT and contract manufacturing transfer",
      "Production validation testing (PVT) puts the intended operators, tools, fixtures and packing instructions through a build at the planned rate. Give the CM a known-good unit, fixture drawings, programming image, test script and limits. Have a new operator demonstrate the fault check without coaching. If 94 of 100 units pass immediately, first-pass yield is 94 percent even if every other board passes after repair. Report retests separately. Trace a packed serial number back to its parts lot. Agree who can stop the line, approve substitutions and sign engineering changes. Repeat affected validation tests whenever a part or process changes."
    ],
    [
      "PCBA glossary for reading a factory quote",
      "A lot is a group of units built together under recorded conditions. A panel holds several boards together for processing before they are separated. A stencil controls where solder paste lands, while a feeder presents components to the placement machine. Reflow heats the paste to form solder joints. Automated optical inspection (AOI) checks visible features against a reference. Ask which defects the inspection covers, especially when a package hides its joints underneath. A nonrecurring engineering charge (NRE) pays for work such as developing a fixture. Ask whether it applies again when the board revision changes."
    ],
    ["Mill a carrier or send it out?", "If the question is whether two headers line up, a desktop mill such as the [Iterx A1](/products/iterx-a1) can cut isolation gaps around copper traces. Budget for blanks, cutters and setup. If the test depends on plated holes, solder mask or repeatable assembly across a batch, send the design to a board house and inspect its fabrication preview."],
  ],
  faq: [
    [
      "Can I order bare PCBs and assemble them myself?",
      "Yes. Hand assembly is practical for accessible parts and small quantities. Include the cost of tools, paste, inspection and the time needed to diagnose soldering faults when comparing quotes."
    ],
    [
      "Does turnkey PCB assembly include firmware?",
      "Only when the quote specifies programming. Supply an approved image, version check and recovery procedure. Ask for a sample test record before assuming the factory verifies operation."
    ],
    [
      "Must the BOM and CPL have identical rows?",
      "One BOM row can cover many locations. Compare expanded fitted designators with machine placements and account separately for parts installed by hand, mechanical items and empty positions."
    ],
    [
      "What should stop a pilot run?",
      "Pause for incorrect orientation, unexplained current draw, repeated programming failures or an unauthorized part. Identify affected serial numbers and repeat first article inspection after correcting the cause."
    ],
    [
      "When does a test fixture pay for itself?",
      "Compare its cost with labor saved per unit and the consequences of missed faults. A $300 fixture saving $3 per test recovers its construction cost after 100 tests, before maintenance."
    ],
    [
      "Can I combine EVT, DVT and PVT on a short run?",
      "You can share samples where the tests allow it. Keep separate decisions about engineering performance, the finished product and factory repeatability. Avoid using a modified engineering sample as evidence for an unchanged production design."
    ],
    [
      "How do I reorder the same PCBA months later?",
      "Retrieve the approved package and compare stock, assembly mappings and process options with the prior lot. Ask for a written list of changes and inspect a new first article when any material difference appears."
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
