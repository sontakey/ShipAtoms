const titles: Record<string, string> = {
  "/software/viewmate": "ViewMate: Desktop Gerber Viewer for PCB Files",
  "/collections/ai-hardware": "AI hardware: desktop robots, glasses & wearables",
  "/guides/ai-cad-and-3d-printing": "AI CAD and 3D printing for enclosures",
  "/guides/open-source-wearable-hardware": "How to build an open source smartwatch",
  "/projects/xinnan-tech--xiaozhi-esp32-server": "Xiaozhi ESP32 Server: Backend for Voice Devices",
  "/software/trace-boardviewer": "Trace Boardviewer: Offline PCB Repair Viewer",
  "/projects/raspberrypi--pico-examples": "Raspberry Pi Pico Examples: C and C++ Code",
  "/software/fabplane--fabdesk": "fabPlane: AI PCB Design Agent for KiCad",
  "/projects/keven-crick--esp32-space-observatory": "ESP32 Space Observatory: Starlink Direct to Cell",
  "/software/lvgl--lvgl": "LVGL: GUI Library for Embedded Displays",
  "/projects/crosspoint-reader--crosspoint-reader": "CrossPoint Reader for Xteink X3 and X4",
  "/software/adafruit--adafruit_busio": "Adafruit BusIO: I2C, SPI and UART Helpers",
  "/projects/jonathanmuller--nomodem": "NoModem: ESP32-S3 Cellular Research Project",
  "/discoveries/espressif--esp-launchpad": "ESP Launchpad: Browser Flasher for ESP32",
  "/software/jlcdfm": "JLCDFM: Online Gerber DFM Checker",
  "/projects/collin80--esp32ret": "ESP32RET: ESP32 CAN Interface for SavvyCAN",
  "/projects/jgauchia--icenav-v3": "IceNav v3: ESP32 Offline GNSS Navigator",
  "/projects/schreibfaul1--esp32-miniwebradio": "ESP32-MiniWebRadio: Internet Radio Guide",
  "/projects/bigbag--papyrix-reader": "PapyriX Reader for Xteink X4, Pro and Classic",
  "/projects/78--xiaozhi-esp32": "Xiaozhi ESP32 Voice Assistant Firmware",
  "/projects/pschatzmann--arduino-audio-tools": "Arduino Audio Tools: Codecs and I2S Audio",
  "/projects/openai--openai-live-esp32": "openai-live-esp32: Live API Speech on ESP32-S3",
  "/projects/tinygs--tinygs": "TinyGS: ESP32 LoRa Satellite Ground Station",
  "/software/renode--renode": "Renode: Open-Source Embedded Simulator",
  "/projects/dalathegreat--battery-emulator": "Battery-Emulator by dalathegreat",
  "/software/darkflippers--unleashed-firmware": "Unleashed Firmware by DarkFlippers",
  "/software/next-flip--momentum-firmware": "Momentum Firmware for Flipper Zero",
  "/projects/maxgramser--homeassistant_espscreen": "homeassistant_espscreen: Tessera HA Panels",
  "/projects/n-ia-hane--esphome-intercom": "ESPHome Intercom: SIP in Home Assistant",
  "/projects/syssi--esphome-jk-bms": "esphome-jk-bms: JK BMS for ESPHome",
  "/projects/e2002--yoradio": "yoRadio: ESP32 Internet Radio Firmware",
  "/projects/smartevse--smartevse-3": "SmartEVSE v3: Open EV Charger Controller",
  "/software/adafruit--adafruit_ads1x15": "Adafruit ADS1X15 Library: ADS1015, ADS1115",
  "/projects/ducalex--retro-go": "Retro-Go: Emulators for ESP32 Handhelds",
  "/blog/from-esp32-breadboard-to-custom-pcb": "ESP32 breadboard to custom PCB with JLCPCB",
  "/blog/automated-dfm-checks": "PCB DFM checklist and automated pre-fab checks",
  "/guides/vibe-manufacturing-platforms": "AI EDA tools and vibe manufacturing platforms",
  "/tools/pcb-art": "Image to PCB Art & Business Card Generator",
  "/guides/pcb-art": "PCB Art Guide: Wall Art, Lamps & Badges",
  "/guides/pcb-art/business-cards": "PCB Business Cards: Design & Fab Pricing",
  "/guides/pcb-art/wall-art": "PCB Wall Art, Coasters & Jewelry Guide",
  "/guides/pcb-art/badges": "PCB Conference Badges & Badge Life Guide",
  "/guides/pcb-art/backlit-lamps": "Backlit PCB Art Lamps: Translucent FR-4",
  "/guides/pcb-art/kicad": "How to Make PCB Art in KiCad & SVG Tools",

  "/guides/prompt-to-hardware-prototype": "Prompt to prototype: electronics prototyping",
  "/guides/prototype-to-manufacturing": "PCBA prototype guide: board to manufacturing",
  "/guides/evt-dvt-pvt": "EVT DVT PVT explained with stage exit criteria",
  "/guides/electronics-bom-and-component-sourcing": "JLCPCB parts library to KiCad BOM and CPL",
  "/blog/ai-cad-benchmarks-beyond-single-parts": "AI CAD benchmarks: testing parts and working assemblies",
  "/flash": "ESP32 Web Flasher: Flash ESP32 in Your Browser",
  "/collections/stackchan": "StackChan: M5Stack Projects, Firmware and Builds",
  "/collections/ai-underwater-robots": "Underwater robots and marine AI projects",
  "/collections/ai-precision-agriculture": "AI precision agriculture and crop monitoring",
  "/collections/ai-audio-dsp": "AI audio, synths and embedded DSP hardware",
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
  "/guides/vibe-hardware-lessons": "Use a 38-step PCB preflight checklist drawn from 18 AI-assisted hardware builds. Compare real costs, delivery times and fixes for assembly mistakes.",
  "/software/viewmate": "ViewMate is a desktop Gerber viewer with a free edition for inspecting PCB fabrication drawings. Open a plot set to review files before manufacturing.",
  "/glossary/erc-drc": "Electrical rules checking (ERC) reviews schematic connections. Design rule checking (DRC) tests PCB layout rules such as minimum copper spacing.",
  "/guides/open-source-wearable-hardware": "Learn how to build an open source smartwatch, smart ring, DIY smart glasses or earable, from board and battery fit to enclosure and firmware.",
  "/projects/xinnan-tech--xiaozhi-esp32-server": "Xiaozhi ESP32 Server runs conversations for Xiaozhi voice devices. Choose speech services, language models and tools for your device.",
  "/software/trace-boardviewer": "Trace Boardviewer opens boardview and GenCAD files offline for PCB repair. View a schematic or PDF beside the board as you trace connections.",
  "/projects/raspberrypi--pico-examples": "Try Raspberry Pi Pico C and C++ examples one peripheral at a time. Use blink to check the LED and hello_usb to test output over USB.",
  "/software/fabplane--fabdesk": "Learn how fabPlane turns a description or sketch into a KiCad board, which MCP server to use, and what is open source.",
  "/platforms/waveshare": "Waveshare ESP32 firmware by exact board model. Find official demos, back up your display, flash a compatible image and check touch response.",
  "/glossary/heat-set-insert": "A heat-set insert gives a plastic part reusable metal threads. Learn how the knurled sleeve grips cooling plastic and how to test the fit.",
  "/projects/keven-crick--esp32-space-observatory": "Receive Starlink Direct to Cell signals with a XIAO ESP32-C6 and sticker antenna. Try the demo sky map and compare C6 and S3 receive-only support.",
  "/software/lvgl--lvgl": "LVGL is a free, MIT-licensed graphics library for building user interfaces on MCUs and MPUs. Learn the lv_init setup, memory needs and supported displays.",
  "/projects/crosspoint-reader--crosspoint-reader": "Read EPUBs on an Xteink X3 or X4 with CrossPoint Reader. Check the chip and USB lock, try StarDict dictionaries and sync progress with KOReader.",
  "/software/adafruit--adafruit_busio": "Adafruit BusIO is the helper library many Adafruit Arduino drivers depend on. Install it from Library Manager and check begin() before reading registers.",
  "/projects/jonathanmuller--nomodem": "NoModem explores LTE on an ESP32-S3 without a modem chip. Start with the receive-only cell scanner and see which lab results are verified.",
  "/discoveries/espressif--esp-launchpad": "ESP Launchpad flashes ESP32 boards over USB from Chrome or Edge with Web Serial. Compare Quick Start, DIY and Minimal Launchpad and check image offsets.",
  "/software/jlcdfm": "JLCDFM checks a Gerber ZIP or RAR up to 50 MB for fabrication and assembly problems. Check outline and layer errors and learn where files go.",
  "/projects/collin80--esp32ret": "ESP32RET turns an EVTV ESP32 or Macchina A0 into a GVRET CAN interface for SavvyCAN. Check PSRAM, partition size, console speed and bench termination.",
  "/projects/jgauchia--icenav-v3": "IceNav v3 builds a handheld offline GPS navigator on ESP32-S3 or P4 with OpenStreetMap tiles or vector maps on SD card. See boards, maps and setup.",
  "/projects/schreibfaul1--esp32-miniwebradio": "ESP32-MiniWebRadio V4 is an internet radio, SD player and alarm clock for ESP32-S3, S31 or P4. Check flash and PSRAM needs, SD card setup and Wi-Fi issues.",
  "/projects/bigbag--papyrix-reader": "Find the PapyriX firmware file for an Xteink X3, X4, X4 Pro or Classic. Check USB flashing access and tell ESP32-C3 builds from ESP32-S3 builds.",
  "/projects/78--xiaozhi-esp32": "Xiaozhi turns an ESP32 voice terminal into a conversational assistant that responds to a wake word, shows expressions and controls local peripherals.",
  "/projects/pschatzmann--arduino-audio-tools": "Connect audio sources, codecs and I2S outputs with Arduino Audio Tools. Test a generated signal in Serial Plotter before connecting an external DAC.",
  "/projects/openai--openai-live-esp32": "Stream speech and captions on a Waveshare ESP32-S3 with openai-live-esp32. This experimental Live API project has no official OpenAI support.",
  "/projects/tinygs--tinygs": "Build a TinyGS ground station with an ESP32 and a compatible LoRa radio to receive packets from satellites and weather probes.",
  "/software/renode--renode": "Renode simulates embedded systems for software testing. Install the host packages and test dependencies, then load a platform script in the monitor.",
  "/projects/dalathegreat--battery-emulator": "Battery-Emulator translates messages between an EV battery pack and a stationary solar inverter. Check compatibility before planning home energy storage.",
  "/software/darkflippers--unleashed-firmware": "Find a stable Unleashed Firmware release for Flipper Zero, read the version notes and back up your device before choosing an update bundle.",
  "/software/next-flip--momentum-firmware": "Customize Flipper Zero menus and asset packs with Momentum Firmware. Back up your device and install the release package from a file in qFlipper.",
  "/projects/maxgramser--homeassistant_espscreen": "Tessera turns ESP32 touchscreens into Home Assistant room controls. Use the visual layout editor to design panels and manage firmware centrally.",
  "/projects/n-ia-hane--esphome-intercom": "Connect ESPHome intercoms, SIP handsets and dashboard phones through Home Assistant. See how VoIP Stack assigns extensions and routes calls.",
  "/projects/syssi--esphome-jk-bms": "Monitor a Jikong battery management system in ESPHome over UART-TTL or Bluetooth Low Energy. Read measurements for the pack and individual cells.",
  "/projects/e2002--yoradio": "Build an ESP32 internet radio with yoRadio and an I2S converter or VS1053b decoder. Configure the display and controls in myoptions.h.",
  "/projects/smartevse--smartevse-3": "SmartEVSE v3 balances EV charging with building demand. Learn how multiple controllers share a supply and review the required electrical protections.",
  "/software/adafruit--adafruit_ads1x15": "Use the Adafruit ADS1X15 Arduino library with an ADS1015 or ADS1115. Run the singleended example and set the gain for your expected voltage range.",
  "/projects/ducalex--retro-go": "Retro-Go runs classic console and computer emulators from one launcher on the ODROID-GO and other ESP32 handhelds.",
  "/guides/vibe-manufacturing-platforms": "Compare 46 AI EDA tools and vibe manufacturing platforms by release, license and maturity. Choose a stack for circuit design, enclosures and fabrication.",
  "/guides/prompt-to-hardware-prototype": "Go from prompt to prototype with an electronics prototyping path: bench proof, PCB, enclosure, firmware tests, costs and a small pilot batch.",
  "/guides/prototype-to-manufacturing": "Plan a PCBA prototype from Gerbers, BOM and placement files through turnkey assembly, first-article checks and a small production handoff.",
  "/guides/evt-dvt-pvt": "EVT DVT PVT explained with example build sizes, test plans and exit criteria. Follow a small team from a bench prototype to a factory pilot.",
  "/guides/electronics-bom-and-component-sourcing": "JLCPCB parts library walkthrough for KiCad. Match a sample electronics BOM to placement files, check parts with the DigiKey API and compare BOM tools.",
  "/collections/ai-underwater-robots": "Detect fish in dive footage with VIAME, inspect a BlueROV2 camera feed and compare sonar returns with vehicle depth before a supervised wet test.",
  "/collections/ai-precision-agriculture": "Measure canopy cover with PlantCV, test a tomato leaf classifier, compare RGB with NDVI and calibrate a soil probe before automating irrigation.",
  "/collections/ai-audio-dsp": "Build a Daisy Seed oscillator, measure audio latency and compare neural guitar pedals, Raspberry Pi synths and ESP32 audio projects.",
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
  "/advertise":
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

  "/tools/pcb-art":
    "Convert any PNG, JPG or SVG into fab-ready RS-274X Gerber files for PCB wall art, backlit lamps, coasters and business cards directly in your browser.",
  "/guides/pcb-art":
    "Learn how PCB art works across silkscreen, ENIG gold, copper under soldermask and backlit FR-4. Compare fab costs, KiCad tools and real builds.",
  "/guides/pcb-art/business-cards":
    "Design and order 85 x 55 mm PCB business cards with ENIG gold QR codes, custom outlines and optional NFC. Compare fab prices and export Gerbers free.",
  "/guides/pcb-art/wall-art":
    "Turn illustrations into framed PCB wall art, 90 mm hex coasters or lead-free ENIG gold jewelry. Learn layer contrast, mounting holes and fab pricing.",
  "/guides/pcb-art/badges":
    "Learn how DEF CON, leHack and SAO electronic conference badges combine hand-drawn PCB art, reverse-mount LEDs and microcontrollers.",
  "/guides/pcb-art/backlit-lamps":
    "Design backlit PCB art lamps where rear LEDs shine through exposed FR-4 fiberglass. Learn exact mask openings, 0.8 mm thickness and LED diffuser spacing.",
  "/guides/pcb-art/kicad":
    "Make PCB art in KiCad with copper polygons, GND nets, Image Converter, svg2shenzhen, Gerbolyze and PCBmodE, or export Gerbers in your browser.",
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
