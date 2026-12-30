import type { Resource, Source } from "./resources";

const fees: Source = ["JLCPCB assembly cost breakdown", "https://jlcpcb.com/help/article/pcb-assembly-price"];
const gates: Source = ["Instrumental stage gates and build quantities", "https://www.instrumental.com/build-better-handbook/evt-dvt-pvt"];
const parts: Source = ["JLCPCB BOM format", "https://jlcpcb.com/help/article/bill-of-materials-for-pcb-assembly"];
const base = { section: "guides", art: "layers", checkedOn: null, link: "/guides/prompt-to-hardware-prototype" };

export const hardware: Resource[] = [
  {
    ...base,
    slug: "evt-dvt-pvt",
    title: "EVT, DVT and PVT explained from prototype to production",
    answer: "Engineering Validation Test (EVT) proves the design can work. Design Validation Test (DVT) checks the intended product against its requirements. Production Validation Test (PVT) checks whether the factory can repeat the build at the agreed rate and quality.",
    referenceTitle: "How do EVT, DVT and PVT differ?",
    headers: ["Stage", "Example units (Instrumental)", "Enclosure", "Test focus", "Exit criteria"],
    rows: [
      ["Proof of concept (POC)", "Up to 10", "Open bench or 3D print", "Riskiest function", "Repeatable demonstration"],
      ["EVT", "100–1,000", "Intended material and process, possibly soft tooling", "Electrical bring-up, heat and fit", "One viable architecture meets key limits"],
      ["DVT", "300–2,000", "Production material and hard injection mold for molded cases", "Reliability, emissions and safety", "Requirements verified on frozen design"],
      ["PVT", "1,000–20,000", "Production tooling and line", "Yield, station time and quality assurance", "Line meets agreed limits at rate"],
      ["Mass production (MP)", "Demand-driven", "Released tooling", "Lot variation and returns", "Each lot meets release criteria"],
    ],
    notes: [
      ["How many units does a small team need?", "The quantities follow Instrumental’s consumer hardware examples. They are neither quotas nor statistical proof. A [first run of two to five boards](/guides/prototype-to-manufacturing) can answer engineering questions. List the variants, destructive tests, lots and retained samples before sizing validation builds. For a short run, keep separate sign-offs even if the same people own all three."],
      ["What is EVT?", "Engineering Validation Test brings function and form together. Does the circuit still work inside the intended package? A proof of concept can leave the power supply on the bench. EVT needs the intended power path and a representative load. Use the [prompt-to-prototype plan](/guides/prompt-to-hardware-prototype) to define a measurable failure. For a logger that resets during radio transmission, capture the rail at the module during the burst. Compare against the datasheet minimum. Change one variable, regenerate the board and case from code-first EDA and CAD, run [automated checks](/blog/automated-dfm-checks) and order quick-turn assemblies. Save before and after traces."],
      ["What is DVT?", "Design Validation Test asks whether a single production-intent configuration meets the written requirements. If the team is still choosing between two power circuits, resolve that in EVT first. Freeze the [part list and alternates](/guides/electronics-bom-and-component-sourcing), firmware and housing. Measure a complete duty cycle against the [battery-life estimate](/tools/battery-life-calculator). Repeat after temperature exposure, connector cycling and the drop conditions in the requirements. Record the sample ID, limit, result and disposition. A new resin or antenna location can invalidate earlier results."],
      ["Plan compliance before tooling", "Identify target markets and applicable rules with a qualified lab. Run emissions pre-scans with final cables, active radios and worst-case operating modes. Leave time for fixes. A pre-scan cannot grant FCC authorization or establish EU conformity. Determine the applicable FCC procedure and complete the assessments, technical documentation and declaration required for CE marking where applicable."],
      ["What is PVT?", "Production Validation Test shifts attention to the line. Can a different operator build and test the same released unit without help from the designer? Run production operators, fixtures, packaging and work instructions at the planned rate. Divide units passing on the first attempt by all units entering test. Track retests separately so a worn fixture cannot hide behind final yield. Verify a seeded fault is rejected, trace a packed serial number back to its lot and hold shipment if a critical defect is unresolved."],
      ["What must change hands at each gate?", "Use this suggested handoff checklist alongside Instrumental’s stage definitions. Put the revision on every report. A passing result for an older board is useful only if you can explain why the change leaves that result intact."],
      ["Worked example: a pocket data logger", "Illustrative only. A small team wants a logger that saves each reading while it transmits. The same missing record can point to a circuit fault, a case change or a test fixture. Here is how the team could tell them apart."],
      ["Which failures send a build back?", "Reproduce the failure on a known-good station and swap one variable at a time. If it follows the fixture, isolate affected units, repair the station and repeat the line trial. If it follows a changed lid, reopen fit validation. If even an open board loses power, return to EVT. Record the cause, affected serials and repeat tests before signing off. Keep the [editable prototype files](/blog/what-is-vibe-manufacturing) with the change record."],
    ],
    noteTables: {
      "What must change hands at each gate?": {
        headers: ["Gate", "Inputs and files", "Test", "Evidence", "Exit criteria"],
        rows: [
          ["POC", "Use case and sketch", "Try the least certain function", "Demo log with conditions", "Repeat the function on demand"],
          ["EVT", "Schematic, layout, draft BOM and firmware", "Bring up interfaces under load", "Traces and issue log by board revision", "One architecture meets engineering limits"],
          ["DVT", "Frozen drawings, BOM, firmware and requirements", "Exercise complete units against each requirement", "Sample results and applicable lab reports", "Every requirement has an accepted result"],
          ["PVT", "Released files, fixture program and work instructions", "Run the line at planned rate", "First-pass yield, station times and defect log", "Meet agreed rate and quality limits with traceable units"],
        ],
      },
      "Worked example: a pocket data logger": {
        headers: ["Build", "Observation", "Decision"],
        rows: [
          ["POC", "A development board saves a numbered sequence on bench power.", "Compare saved and sent sequence numbers before laying out a board."],
          ["EVT", "The first compact board resets during transmit. The supply trace dips below the module limit.", "Revise the power path. Repeat the burst test and compare the saved sequence before freezing the circuit."],
          ["DVT", "Closing the lid strains the battery lead. A handling test interrupts logging.", "Change the cable channel. Repeat the closed-case handling and logging checks on the revised housing."],
          ["PVT", "One station reports gaps on units that pass elsewhere. The fault follows its contact probe.", "Hold that station’s output. Replace the probe, retest the lot and confirm first-pass yield at speed."],
        ],
      },
    },
    faq: [
      ["What does EVT DVT PVT mean?", "Instrumental uses Engineering Validation Test, Design Validation Test and Production Validation Test for three hardware build stages."],
      ["What is the difference between EVT, DVT and PVT?", "EVT selects a working design. DVT checks the chosen configuration against requirements. PVT checks whether the production line can repeatedly deliver it at the required rate and quality."],
      ["Are DVT and EVT the same?", "No. EVT can compare design options. DVT needs a stable configuration so the results apply to the product you intend to ship."],
      ["What does PVT stand for in manufacturing?", "PVT stands for Production Validation Test. The pilot uses the intended production process, including its operators, tools and test stations."],
      ["Can a firmware fix reopen DVT?", "Yes. A change to radio duty cycle can affect heat, emissions and run time. Record the affected requirements and repeat those tests before releasing the image."]],
    sources: [gates, ["FCC equipment authorization", "https://www.fcc.gov/oet/ea/rfdevice"], ["EU CE marking", "https://europa.eu/youreurope/business/product-requirements/labels-markings/ce-marking/index_en.htm"]],
  },
  {
    ...base,
    slug: "electronics-bom-and-component-sourcing",
    title: "JLCPCB parts library and KiCad electronics BOM guide",
    answer: "An electronics bill of materials ties each board position to a purchasable part. Keep the engineering identity separate from the supplier SKU so that a stock change cannot silently change the circuit.",
    referenceTitle: "What belongs in an electronics bill of materials?",
    stepsTitle: "How do I find a JLCPCB part and use it in KiCad?",
    steps: [
      "Start with the manufacturer part number (MPN), including its suffix. Paste it into the JLCPCB parts library search. If you only know the value, narrow the candidates by package and rating first.",
      "Open the candidate and compare its manufacturer, full code and package with the datasheet. Copy the JLCPCB part number (C-number) into a separate field. Save the date of the stock check.",
      "In KiCad, use an existing symbol and matching footprint or follow CDFER’s community library instructions linked below. Add its repository in Plugin and Content Manager, save, select the JLCPCB KiCad Library, install and apply pending changes.",
      "Place the symbol and check pin numbers against the footprint pads and datasheet drawing. Record the MPN and C-number on the schematic symbol. If the community library lacks the part, keep a verified local mapping.",
      "Export the fitted BOM and board position file from the same revision. Compare each reference in the assembly preview with the board drawing before approving placement.",
    ],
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
      ["Worked example: reconcile a BOM with a CPL", "Illustrative design only. Two resistors share a footprint, but the second is optional. The component placement list (CPL) tells the machine where each fitted item goes. Expand grouped designators before comparing files. The labels below stand in for approved parts."],
      ["Reconcile the three files", "Export a master BOM from the schematic. Split fitted and DNP rows before grouping. If R1 and R2 share a value but R2 is optional, five boards with R2 omitted need five resistors before attrition. Compare fitted references against the CPL and record hand-installed exceptions. Keep the master even when the assembler needs fewer columns. For the example above, expect R1 and C1 exactly once each. A CPL containing R1 and R2 has the right count but omits C1 and places a part you excluded. Regenerate it, then inspect Mid X, Mid Y, layer and rotation against the board preview. See the [MPN guide](/glossary/mpn) and [pre-fab checks](/blog/automated-dfm-checks)."],
      ["JLCPCB Basic versus Extended", "Search the JLCPCB parts library by full MPN. Basic parts use the regular feeder selection on Economic assembly. Extended parts can require separate loading. At the published Economic rate of $3.07 per charged Extended load, four different loads add $12.28 across the order, even on a tiny run. Standard lists $1.53 for Basic or Extended loading. Confirm classification and fees on the current quote. Community tools such as jlcparts help narrow the list. Recheck stock at the factory."],
      ["LCSC versus DigiKey and Mouser", "Use LCSC to identify C-numbers and compare catalog stock with assembly availability. Distributor inventory does not reserve factory stock. DigiKey and Mouser are useful for bench quantities, alternative packaging and second-source checks. Compare delivered cost at the required quantity, including minimums, cut tape, freight and the time to consign parts."],
      ["How do I start with the DigiKey API?", "Use the Product Information V4 ProductSearch documentation below. First open ProductDetails and switch to sandbox mode. Use an authorized application with the documented OAuth flow. Make a read-only GET lookup with a known DigiKey part number. Compare the returned manufacturer and ordering code with one approved row before processing a whole file. Keep the original row unchanged if the suffix differs or the result is ambiguous. Sandbox data is for testing the integration. Repeat the lookup in production with authorized access before relying on availability."],
      ["Which API can answer the question?", "Query the DigiKey API or Mouser Search API for exact manufacturer matches, available quantities and price breaks under your account terms. Nexar offers cross-distributor supply data associated with Octopart. An Octopart alternative for a short approved list is to query distributors directly. For LCSC API workflows, verify authorized access and fields first. Use dated catalog exports where access is unavailable. Check [fab API permissions](/guides/fab-mcps-and-apis) before connecting [MCP servers](/fab-mcps)."],
      ["Choose BOM management software", "Try this test before migrating. Can a teammate reconstruct the exact parts fitted to the last [validation build](/guides/evt-dvt-pvt) after a supplier change? A KiCad BOM plugin can export repeatable assembly columns. PartsBox links projects with inventory and purchasing. InvenTree supports self-hosted stock and build records. Keep supplier responses with currency, region, packaging and retrieval time so tomorrow’s build can explain today’s choice."],
      ["Give an AI BOM generator a read-only job", "Join on manufacturer and exact MPN. Multiply fitted quantity by board count, add the assembler’s requested overage and flag shortages, stale prices and unknown lifecycle fields. Escalate NRND (not recommended for new designs) and obsolete parts. A pin-compatible regulator can still require different output capacitance. Check stability, thermal limits, package and behavior on a board before approving an alternate for the [manufacturing release](/guides/prototype-to-manufacturing)."],
    ],
    noteTables: {
      "Worked example: reconcile a BOM with a CPL": {
        headers: ["Master BOM", "Example part", "Fitted per board", "CPL reference"],
        rows: [
          ["R1", "Resistor A", "1", "R1"],
          ["R2", "Resistor A, DNP", "0", "Omit"],
          ["C1", "Capacitor B", "1", "C1"],
        ],
      },
      "Choose BOM management software": {
        headers: ["Approach", "Best fit", "What to watch"],
        rows: [
          ["Spreadsheet", "One editor reviewing a small parts list", "Archive an approved copy so a live edit cannot rewrite a past build."],
          ["Version-controlled CSV", "A team reviewing BOM changes alongside board revisions", "Sort by reference for readable diffs. Track stock separately."],
          ["InvenTree (open source)", "Shared part, stock and build records", "Assign someone to record stock movements and reconcile counts."],
          ["Part-DB (open source)", "Importing KiCad BOMs and checking how many sets the available parts can cover", "Review imported part matches before withdrawing stock."],
        ],
      },
    },
    faq: [
      ["What is an electronics BOM?", "An electronics bill of materials lists the parts needed for a board revision. Designators connect each row to the schematic and footprint. Quantities depend on which positions are fitted."],
      ["How do I find a part in the JLCPCB parts library?", "Search by full MPN or C-number. Confirm the manufacturer, package and suffix before recording the assembly code. Recheck stock before release."],
      ["Can I use JLCPCB parts in KiCad?", "Yes. Match a KiCad symbol and footprint to the exact part or start with CDFER’s community library. Verify pin mapping and carry the supplier code into the BOM."],
      ["How do I access DigiKey product data?", "DigiKey documents both two-legged and three-legged OAuth for ProductDetails. Use the sandbox with an authorized application to test a lookup before using production data."],
      ["When do I need BOM management software?", "Move beyond a shared file when several builds draw from the same stock or when tracing a substitution requires searching old messages. Test the workflow on one released assembly first."],
      ["When should sourcing start?", "Check scarce parts during the design phase, before routing. Refresh availability when freezing the BOM and again before committing the order."]],
    sources: [parts, fees,
      ["JLCPCB placement file fields", "https://jlcpcb.com/help/article/pick-place-file-for-pcb-assembly"],
      ["CDFER community KiCad library and installation", "https://github.com/CDFER/JLCPCB-Kicad-Library"],
      ["DigiKey ProductSearch V4 operations", "https://developer.digikey.com/products/product-information-v4/productsearch"],
      ["DigiKey ProductDetails and sandbox", "https://developer.digikey.com/products/product-information-v4/productsearch/productdetails"],
      ["Part-DB project and BOM features", "https://github.com/Part-DB/Part-DB-server"], ["JLCPCB parts library", "https://jlcpcb.com/parts"], ["jlcparts community index", "https://github.com/yaqwsx/jlcparts"], ["DigiKey developer portal", "https://developer.digikey.com/"], ["Mouser Search API", "https://www.mouser.com/api-search/"], ["Nexar", "https://nexar.com/"], ["PartsBox", "https://partsbox.com/"], ["InvenTree", "https://inventree.org/"]],
  },
];
