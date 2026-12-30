const titles: Record<string, string> = {
  "/blog/automated-dfm-checks": "PCB DFM checklist and automated pre-fab checks",
  "/guides/prompt-to-hardware-prototype": "Prompt to shipped hardware prototype playbook",
  "/guides/prototype-to-manufacturing": "From hardware prototype to turnkey PCB assembly",
  "/guides/evt-dvt-pvt": "EVT, DVT and PVT hardware validation stages",
  "/guides/electronics-bom-and-component-sourcing": "Electronics BOM and component sourcing with APIs",
  "/blog/ai-cad-benchmarks-beyond-single-parts": "AI CAD benchmarks: testing parts and working assemblies",
  "/flash": "ESP32 Web Flasher: Flash ESP32 in Your Browser",
  "/collections/stackchan": "StackChan: M5Stack Projects, Firmware and Builds",
  "/collections/ai-3d-printing": "AI 3D printing and failure detection",
  "/collections/open-biosignal-ai": "Open-source BCI, EMG and biosignal AI hardware",
  "/collections/ai-eink-gadgets": "AI e-ink displays and ambient desk gadgets",
  "/collections/ai-lab-instruments": "AI lab instruments and automated workbenches",
  "/collections/ai-drones-rovers": "Open-source AI drones and autonomous rovers",
  "/collections/ai-smart-home": "AI home automation and local smart-home hardware",
  "/build-logs/microduck-kinematics": "Testing Microduck’s feet and camera in 64 poses",
  "/products/adafruit-memento-python-programmable-diy-camera": "Adafruit MEMENTO programmable Python camera",
  "/esp32-projects/wearables-health": "ESP32 wearables, watches and health sensors",
  "/esp32-projects/retro-gaming-keyboards": "ESP32 retro gaming, emulators and keyboards",
  "/esp32-projects/energy-automotive-industrial": "ESP32 energy, automotive and industrial tools",
  "/guides/code-first-eda": "Code-first EDA with atopile, tscircuit and JITX",
  "/guides/fab-mcps-and-apis": "Fab APIs and MCPs: JLCPCB, PCBWay and MacroFab",
  "/showcase": "Hardware studio: official photos and 3D models",
  "/faq": "ShipAtoms FAQ: catalog, tools and Field Notes",
};

