import type { Resource, Source } from "./resources";

const fees: Source = ["JLCPCB assembly cost breakdown", "https://jlcpcb.com/help/article/pcb-assembly-price"];
const gates: Source = ["Instrumental stage gates and build quantities", "https://www.instrumental.com/build-better-handbook/evt-dvt-pvt"];
const placement: Source = ["JLCPCB placement format", "https://jlcpcb.com/help/article/pick-place-file-for-pcb-assembly"];
const parts: Source = ["JLCPCB BOM format", "https://jlcpcb.com/help/article/bill-of-materials-for-pcb-assembly"];
const base = { section: "guides", art: "layers", checkedOn: null, link: "/guides/prompt-to-hardware-prototype" };

export const hardware: Resource[] = [
  {
    ...base,
    slug: "prompt-to-hardware-prototype",
    title: "Prompt to hardware prototype: build a USB logger",
    answer: "Turn a prompt into one observable test. For a USB logger, prove that readings resume after unplugging, then design the board and case around the working circuit. Repeat the test on the assembled prototype.",
    link: "/guides/prototype-to-manufacturing",
    headers: ["Stage", "Inputs", "Output artifacts", "Typical tools", "Cost and lead time", "Human gate"],
    rows: [
      ["1. Prove the idea", "Use case", "Spec, wiring, test log", "Dev kit", "$15–60, 1–3 days", "Repeat cold boot"],
      ["2. Design the board", "Pin map", "Schematic, PCB, STEP", "KiCad, atopile", "$0 software with KiCad, 2–5 days", "Trace supply and signals"],
      ["3. Fit the case", "STEP, cable", "CAD, STL, coupon", "build123d", "$1–10 filament, 1–2 days", "Seat actual plug"],
      ["4. Source parts", "BOM, quantity", "Stock snapshot, alternates", "DigiKey, LCSC", "$5–25 parts per board, 1–2 days to review", "Approve exact suffixes"],
      ["5. Release files", "Fab rules", "Reports, Gerbers, drills, CPL", "KiBot, fab viewer", "$0 local checks, hours to 2 days", "Inspect plotted layers"],
      ["6. Assemble and ship", "Signed release", "Tested units, serial log", "PCBA shop, fixture", "$50–200 for a pilot order, 1–3 weeks", "Pass acceptance tests"],
    ],
    notes: [
      ["What the estimates cover", "To compare [AI hardware design tools](/vibe-manufacturing), give each the same brief and count the missing dimensions. Include time spent resolving them in your electronics prototyping budget. These are planning allowances for a simple two-layer USB sensor board, two to five prototypes, stocked parts and an existing printer. The pilot allowance includes parts. Exclude engineering labor, freight, tax, tooling and certification. Replace each allowance with a dated quote and add transit, lab time and another board spin separately. The [vibe manufacturing introduction](/blog/what-is-vibe-manufacturing) explains the idea behind the workflow."],
      ["1. Turn the prompt into a bench test", "Try this prompt. Design a USB-powered room logger that reports temperature once a minute and resumes after unplugging. Return a power budget, pin map and test plan. Flag missing specifications. Choose a [development board](/products), check its [platform](/platforms) and [flash firmware](/flash). Record a disconnect and reconnect. If the host must reopen the serial port manually, decide whether that meets the requirement before copying the circuit."],
      ["2. Turn the working wires into copper", "Freeze the port position and mounting holes first. Express connectivity in atopile or tscircuit using [code-first EDA](/guides/code-first-eda). A KiCad MCP bridge can expose editor operations to an agent. Flux supports assisted schematic work and Quilter can propose layouts. Compare [AI PCB tools](/blog/ai-pcb-design-tools) by reviewing the same connector in each. Follow the [prompt-to-PCB walkthrough](/guides/prompt-to-pcb) and check pin one against the mating view. Keep the sensor away from regulator heat."],
      ["3. Print the wall that could fail", "Import the board STEP into Zoo (KittyCAD), CadQuery or [build123d](/guides/build123d). Use [text-to-CAD](/blog/text-to-cad) for the first shape. Measure the plug overmold and print the port wall with one mounting boss. A plug can touch the wall before its contacts engage. Test the thickest cable, then choose [snap-fits](/guides/snap-fit-3d-printing) or size [heat-set inserts](/tools/heat-set-insert-calculator) for repeated access."],
      ["4. Check availability before freezing footprints", "Attach the full [manufacturer part number](/glossary/mpn) to each fitted line. Compare JLCPCB Basic and Extended status with LCSC, DigiKey and Mouser stock. Ask an agent to flag missing quantities and changed lead times. Have an engineer check the pinout and accuracy of any alternate sensor against the [sourcing checklist](/guides/electronics-bom-and-component-sourcing)."],
      ["5. Quote the exact revision you inspected", "Run [ERC, DRC and factory checks](/blog/automated-dfm-checks) with the selected stackup. Export Gerbers, drills, BOM and component placement list (CPL) together. Compare the [fab estimate](/tools/fab-estimator) with a supplier quote at the same quantity and copper weight. Check [factory API permissions](/guides/fab-mcps-and-apis) before using a [fab MCP](/fab-mcps). Review uploads, substitutions and payment separately."],
      ["6. Ship a traceable prototype", "Use the [JLCPCB order walkthrough](/blog/how-to-order-pcb-from-jlcpcb) or another assembler. Check for shorts before applying current-limited power. Repeat the logger test with the lid closed and compare readings with a reference thermometer after warm-up. Log the serial number, board revision, firmware and result. Pack the tested cable, instructions and recovery steps. Confirm destination and carrier requirements before dispatch. For saleable units, plan the [manufacturing handoff](/guides/prototype-to-manufacturing) and [EVT, DVT and PVT builds](/guides/evt-dvt-pvt)."],
    ],
    faq: [
      ["What does vibe manufacturing change?", "You can ask a model to revise a schematic, case and parts list together. Review the changes against the same physical test after every revision."],
      ["What should a hardware startup prove first?", "Choose the uncertainty that could kill the product. For a pocket logger that might be cable access or battery runtime. Build only enough to measure it."],
      ["Can AI take a prompt straight to a product?", "It can draft files and compare revisions. A real cable, powered board and measured sensor reading are needed to prove this design."],
      ["When can I skip a custom PCB?", "Keep the dev board if it meets the size, power, mounting and supply requirements. Test the assembled enclosure and document the exact board revision."],
      ["What should I save after a failed spin?", "Keep the failing unit, test conditions and original exports. Tie the fix to a repeatable test and run it again on the next revision."],
    ],
    sources: [fees, placement, gates, ["KiCad CLI checks and exports", "https://docs.kicad.org/9.0/en/cli/cli.html"], ["Seeed KiCad MCP server", "https://github.com/Seeed-Studio/kicad-mcp-server"]],
  },
  {
    ...base,
    slug: "prototype-to-manufacturing",
    title: "Prototype to manufacturing: your first PCBA run",
    answer: "A printed circuit board assembly (PCBA) is a board with parts installed. For the first run, give the assembler enough information to build the board and a second person enough information to reject a bad one.",
    headers: ["Build", "Example quantity", "Who does the work", "Evidence to keep"],
    rows: [
      ["Proof of concept", "1", "Bench team with dev boards and breadboard", "Wiring, firmware and expected readings"],
      ["First PCBA prototype", "2–5", "JLCPCB, PCBWay or Seeed Fusion", "First article photos and bring-up log"],
      ["Small-batch turnkey assembly", "10–250", "MacroFab, JLCPCB, PCBWay or Elecrow", "Approved BOM, fixture results and rework log"],
      ["Repeat builds", "Forecast by lot", "Contract manufacturer (CM)", "Controlled release and process limits"],
    ],
    notes: [
      ["Decide what the assembler owns", "These are example lot sizes. Confirm minimums and test coverage with each shop. In turnkey PCB assembly the supplier procures the agreed parts and assembles the boards. With consignment you supply components and agree on spare quantities and unused reels. Ask who programs, tests and packs each unit. Start with the [prototype playbook](/guides/prompt-to-hardware-prototype) and compare [JLCPCB and PCBWay](/compare/jlcpcb-vs-pcbway)."],
      ["Release one folder per revision", "Put a revision and variant on the manifest. Include [Gerbers](/glossary/gerbers) plus plated and non-plated drills, outline and fabrication drawing, or ODB++ if accepted. Specify stackup, finish, thickness, copper and controlled impedances. Export the [BOM with MPNs and approved alternates](/guides/electronics-bom-and-component-sourcing). Mark every unpopulated position on top and bottom assembly drawings."],
      ["Catch a rotated part before reflow", "Supply a [CPL or XY centroid file](/glossary/cpl-pick-and-place) with designator, center X/Y, side and rotation. Document units, origin, angle direction and bottom-side viewing convention. Overlay the supplier preview on the assembly drawing. Match pin one, diode cathodes and connector openings. Stop if a part points inward. Correct the library mapping and regenerate the release."],
      ["Read the quote line by line", "Bare boards depend on area, layer count and process. Stencil and surface-mount setup spread across the lot. JLCPCB lists Economic setup at $8.18 and stencil at $1.53. Those two lines alone are about $4.86 per board at two units or $1.94 at five. Add Extended feeder loads, components and solder joints. Standard double-sided assembly has separate higher setup and stencil rates. Through-hole hand soldering can add labor and per-joint charges. Recheck current rates and freight alongside the [fab estimator](/tools/fab-estimator)."],
      ["Write the test before placing the order", "After [pre-fab checks](/blog/automated-dfm-checks), follow the [order walkthrough](/blog/how-to-order-pcb-from-jlcpcb). Reserve one untouched board for comparison. Inspect polarity, measure unpowered rail resistance, set the supply limit from the design and check rails before flashing. Record expected voltage windows, probe locations, firmware checksum and pass criteria for every interface. Quarantine failures by serial number."],
      ["Check substitutes against the design", "Match each electronics bill of materials line to a full manufacturer number in the JLCPCB parts library. If the package or pin order changes, return to [PCB design](/guides/prompt-to-pcb). Run [automated DFM checks](/blog/automated-dfm-checks) again after the change. Use [fab MCPs](/fab-mcps) to retrieve quotes and keep order approval separate."],
      ["Transfer the process to a CM", "Send a known-good unit, fixture drawings, programming image and test script with the release. Have a new operator run it against a known fault. Agree on first-pass yield, failure reporting, substitution approval and who signs engineering changes. Repeat affected [validation gates](/guides/evt-dvt-pvt) after changes to parts or process."],
    ],
    faq: [
      ["What is turnkey PCB assembly?", "The assembler sources the agreed parts and builds the board. Confirm who handles substitutions, programming and functional test in the quote."],
      ["Must the BOM and CPL have identical rows?", "One BOM line can cover many designators. Expand it and compare fitted references against placement data, accounting for hand-installed parts."],
      ["How do EVT, DVT and PVT differ?", "Engineering validation checks function. Design validation checks the finished design against requirements. Production validation checks whether the line can repeat the build."],
      ["What should stop a pilot run?", "Pause on a wrong component orientation, unexpected current draw or failed programming step. Quarantine affected serial numbers and repeat the first article after correction."],
      ["When does low-volume hardware manufacturing need a fixture?", "Time the manual test and count missed faults. A fixture earns its place when it reduces repeated probing or makes a critical check reproducible across operators."]],
    sources: [fees, parts, placement, ["PCBWay assembly", "https://www.pcbway.com/pcb-assembly.html"], ["MacroFab", "https://www.macrofab.com/"]],
  },
  {
    ...base,
    slug: "evt-dvt-pvt",
    title: "EVT, DVT, and PVT Explained: Hardware Validation Stages from Prototype to Shipped Product",
    answer: "Engineering Validation Test (EVT) proves the design can work. Design Validation Test (DVT) checks the intended product against its requirements. Production Validation Test (PVT) checks whether the factory can repeat the build at the agreed rate and quality.",
    headers: ["Stage", "Typical units", "Enclosure", "Test focus", "Exit criteria"],
    rows: [
      ["Proof of concept (POC)", "Up to 10", "Open bench or 3D print", "Riskiest function", "Repeatable demonstration"],
      ["EVT", "100–1,000", "CNC, soft tooling or early molded parts", "Electrical bring-up, heat and fit", "One viable architecture meets key limits"],
      ["DVT", "300–2,000", "Production material and hard injection mold for molded cases", "Reliability, emissions and safety", "Requirements verified on frozen design"],
      ["PVT", "1,000–20,000", "Production tooling and line", "Yield, station time and quality assurance", "Line meets agreed limits at rate"],
      ["Mass production (MP)", "Demand-driven", "Released tooling", "Lot variation and returns", "Each lot meets release criteria"],
    ],
    notes: [
      ["How many units does a small team need?", "The quantities follow Instrumental’s consumer hardware examples. They are neither quotas nor statistical proof. A [first run of two to five boards](/guides/prototype-to-manufacturing) can answer engineering questions. List the variants, destructive tests, lots and retained samples before sizing validation builds. For a short run, keep separate sign-offs even if the same people own all three."],
      ["POC to EVT: isolate the uncertainty", "Use the [prompt-to-prototype plan](/guides/prompt-to-hardware-prototype) to define a measurable failure. For a logger that resets during radio transmission, capture the rail at the module during the burst. Compare against the datasheet minimum. Change one variable, regenerate the board and case from code-first EDA and CAD, run [automated checks](/blog/automated-dfm-checks) and order quick-turn assemblies. Save before and after traces."],
      ["DVT: test the closed product", "Freeze the [part list and alternates](/guides/electronics-bom-and-component-sourcing), firmware and housing. Measure a complete duty cycle against the [battery-life estimate](/tools/battery-life-calculator). Repeat after temperature exposure, connector cycling and the drop conditions in the requirements. Record the sample ID, limit, result and disposition. A new resin or antenna location can invalidate earlier results."],
      ["Plan compliance before tooling", "Identify target markets and applicable rules with a qualified lab. Run emissions pre-scans with final cables, active radios and worst-case operating modes. Leave time for fixes. A pre-scan cannot grant FCC authorization or establish EU conformity. Determine the applicable FCC procedure and complete the assessments, technical documentation and declaration required for CE marking where applicable."],
      ["PVT to MP: follow a failure down the line", "Run production operators, fixtures, packaging and work instructions at the planned rate. Divide units passing on the first attempt by all units entering test. Track retests separately so a worn fixture cannot hide behind final yield. Verify a seeded fault is rejected, trace a packed serial number back to its lot and hold shipment if a critical defect is unresolved."],
    ],
    faq: [["Can a firmware fix reopen DVT?", "Yes. A change to radio duty cycle can affect heat, emissions and run time. Record the affected requirements and repeat those tests before releasing the image."]],
    sources: [gates, ["FCC equipment authorization", "https://www.fcc.gov/oet/ea/rfdevice"], ["EU CE marking", "https://europa.eu/youreurope/business/product-requirements/labels-markings/ce-marking/index_en.htm"]],
  },
  {
    ...base,
    slug: "electronics-bom-and-component-sourcing",
    title: "Electronics Bill of Materials (BOM) and Component Sourcing: MPNs, JLCPCB Parts, and APIs",
    answer: "An electronics bill of materials ties each board position to a purchasable part. Keep the engineering identity separate from the supplier SKU so that a stock change cannot silently change the circuit.",
    headers: ["BOM field", "What to record", "Release check"],
    rows: [
      ["Designator", "R1, R2", "Each reference appears once"],
      ["Manufacturer and MPN", "Maker and full ordering code", "Match suffix to datasheet"],
      ["Description or value", "10 kΩ, 1%, 0.1 W", "Include critical ratings"],
      ["Footprint or package", "0603 imperial, 1608 metric", "Compare land pattern and height"],
      ["Qty", "2 per board", "Count fitted references by variant"],
      ["DNP", "Do not populate flag", "Exclude from placement and purchase"],
      ["Approved alternates", "Reviewed MPNs and revision", "Require sign-off for changes"],
      ["Distributor SKU", "Vendor code or LCSC C-number", "Resolve back to maker and MPN"],
    ],
    notes: [
      ["Reconcile the three files", "Export a master BOM from the schematic. Split fitted and DNP rows before grouping. If R1 and R2 share a value but R2 is optional, five boards with R2 omitted need five resistors before attrition. Compare fitted references against the CPL and record hand-installed exceptions. Keep the master even when the assembler needs fewer columns. See the [MPN guide](/glossary/mpn) and [pre-fab checks](/blog/automated-dfm-checks)."],
      ["JLCPCB Basic versus Extended", "Search the JLCPCB parts library by full MPN. Basic parts use the regular feeder selection on Economic assembly. Extended parts can require separate loading. At the published Economic rate of $3.07 per charged Extended load, four different loads add $12.28 across the order, even on a tiny run. Standard lists $1.53 for Basic or Extended loading. Confirm classification and fees on the current quote. Community tools such as jlcparts help narrow the list. Recheck stock at the factory."],
      ["LCSC versus DigiKey and Mouser", "Use LCSC to identify C-numbers and compare catalog stock with assembly availability. Distributor inventory does not reserve factory stock. DigiKey and Mouser are useful for bench quantities, alternative packaging and second-source checks. Compare delivered cost at the required quantity, including minimums, cut tape, freight and the time to consign parts."],
      ["Which API can answer the question?", "Query the DigiKey API or Mouser Search API for exact manufacturer matches, available quantities and price breaks under your account terms. Nexar offers cross-distributor supply data associated with Octopart. An Octopart alternative for a short approved list is to query distributors directly. For LCSC API workflows, verify authorized access and fields first. Use dated catalog exports where access is unavailable. Check [fab API permissions](/guides/fab-mcps-and-apis) before connecting [MCP servers](/fab-mcps)."],
      ["Choose BOM management software", "A KiCad BOM plugin can export repeatable assembly columns. PartsBox links projects with inventory and purchasing. InvenTree supports self-hosted stock and build records. Keep supplier responses with currency, region, packaging and retrieval time so tomorrow’s build can explain today’s choice."],
      ["Give an AI BOM generator a read-only job", "Join on manufacturer and exact MPN. Multiply fitted quantity by board count, add the assembler’s requested overage and flag shortages, stale prices and unknown lifecycle fields. Escalate NRND (not recommended for new designs) and obsolete parts. A pin-compatible regulator can still require different output capacitance. Check stability, thermal limits, package and behavior on a board before approving an alternate for the [manufacturing release](/guides/prototype-to-manufacturing)."],
    ],
    faq: [["When should sourcing start?", "Check scarce parts during the design phase, before routing. Refresh availability when freezing the BOM and again before committing the order."]],
    sources: [parts, fees, ["JLCPCB parts library", "https://jlcpcb.com/parts"], ["jlcparts community index", "https://github.com/yaqwsx/jlcparts"], ["DigiKey developer portal", "https://developer.digikey.com/"], ["Mouser Search API", "https://www.mouser.com/api-search/"], ["Nexar", "https://nexar.com/"], ["PartsBox", "https://partsbox.com/"], ["InvenTree", "https://inventree.org/"]],
  },
];
