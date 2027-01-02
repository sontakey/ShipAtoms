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
    answer: "EVT, DVT and PVT are the three build stages between prototype and production. Engineering Validation Test (EVT) proves the design works. Design Validation Test (DVT) checks the final design against its requirements. Production Validation Test (PVT) checks that the factory can repeat it at the agreed rate and quality.",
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
      ["How many units does a small team need?", "These counts are Instrumental’s consumer examples, not quotas or statistical proof. A [first run of two to five boards](/guides/prototype-to-manufacturing) answers engineering questions. Size later builds from your variants, destructive tests, lots and retained samples, and keep three sign-offs even on a short run."],
      ["What is EVT?", "EVT checks that the circuit works in the real package, on the real power path, under a representative load.\n\nDefine a measurable failure with the [prompt-to-prototype plan](/guides/prompt-to-hardware-prototype). If a logger resets on transmit, scope the module rail during the burst against the datasheet minimum. Change one variable, regenerate board and case from code-first EDA and CAD, run [automated checks](/blog/automated-dfm-checks), reorder quick-turn assemblies and keep before and after traces."],
      ["What is DVT?", "DVT checks one frozen design against the written requirements, so settle design options in EVT. Freeze the [part list and alternates](/guides/electronics-bom-and-component-sourcing), firmware and housing.\n\nMeasure a full duty cycle against the [battery-life estimate](/tools/battery-life-calculator), then repeat after temperature, connector cycling and the required drops. Log sample ID, limit, result and disposition. A new resin or antenna spot can void earlier results."],
      ["Plan compliance before tooling", "Confirm markets and rules with a qualified lab. Pre-scan emissions with final cables, radios on and worst-case modes, leaving time for fixes. A pre-scan is not FCC authorization or EU conformity. Those need the right FCC procedure and, where CE marking applies, its assessments, technical file and declaration."],
      ["What is PVT?", "PVT tests the line. Can another operator build and test the released unit at the planned rate, with real fixtures, packaging and instructions, and no help from the designer?\n\nFirst-pass yield is first-try passes over all units tested. Track retests apart so a worn fixture can’t hide. Confirm a seeded fault fails and a packed serial traces to its lot. Hold shipment on any open critical defect."],
      ["What must change hands at each gate?", "Use this checklist with Instrumental’s stage definitions. Put the revision on every report. An older board’s pass counts only if you can explain why the change leaves it intact."],
      ["Worked example: a pocket data logger", "Illustrative only. A logger must save every reading while transmitting. A missing record could be the circuit, the case or a fixture. Here is how to tell which."],
      ["Which failures send a build back?", "Reproduce it on a known-good station, one variable at a time. If it follows the fixture, isolate those units, fix the station and rerun the line trial. If it follows a new lid, reopen fit validation. If an open board still loses power, go back to EVT. Log cause, serials and repeat tests with the [editable prototype files](/blog/what-is-vibe-manufacturing)."],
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
          ["POC", "A development board saves a numbered sequence on bench power.", "Compare saved and sent sequence numbers before board layout."],
          ["EVT", "The first compact board resets during transmit. The supply trace dips below the module limit.", "Revise the power path. Repeat the burst test and check the saved sequence before freezing the circuit."],
          ["DVT", "Closing the lid strains the battery lead. A handling test interrupts logging.", "Change the cable channel. Repeat closed-case handling and logging checks on the new housing."],
          ["PVT", "One station reports gaps on units that pass elsewhere. The fault follows its contact probe.", "Hold that station’s output. Replace the probe, retest the lot and confirm first-pass yield at speed."],
        ],
      },
    },
    faq: [
      ["What does EVT DVT PVT mean?", "EVT, DVT and PVT stand for Engineering, Design and Production Validation Test. Instrumental uses them for three hardware build stages."],
      ["What is the difference between EVT, DVT and PVT?", "EVT picks a working design. DVT checks that design against requirements. PVT checks that the line can build it repeatedly at the required rate and quality."],
      ["Are DVT and EVT the same?", "No. EVT can compare design options. DVT needs one frozen design so the results apply to the product you ship."],
      ["What does PVT stand for in manufacturing?", "Production Validation Test. The pilot run uses the real production process, with its operators, tools and test stations."],
      ["Can a firmware fix reopen DVT?", "Yes. A radio duty cycle change can affect heat, emissions and run time. List the affected requirements and repeat those tests before you release the image."]],
    sources: [gates, ["FCC equipment authorization", "https://www.fcc.gov/oet/ea/rfdevice"], ["EU CE marking", "https://europa.eu/youreurope/business/product-requirements/labels-markings/ce-marking/index_en.htm"]],
  },
  {
    ...base,
    slug: "electronics-bom-and-component-sourcing",
    title: "JLCPCB parts library and KiCad electronics BOM guide",
    answer: "An electronics bill of materials (BOM) ties each board position to a part you can buy. Electronic component sourcing starts here: keep the maker and MPN separate from the supplier SKU, so a stock change can’t silently change the circuit.",
    referenceTitle: "What belongs in an electronics bill of materials?",
    stepsTitle: "How do I find a JLCPCB part and use it in KiCad?",
    steps: [
      "Paste the full manufacturer part number (MPN), suffix included, into the JLCPCB parts library search. If you only know the value, filter by package and rating first.",
      "Check the candidate’s manufacturer, full code and package against the datasheet. Copy the JLCPCB part number (C-number) into its own field, with the date you checked stock.",
      "In KiCad, use an existing symbol and footprint, or install CDFER’s community library (linked below). Add its repository in Plugin and Content Manager, save, select the JLCPCB KiCad Library, install and apply pending changes.",
      "Place the symbol and check its pins against the footprint pads and datasheet drawing. Put the MPN and C-number on the symbol. If the library lacks the part, keep a verified local mapping.",
      "Export the fitted BOM and position file from the same revision. Check each reference in the assembly preview against the board drawing before you approve placement.",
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
      ["Worked example: reconcile a BOM with a CPL", "Illustrative only. R1 and R2 share a footprint, but R2 is optional. The component placement list (CPL) tells the machine where each fitted part goes. Expand grouped designators before comparing. The labels stand in for approved parts."],
      ["Reconcile the three files", "Split fitted and DNP rows in the master BOM from the schematic before grouping. Five boards without R2 need five resistors before attrition. Keep the master even if the assembler wants fewer columns.\n\nThe CPL here should hold R1 and C1 once each, plus any hand-installed parts you note. R1 and R2 is the right count with the wrong parts. Regenerate it, then check Mid X, Mid Y, layer and rotation in the board preview. See the [MPN guide](/glossary/mpn) and [pre-fab checks](/blog/automated-dfm-checks)."],
      ["JLCPCB Basic versus Extended", "Economic assembly keeps Basic parts on regular feeders. Extended parts can need separate loading at a published $3.07 per charged load, so four add $12.28 even on a tiny run. Standard lists $1.53 for Basic or Extended loading.\n\nSearch the JLCPCB parts library by full MPN, or narrow it with jlcparts. Confirm fees on your quote and recheck factory stock."],
      ["LCSC versus DigiKey and Mouser", "LCSC gives you C-numbers and catalog stock, but that stock isn’t reserved at the factory. Use DigiKey and Mouser for bench quantities, other packaging and second sources. Compare delivered cost at your quantity: minimums, cut tape, freight and consignment time."],
      ["How do I start with the DigiKey API?", "Follow the Product Information V4 ProductSearch docs below. Start in ProductDetails sandbox mode with an authorized app and the documented OAuth flow.\n\nRun a read-only GET on a known DigiKey part number and check maker and ordering code against one approved row. Leave a row unchanged if the suffix or match is unclear. The sandbox only tests the integration, so repeat in production before trusting stock."],
      ["Which API can answer the question?", "The DigiKey API and Mouser Search API return exact maker matches, stock and price breaks under your account terms. Nexar sells cross-distributor data tied to Octopart. For a short approved list, querying distributors directly is an Octopart alternative.\n\nFor LCSC, confirm API access first or use dated catalog exports. Check [fab API permissions](/guides/fab-mcps-and-apis) before connecting [MCP servers](/fab-mcps)."],
      ["Choose BOM management software", "Test first: after a supplier change, can a teammate list the exact parts on the last [validation build](/guides/evt-dvt-pvt)? A KiCad BOM plugin exports repeatable columns. PartsBox ties projects to inventory and purchasing. InvenTree self-hosts stock and build records. Save supplier replies with currency, region, packaging and time."],
      ["Give an AI BOM generator a read-only job", "Have it join on maker and exact MPN, multiply fitted quantity by board count plus overage, and flag shortages, stale prices and unknown lifecycle data. Escalate NRND (not recommended for new designs) and obsolete parts.\n\nA pin-compatible regulator may need different output capacitance. Test stability, heat and package on a board before approving an alternate for the [manufacturing release](/guides/prototype-to-manufacturing)."],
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
          ["Spreadsheet", "One editor reviewing a small parts list", "Archive an approved copy so a live edit can’t rewrite a past build."],
          ["Version-controlled CSV", "A team reviewing BOM changes alongside board revisions", "Sort by reference for readable diffs. Track stock elsewhere."],
          ["InvenTree (open source)", "Shared part, stock and build records", "Assign someone to record stock movements and reconcile counts."],
          ["Part-DB (open source)", "Importing KiCad BOMs and counting how many sets your stock covers", "Review imported part matches before withdrawing stock."],
        ],
      },
    },
    faq: [
      ["What is an electronics BOM?", "It lists the parts for one board revision. Designators tie each row to the schematic and footprint, and quantities depend on which positions are fitted."],
      ["How do I find a part in the JLCPCB parts library?", "Search by full MPN or C-number. Confirm maker, package and suffix before you record the code, and recheck stock before release."],
      ["Can I use JLCPCB parts in KiCad?", "Yes. Match a symbol and footprint to the exact part, or start with CDFER’s community library. Check the pin mapping and carry the supplier code into the BOM."],
      ["How do I access DigiKey product data?", "DigiKey documents two-legged and three-legged OAuth for ProductDetails. Test a lookup in the sandbox with an authorized application before using production data."],
      ["When do I need BOM management software?", "When several builds share stock, or tracing a substitution means digging through old messages. Try it on one released assembly first."],
      ["When should sourcing start?", "Check scarce parts during design, before routing. Recheck when you freeze the BOM and again before you place the order."]],
    sources: [parts, fees,
      ["JLCPCB placement file fields", "https://jlcpcb.com/help/article/pick-place-file-for-pcb-assembly"],
      ["CDFER community KiCad library and installation", "https://github.com/CDFER/JLCPCB-Kicad-Library"],
      ["DigiKey ProductSearch V4 operations", "https://developer.digikey.com/products/product-information-v4/productsearch"],
      ["DigiKey ProductDetails and sandbox", "https://developer.digikey.com/products/product-information-v4/productsearch/productdetails"],
      ["Part-DB project and BOM features", "https://github.com/Part-DB/Part-DB-server"], ["JLCPCB parts library", "https://jlcpcb.com/parts"], ["jlcparts community index", "https://github.com/yaqwsx/jlcparts"], ["DigiKey developer portal", "https://developer.digikey.com/"], ["Mouser Search API", "https://www.mouser.com/api-search/"], ["Nexar", "https://nexar.com/"], ["PartsBox", "https://partsbox.com/"], ["InvenTree", "https://inventree.org/"]],
  },
];