const descriptions: Record<string, string> = {
  "/guides/prompt-to-hardware-prototype": "Follow a USB logger from an AI prompt to a shipped hardware prototype, including PCB design, enclosure fit, parts, costs and physical tests.",
  "/guides/prototype-to-manufacturing": "Prepare Gerbers, BOM, placement files and tests for a PCBA prototype. Compare turnkey assembly costs and plan a contract manufacturer handoff.",
  "/guides/evt-dvt-pvt": "Compare EVT, DVT and PVT unit counts, enclosure tooling, compliance checks and exit criteria before releasing hardware for mass production.",
  "/guides/electronics-bom-and-component-sourcing": "Build a BOM with exact MPNs, check JLCPCB Basic and Extended fees, and compare LCSC stock with DigiKey and Mouser API results.",
  "/collections/ai-3d-printing": "Set up a printer camera, test spaghetti detection and review AI-generated parts before slicing. Compare Klipper, OctoPrint and Bambu workflows.",
  "/": "Explore open hardware projects, ESP32 builds, Physical AI, AI design tools and fab guides. Learn how a device goes from circuit and code to prototype.",
  "/collections/open-biosignal-ai":
    "Simulate EEG signals in OpenBCI GUI, learn to recognize noise and inspect open hardware before training a muscle gesture classifier.",
  "/collections/stackchan":
    "Explore StackChan’s moving head and animated face. Compare firmware and voice projects for the M5Stack K151 and custom robot builds.",
  "/collections/edge-ai-vision":
    "Use Picamera2 to lock camera exposure and run a detector locally. Count false alarms under changing light and compare smart camera projects.",
  "/collections/local-ai-devices":
    "Run an offline prompt with Ollama, measure memory use and add speech with whisper.cpp. Compare local AI projects for small devices.",
  "/collections/ai-smart-glasses":
    "Try Even Demo on a heads-up display. Test one line of text, page through a message and check consent before adding voice input.",
  "/collections/microduck":
    "Compare Microduck and Open Duck Mini walking robots. Start in simulation and check how each design maps controller outputs to servos.",
  "/collections/cardputer":
    "Explore M5Stack Cardputer projects for the keyboard handheld, from display libraries and radio tools to community firmware and applications.",
  "/collections/esp32-s3":
    "Compare ESP32-S3 camera boards, audio firmware and development frameworks. Filter projects by device and license, then inspect the source.",
  "/esp32-projects/energy-automotive-industrial":
    "Browse ESP32 projects for power systems, vehicles and machine control. Inspect the repositories for Battery-Emulator, FluidNC and OpenDTU.",
  "/catalog":
    "Search hardware, software and research together. Filter by chip, device, platform or license and use the project map to trace connections.",
  "/esp32-build-planner":
    "Choose a reviewed ESP32 build or import a public GitHub repository to check parts and manufacturing files before downloading a build package.",
  "/sitemap-html":
    "Browse ShipAtoms by section, from board flashing guides and hardware comparisons to project directories, author profiles and research.",
  "/guides":
    "Take a circuit from a written brief to a PCB. Compare code-first design tools and learn how to hand off files to a fabrication service.",
  "/faq":
    "Answers about the ShipAtoms catalog, ESP32 projects, Physical AI, hardware tools, the MCP server and the weekly Field Notes newsletter.",
  "/about":
    "Meet Sameer Sontakey and learn how ShipAtoms counts hardware projects, checks repository evidence and documents the limits of each review.",
  "/authors":
    "Explore the GitHub accounts behind hardware projects. Select an author on the map to see their repositories and the tools they share with peers.",
  "/blog":
    "Follow hardware tutorials for software builders, from reading an ESP32 input to fitting a printed enclosure. Download checklists for the bench.",
  "/directory":
    "Search hardware repositories and manufacturing tools by chip, platform or license. Browse board design, enclosure and fabrication resources.",
  "/newsletter":
    "Read ShipAtoms Field Notes for weekly hardware projects, bench experiments and starter downloads. Explore past issues and their build guides.",
  "/privacy":
    "Learn how ShipAtoms handles analytics, newsletter signups, affiliate links and MCP server logs, and what stays in your browser.",
  "/sponsors":
    "Support hands-on hardware education through a ShipAtoms build guide, a Field Notes issue or a clearly labeled product placement.",
  "/tools":
    "Check a dev kit pinout, calculate a bore for a heat-set insert or compare PCB trace widths and gaps with fabrication limits.",
  "/charts":
    "Look up ESP32 features, heat-set insert dimensions and PCB fabrication limits in printable tables with sources and calculations.",
  "/compare":
    "Compare development boards, PCB design tools and fabrication services by use case. Check interfaces, file formats and manufacturing constraints.",
  "/glossary":
    "Learn what Gerbers, design rule checks and pick-and-place files mean, where they fit in a board review and when a factory needs them.",
  "/chips":
    "Find projects by ESP32 processor. Compare matching boards, inspect repository licenses and check firmware targets before you flash.",
  "/research":
    "Explore papers, benchmarks and datasets for PCB design, analog circuits and editable CAD. See what each test measures and how to check a result.",
  "/software":
    "Find firmware, SDKs, host tools and libraries for hardware projects. Filter repositories by compatible board, language or license.",
  "/physical-ai":
    "Learn how robots sense, decide and move. Explore open hardware, simulation tools and practical exercises for building a first device.",
  "/trends":
    "Track AI hardware projects across voice assistants, edge vision and robotics. Explore daily picks and compare activity by category.",
  "/data":
    "Download ShipAtoms hardware records in JSON or CSV. Check repository revisions, license evidence and checksums before reusing the data.",
  "/badges":
    "Add a Featured on ShipAtoms badge to a project README or website. Find the project listing and choose a background to match your page.",
  "/badge":
    "Find a project and copy a light or dark ShipAtoms badge as Markdown or HTML. Link readers directly to the project guide from your README.",
  "/submit":
    "Submit a public hardware repository to ShipAtoms. Explain what you learned on the bench and how another builder can reproduce your results.",
  "/showcase":
    "Inspect official photos and interactive 3D models of StackChan, Flipper Zero, Microduck and more. Rotate each model and compare it with the real device.",
  "/blueprint":
    "Describe a hardware idea or choose a sample build to get board specifications, firmware options and a bench checklist you can share.",
  "/build-planner":
    "Pair a development board with a project. Save a bench checklist with parts, open questions and links to the source revision.",
  "/pinouts":
    "Inspect six board layouts, check boot straps and follow wiring examples for displays and microphones using the source diagrams.",
  "/pcb-tools":
    "Compare PCB viewers and converters by file format, processing location and privacy before opening a schematic or checking fabrication files.",
  "/how-to-flash":
    "Choose a board-specific flashing guide, match the hardware revision and verify the firmware source before installing over USB.",
  "/additive-manufacturing":
    "Explore printer firmware, slicers and printable mechanisms. Check enclosure tolerances and size heat-set inserts for your next print.",
  "/collections":
    "Browse hardware collections by device or experiment, from ESP32 voice assistants to robot arms, open wearables and biosignal sensors.",
  "/newsletter/archive":
    "Browse every issue of ShipAtoms Field Notes. Find weekly hardware projects, source repositories and experiments to try at your bench.",
  "/newsletter/pack":
    "Use the Field Notes build-guide pack to choose a board, check the firmware target and inspect the source before your first USB flash.",
  "/microduck":
    "Explore Pollen Robotics’ articulated Microduck model, learn how its 50 Hz controller works and find MuJoCo tutorials, printable builds and community hacks.",
  "/lessons/microduck":
    "Trace Microduck’s joints from hip to ankle, change one servo angle at a time and build a walking sequence in the interactive motion lab.",
  "/compare/ai-schematic-generators":
    "Compare nine ways to generate and check a circuit, from code-first EDA to local KiCad agents. Inspect the files each workflow produces.",
  "/software/esphub":
    "Use EspHub to build ESP32 firmware and deploy updates over the air. Check the partition layout and keep a wired recovery path for rollback.",
  "/software/pcbx":
    "View and convert current and legacy PCB layouts and schematics in PCBX. Check supported file formats and how the browser service handles uploads.",
  "/software/solidcraft":
    "Design a parametric enclosure with SolidCraft, adjust its dimensions and export the model for CAD or 3D printing using the project tools.",

  "/tools/esp32-pinout":
    "Choose a board in the interactive ESP32 pinout explorer, search by pin or function and check boot and memory restrictions.",
  "/tools/heat-set-insert-calculator":
    "Calculate a bore diameter for your heat-set insert, then adjust it using measurements from a test print before fitting the insert.",
  "/tools/fab-estimator":
    "Enter your PCB trace width and gap to check your layout against published fabrication limits for each PCB manufacturer.",
  "/charts/esp32-family-comparison-chart":
    "Compare ESP32 chip families in a reference table of processor, wireless and peripheral features before choosing a board.",
  "/charts/heat-set-insert-dimensions":
    "Look up heat-set insert dimensions by thread size in a reference table for 3D printed parts and compare the listed bore sizes.",
  "/charts/pcb-fab-capabilities-matrix":
    "Compare PCB manufacturers in a reference matrix of fabrication limits and board specifications before preparing your PCB files.",
};

