import type { Resource } from "../../resources";

export const guide: Resource = {
  section: "guides",
  slug: "prompt-to-hardware-prototype",
  title: "Prompt to prototype: electronics prototyping for hardware",
  answer: "Prompt to prototype means turning a written hardware brief, often drafted with an AI assistant, into a working electronics prototype: an early build that shows how a circuit behaves in use. This guide takes a USB room temperature logger from its first breadboard reading to a small assembled batch.",
  headers: [
    "Stage",
    "Starting point",
    "What to save",
    "Tools",
    "Planning allowance",
    "Decision"
  ],
  rows: [
    [
      "1. Specification",
      "Room logging request",
      "Written limits and test plan",
      "Text editor and timer",
      "$0, half a day",
      "Can someone else judge a pass?"
    ],
    [
      "2. Bench proof",
      "Development kit and sensor",
      "Wiring photo, pin map and log",
      "Breadboard and serial terminal",
      "$15–60, 1–3 days",
      "Does logging resume after a cold boot?"
    ],
    [
      "3. Custom PCB",
      "Proven wiring",
      "Schematic, layout, parts list and STEP model",
      "KiCad, atopile or tscircuit",
      "$0 with KiCad, 2–5 days for design",
      "Can you trace every supply and signal?"
    ],
    [
      "4. Enclosure",
      "Board model and real cable",
      "Parametric model, STL and printed test piece",
      "build123d, CadQuery or Zoo",
      "$1–10 in filament, 1–2 days",
      "Does the largest plug seat fully?"
    ],
    [
      "5. Firmware and test",
      "Working bench circuit",
      "Firmware image, host script and results",
      "Existing computer and development kit",
      "$0 extra with existing tools, 1–3 days",
      "Does the test reject a known failure?"
    ],
    [
      "6. Small pilot",
      "Approved release files",
      "Assembled units and serial records",
      "Assembly service and test station",
      "$50–200 total, 1–3 weeks",
      "Does each closed unit meet the specification?"
    ]
  ],
  steps: [
    "Write what counts as a good reading, a power cut and a failed sensor.",
    "Wire the sensor to a development board and save a full disconnect and reconnect log.",
    "Check the custom circuit against the working wiring, and check part stock before routing.",
    "Print the connector wall and one mount before you model the whole enclosure.",
    "Run the firmware with a host test that catches missing, late and repeated records.",
    "Release one documented revision, inspect the first assembly and rerun the original tests on every pilot unit."
  ],
  notes: [
    [
      "What the electronics prototyping budget covers",
      "These allowances assume a two-layer USB sensor board, two to five prototypes, stocked parts and your own printer. They exclude labor, freight, tax, tooling and certification. Swap each for a dated quote and add transit, lab time and another board spin.\n\nThe pilot figure includes parts at $5–25 per board, plus one to two days of sourcing review. Release checks take a few hours to two days with free software. See the [vibe manufacturing introduction](/blog/what-is-vibe-manufacturing) for how it fits together."
    ],
    [
      "Why hardware prototypes fail differently from software",
      "A simulated logger reads perfectly. The real one may measure its own regulator's heat, a cable may hit the printed wall, and tracks may sit closer than the factory can make.\n\nFixes cost very different amounts: a host timeout takes minutes, a moved connector means another factory queue. List the changes that would force a new board, case or compliance assessment, then test the least certain items first, while they are still cheap to move."
    ],
    [
      "Stage 1. Write a prompt with measurable pass criteria",
      "Brief an assistant: a USB-powered room logger that reports temperature once a minute and resumes after unplugging. Ask for a power budget, pin map, test plan and missing specs, and answer its questions before asking for a layout.\n\nExample pass criteria: first valid reading within ten seconds, then records 60 seconds apart, give or take two seconds. After a five-second disconnect it recovers on its own, ten times in a row. If someone must reopen the serial port, it fails."
    ],
    [
      "### How to specify temperature accuracy and missing data",
      "Set the logger beside a reference thermometer, out of sun and drafts. Pick a warm-up time and a limit, such as one degree Celsius over a stable ten-minute window. The reference must be accurate enough to judge by.\n\nA USB-powered board can't sample while unplugged, so the host marks that time as missing. If you need a continuous record, add backup power and storage to the spec before picking parts."
    ],
    [
      "### What to ask an AI hardware design agent",
      "If an agent will edit the board, first practice reviewing one pin change with the [vibe hardware walkthrough](/guides/vibe-hardware). Ask for a table of each connection, its purpose, its datasheet section and expected startup behavior, plus a list of facts it couldn't find.\n\nGive [AI hardware design tools](/vibe-manufacturing) the same brief and count the gaps, guesses and manual fixes. The [guide to AI agents for hardware design](/blog/ai-agents-for-hardware-design) covers splitting work between tools and people."
    ],
    [
      "Stage 2. Build a development board and breadboard prototype",
      "Pick a [development board](/products) with documented USB data and an easy sensor interface. Check its [software platform](/platforms) and run a serial example first. An ESP32 board from the [beginner project guide](/blog/esp32-projects-for-beginners) works if you confirm which connector the example uses.\n\nUse a temperature breakout (a small board that brings the sensor's tiny contacts out to pins) with a published schematic. Check supply and logic voltages separately. A module that takes five volts of power may still need lower-voltage signals."
    ],
    [
      "### How to wire and debug an I2C sensor",
      "With power off, wire ground, supply, data (SDA) and clock (SCL) to the pins your firmware uses. Some breadboard power strips break halfway, so check continuity. Note which voltage the breakout's pull-up resistors connect to.\n\nPower up, check the rail, scan for the sensor's address and compare a reading with the reference.\n\nTest your math too. The TMP117 datasheet from Texas Instruments gives 0.0078125 degrees Celsius per count in register 0x00, so 3,200 counts is 25 degrees Celsius."
    ],
    [
      "### How to calculate a prototype power budget",
      "Add up the maximum current of every load in each mode. Loads of 80, 5 and 10 milliamps on a 3.3 V rail need a regulator good for at least 95 milliamps. Check startup peaks and heat separately.\n\nA linear regulator dropping five volts to 3.3 volts at that current burns about 0.16 watts (voltage drop times amps). The [electronics fundamentals guide](/guides/electronics-fundamentals-and-calculators) shows the math. Keep the sensor away from that heat."
    ],
    [
      "### How to prove the USB logger recovers on the bench",
      "Use a data cable. [Flash the firmware](/flash) and save the output through several readings. Unplug for five seconds, plug back in and don't touch the app. Does the port change, and does the app find it?\n\nIf the display stays blank, close the app and look for fresh records in a terminal. That separates a host problem from a board problem. Photograph the wiring and save the working software version for when the PCB arrives."
    ],
    [
      "### When to stay on a development board or design a PCB",
      "Keep the dev board if it fits, mounts securely, meets the power budget and stays available. A carrier board can replace loose jumpers. For an ESP32 logger, [map the breadboard wiring to module pads](/blog/from-esp32-breadboard-to-custom-pcb); you may need to replace its USB bridge.\n\nGo custom when connector position, size, assembly or unit cost demands it. A $600 redesign that saves $6 per unit pays back at 100 units. Don't order custom silicon for a problem you haven't reproduced with standard parts. Check first that people can use the logger at all."
    ],
    [
      "Stage 3. Compare atopile, tscircuit and KiCad for PCB design",
      "Electronic design automation (EDA) software turns a circuit into board geometry. atopile describes modules and constraints in text. tscircuit builds circuits in TypeScript so you can reuse patterns. KiCad is a graphical editor with command-line checks and exports.\n\nDraw the same connector, protection and sensor in each. Can a teammate inspect pins, swap a footprint and rebuild the fab files? The [code-first EDA guide](/guides/code-first-eda) covers the tradeoffs for families of designs."
    ],
    [
      "### How to review an AI-generated schematic and netlist",
      "The schematic shows intent; the netlist shows which pins really connect. Check it against your bench pin map one signal at a time, then look for parts the dev board gave you for free, such as reset, a USB bridge or regulation.\n\nA KiCad MCP bridge lets an assistant drive the editor. Flux helps with schematics and Quilter proposes layouts. Compare [AI PCB design tools](/blog/ai-pcb-design-tools) by asking each to move the connector and checking you can see exactly what changed."
    ],
    [
      "### From bench wiring to a manufacturable two-layer board",
      "Start the [prompt-to-PCB walkthrough](/guides/prompt-to-pcb) with the outline, mounting holes and connector position. Check pin one against the mating view. Keep a clear return path under signals and follow the vendor's capacitor placement advice.\n\nAdd probe points for ground, input, regulated output and programming. Keep the sensor away from heat and near incoming air. Export a STEP model (a 3D model of the assembly) and check tall parts against their drawings, since library models can hide a collision."
    ],
    [
      "### How to check component stock before freezing footprints",
      "Give each part a full [manufacturer part number](/glossary/mpn). Compare JLCPCB Basic and Extended classes with stock at LCSC, DigiKey and Mouser. Ask an assistant to flag shortages, lead times and full-reel minimums.\n\nHave an engineer check any substitute sensor against the [sourcing checklist](/guides/electronics-bom-and-component-sourcing): pinout, supply, accuracy, address and commands. Same pads can still mean a different conversion formula. Order a sample early."
    ],
    [
      "Stage 4. Model a parametric enclosure in build123d, CadQuery or Zoo",
      "A parametric model drives the shape from named measurements: board size, mounting holes, wall thickness and connector height. Import the STEP assembly and set the origin at a mounting hole or corner.\n\n[build123d](/guides/build123d) and CadQuery use Python. Zoo uses its KCL language with text-based help. Sketch a first shape with [text-to-CAD](/blog/text-to-cad), then widen the board a few millimeters. The lid, holes and port should follow."
    ],
    [
      "### How to test USB cable clearance and bend radius",
      "Measure the thickest plug's molded grip and how far its metal tip sticks out. Print only the port wall and one mounting boss, fit the board at its real height, and confirm data works with the real cable.\n\nLeave room for the cable's minimum bend radius and strain relief toward the desk or wall. A plug that seats on an open desk can pull sideways against a cabinet. Make sure fingers fit to unplug it."
    ],
    [
      "### How to budget for 3D printing tolerances",
      "A 12.0 mm plug in a 12.6 mm opening has 0.3 mm per side. If the board shifts 0.4 mm in its mounts, the plug hits an edge. Print several labeled widths in the real orientation.\n\nThe [3D printing guide](/blog/3d-printing-for-beginners) covers first-layer and size errors. Use [snap-fits](/guides/snap-fit-3d-printing) for a lid that rarely opens, or [heat-set inserts](/tools/heat-set-insert-calculator) for repeated service. Keep screw tips clear of the circuit."
    ],
    [
      "Stage 5. Write firmware that makes failures visible",
      "Start firmware on the bench and keep its output format on the custom board. Each record gets a device ID, firmware version, boot ID, sequence number, temperature with units and status. The host adds a receipt time.\n\nIf a read fails, send an error and leave the temperature blank. Repeating the last value makes a dead sensor look like a very steady room. Save one good and one failed record so others can write a parser."
    ],
    [
      "### How to automate a hardware-in-the-loop test",
      "A hardware-in-the-loop test runs real firmware on a real board while a computer scores it. After power returns, the host waits up to ten seconds for a valid record, checks that the boot ID changed and that the next two intervals fall between 58 and 62 seconds.\n\nRun ten disconnect cycles and save each result. A person can unplug on cue. Unattended, use a USB hub with verified per-port power switching, and rule out other power paths."
    ],
    [
      "### How to check the test script with a known fault",
      "Feed the parser a log with one record removed. It should report the gap at the right time. Then try a duplicate sequence number and an old boot ID.\n\nNext, remove the sensor with power off and restart. The firmware should report an error and the test should fail. Refit it with power off. Give an agent the failing logs and ask for a fix that leaves the limits alone. The [agent-native hardware guide](/blog/agent-native-hardware) explains why repeatable tests catch fixes that hide faults."
    ],
    [
      "### How to measure enclosure heating before the pilot",
      "Compare the assembled board with the reference thermometer lid off, then lid on once it settles. Keep position, cable, interval and airflow the same.\n\nIf the gap grows with the lid on, look at regulator heat, vents and heat through the mounts. Try the sensor on a short cable to confirm. A fixed software offset can fail at a different processor load, so test at real loads before changing the layout."
    ],
    [
      "Stage 6. Release a small electronics pilot batch",
      "Run [electrical, layout and factory checks](/blog/automated-dfm-checks) against your layer stack and fab limits. Regenerate reports with KiCad's command line or KiBot. Keep Gerbers, drill files, bill of materials and placement list (CPL) under one revision.\n\nCompare the [fab estimate](/tools/fab-estimator) with a real quote at the same quantity and copper weight. Check [factory API permissions](/guides/fab-mcps-and-apis) before connecting a [fab MCP](/fab-mcps), and approve uploads, substitutions and payments separately. The [JLCPCB order walkthrough](/blog/how-to-order-pcb-from-jlcpcb) shows where to check the files."
    ],
    [
      "### How to inspect, test and ship each prototype",
      "Inspect the first board for orientation errors and shorts before current-limited power. Check the rails, load the approved image, run the reconnect test and repeat the closed-lid reference comparison.\n\nLog serial number, revision, firmware, cable and results. Keep failed units. Ship each unit with its tested cable, instructions, expected output and recovery steps, after checking carrier rules.\n\nFor units you'll sell, plan the [manufacturing handoff](/guides/prototype-to-manufacturing) and [EVT, DVT and PVT builds](/guides/evt-dvt-pvt). Ask a qualified lab about market rules before paying for tooling."
    ],
    [
      "What a hardware startup can learn from five prototypes",
      "Give a pilot user the packaged logger and ask for a file of ten minutes of readings. Watch where they get stuck and don't help. If they can't find the file or explain a gap, a smaller PCB won't fix that.\n\nLog it next to the electrical results and pick the change that earns the next build. See the [hardware startup guide](/blog/ai-hardware-startup-after-cheap-design). Keep a [project blueprint](/blueprint) so another builder can repeat the work."
    ],
    [
      "Electronics prototyping glossary for a design handoff",
      "[Bits to atoms](/glossary/bits-to-atoms): going from digital files to physical objects. Footprint: the pads that attach a part to a board. Board spin: a new fab run after a design change.\n\nCoupon: a small sample that tests one feature, such as a connector opening. Test harness: the wiring and software that exercise a device. Fixture: the jig that holds and connects it during the test."
    ]
  ],
  faq: [
    [
      "Can AI take a prompt straight to a working product?",
      "It can draft files and compare revisions. You still check electrical limits, assemble a board, seat the real cable and compare real readings with your pass criteria."
    ],
    [
      "What does vibe manufacturing change for beginners?",
      "You can ask for matching changes to the schematic, enclosure and parts list at once. Review them together, especially where a moved connector affects both copper and the printed wall."
    ],
    [
      "What should I prototype first on a limited budget?",
      "Test the unknown most likely to end the project. A borrowed board can answer a software question, and a cardboard wall with the real cable can show an access problem."
    ],
    [
      "Do I need to learn Python or TypeScript first?",
      "No. Start with a graphical editor and a working firmware example. Learn a scripting language when a repeated task, like making enclosure variants or scoring logs, is worth automating."
    ],
    [
      "Can I skip the custom PCB entirely?",
      "Yes, if the development board meets your size, mounting, supply and power needs. Secure the connections, record its exact revision and repeat the closed-case tests on the finished unit."
    ],
    [
      "How long should I allow for a second board spin?",
      "Get a fresh fab and delivery estimate. Add time to reproduce the fault, review changes, get parts and rerun the tests. Enclosure and software work can continue while boards ship."
    ],
    [
      "What should I save after a failed prototype?",
      "Keep the failing unit, original exports, firmware, wiring photos and test conditions. Write a test that reproduces the fault and run it on both the original and revised units."
    ]
  ],
  sources: [
    [
      "Texas Instruments TMP117 temperature sensor datasheet",
      "https://www.ti.com/lit/ds/symlink/tmp117.pdf"
    ],
    [
      "NXP I2C bus specification and user manual",
      "https://www.nxp.com/docs/en/user-guide/UM10204.pdf"
    ],
    [
      "KiCad checks and exports",
      "https://docs.kicad.org/9.0/en/cli/cli.html"
    ],
    [
      "Seeed Studio KiCad MCP server",
      "https://github.com/Seeed-Studio/kicad-mcp-server"
    ],
    [
      "atopile documentation",
      "https://docs.atopile.io/"
    ],
    [
      "tscircuit documentation",
      "https://docs.tscircuit.com/"
    ],
    [
      "build123d documentation",
      "https://build123d.readthedocs.io/en/latest/"
    ],
    [
      "CadQuery documentation",
      "https://cadquery.readthedocs.io/en/latest/"
    ],
    [
      "Zoo KCL documentation",
      "https://zoo.dev/docs/kcl"
    ],
    [
      "JLCPCB assembly fees",
      "https://jlcpcb.com/help/article/pcb-assembly-price"
    ],
    [
      "JLCPCB placement file format",
      "https://jlcpcb.com/help/article/pick-place-file-for-pcb-assembly"
    ],
    [
      "Instrumental validation stages",
      "https://www.instrumental.com/build-better-handbook/evt-dvt-pvt"
    ]
  ],
  art: "layers",
  checkedOn: null,
  link: "/guides/prototype-to-manufacturing"
};
