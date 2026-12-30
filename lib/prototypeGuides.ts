import type { Resource, Source } from "./resources";

const fees: Source = ["JLCPCB assembly cost breakdown", "https://jlcpcb.com/help/article/pcb-assembly-price"];
const gates: Source = ["Instrumental stage gates and build quantities", "https://www.instrumental.com/build-better-handbook/evt-dvt-pvt"];
const parts: Source = ["JLCPCB BOM format", "https://jlcpcb.com/help/article/bill-of-materials-for-pcb-assembly"];
const base = { section: "guides", art: "layers", checkedOn: null, link: "/guides/prompt-to-hardware-prototype" };

export const hardware: Resource[] = [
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