export function searchTitle(path: string, name: string) {
  if (path === "/") return "ShipAtoms: Open hardware, AI design tools and fab guides";
  if (path.startsWith("/blog/")) return titles[path] ?? name;
  const suffix = " | ShipAtoms";
  const limit = 60 - suffix.length;
  let title = titles[path] || name;
  if (title.length > limit && path.startsWith("/authors/"))
    title = "Projects by " + name.slice(name.lastIndexOf("@"));
  if (title.length > limit && path.startsWith("/projects/")) {
    const [owner, repo] = name.split("/");
    title = repo.replace(/[-_]+/g, " ").trim();
    if (title.length > limit)
      title = title.slice(0, limit + 1).replace(/\s+\S*$/, "").replace(/ (?:on|and|with|for|a|the|using)$/i, "");
    if (title.length > limit || title.length < 3) title = "Project by @" + owner;
  }
  return title + suffix;
}

export function searchDescription(
  path: string,
  summary: string,
  candidates: string[] = [],
) {
  const clean = (s: string) => s.trim().replace(/\s+/g, " ");
  const base = clean(descriptions[path] || summary);
  const facts = candidates
    .filter(Boolean)
    .map(clean)
    .map((s) => (/[.!?]$/.test(s) ? s : s + "."));
  // Reuse an early complete sentence when a second, longer one would be cut.
  const first = base.match(/^.{40,108}?[.!?](?=\s)/u)?.[0];
  let text = base;
  if (base.length > 155 && first && !/^.{109,154}[.!?](?=\s)/u.test(base)) {
    const fact = facts.find(
      (f) =>
        first.length + 1 + f.length >= 110 &&
        first.length + 1 + f.length <= 155 &&
        !base.includes(f),
    );
    if (fact) return first + " " + fact;
  }
  for (const fact of facts) {
    if (text.length >= 110) break;
    const next = text.replace(/([^.!?])$/, "$1.") + " " + fact;
    if (next.length <= 155) text = next;
  }
  if (text.length >= 110 && text.length <= 155) return text;
  if (text.length < 110)
    text =
      text.replace(/([^.!?])$/, "$1.") +
      " " +
      (facts.find((f) => !text.includes(f)) || "");
  const sentence = text.match(/^.{109,154}[.!?](?=\s|$)/u);
  if (sentence && sentence[0].length <= 155) return sentence[0];
  return (
    text
      .slice(0, 155)
      .replace(/\s+\S*$/, "")
      .replace(
        /(?:\s+(?:and|or|with|for|to|of|a|an|the|in|on|by|from|as|at|that|is))+$/i,
        "",
      )
      .replace(/[\s,;:.!?–—-]+$/, "") + "…"
  );
}
