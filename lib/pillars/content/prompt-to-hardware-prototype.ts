import type { Resource } from "../../resources";

export const guide: Resource = {
  section: "guides",
  slug: "prompt-to-hardware-prototype",
  title: "Prompt to prototype: electronics prototyping for hardware",
  answer: "Prompt to prototype means using a written hardware brief, often drafted with an AI assistant, to reach a working electronics prototype. Electronics prototyping means building an early version of a circuit to find out how it behaves in use. Vibe manufacturing combines AI assistance, code-first circuit and mechanical design, and instant fabrication quotes to turn a plain-English specification into physical hardware. Follow a USB room temperature logger from its first breadboard reading through a small assembled batch, including the surprisingly tricky business of getting it to reconnect by itself.",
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
    "Write the conditions for a successful reading, a power interruption and a failed sensor.",
    "Connect the sensor to a development board and save a complete disconnect and reconnect log.",
    "Review the custom circuit against the working wiring and check part availability before routing.",
    "Print the connector wall and a mounting point before investing time in the complete enclosure.",
    "Run the firmware with a host test that can detect missing, delayed and repeated records.",
    "Release one documented revision, inspect the first assembly and repeat the original tests on every pilot unit."
  ],
  notes: [
    [
      "What the electronics prototyping budget covers",
      "These are planning allowances for a simple two-layer USB sensor board, two to five prototypes, stocked parts and an existing printer. The pilot allowance includes parts. Exclude engineering labor, freight, tax, tooling and certification. Replace each allowance with a dated quote and add transit, lab time and another board spin separately. Allow $5–25 in parts per board and one to two days to review sourcing. Count that component cost inside the pilot quote. Reserve a few hours to two days for local release checks, which can be done with free software. The [vibe manufacturing introduction](/blog/what-is-vibe-manufacturing) explains how these activities fit together."
    ],
    [
      "Why hardware prototypes fail differently from software",
      "A simulated logger can produce a perfect temperature record while its physical version measures the heat of its own regulator. A cable that fits a drawing can hit a printed wall before its contacts engage. Copper tracks drawn too close together can exceed the factory’s ability to separate them reliably. Each mistake has a different repair cost. Changing a host timeout may take minutes, while moving a soldered connector can mean another factory queue. Start with a short list of changes that would force a new board, case or compliance assessment. Test the least certain items while they are still easy to move."
    ],
    [
      "Stage 1. Write a prompt with measurable pass criteria",
      "Try giving a design assistant this brief. Design a USB-powered room logger that reports temperature once a minute and resumes after unplugging. Return a power budget, pin map and test plan. Flag missing specifications. Then answer its questions before requesting a layout. For this example, require a first valid reading within ten seconds of connection, subsequent records 60 seconds apart with two seconds of tolerance, and automatic recovery after a five-second disconnection. Require ten consecutive successful reconnects on the intended computer. These are example project goals you can change. A device intended for unattended use should fail the test if somebody must reopen the serial port."
    ],
    [
      "### How to specify temperature accuracy and missing data",
      "Choose a comparison method that fits the decision you want to make. For an indoor experiment, set the logger beside a reference thermometer away from sunlight and drafts. Agree on a warm-up period, a comparison interval and a maximum difference, such as one degree Celsius over a stable ten-minute window. Check that the reference is accurate enough to make the result meaningful. Decide what happens during a power cut. A USB-powered board with no backup cannot sample while unplugged. The host can mark that interval as missing. If the user needs a continuous record, add independent power and storage to the specification before selecting parts."
    ],
    [
      "### What to ask an AI hardware design agent",
      "If an agent will edit the board, use the [vibe hardware walkthrough](/guides/vibe-hardware) to practice reviewing a single pin change. Ask for a table showing each proposed connection, its purpose, the supporting datasheet section and the behavior you expect at startup. Give the agent a second task of listing facts it could not establish. A missing connector dimension is easier to resolve in a table than in a finished enclosure. Compare [AI hardware design tools](/vibe-manufacturing) with the same brief and count unresolved dimensions, assumptions and manual corrections. Include the time spent resolving them in your budget. The [guide to AI agents for hardware design](/blog/ai-agents-for-hardware-design) explains how to divide research, editing and verification between tools and people."
    ],
    [
      "Stage 2. Build a development board and breadboard prototype",
      "Choose a [development board](/products) with a documented USB data connection and an accessible sensor interface. Check its [software platform](/platforms) and run a simple serial example before attaching anything. An ESP32 board from the [beginner project guide](/blog/esp32-projects-for-beginners) can work if you check which connector and serial interface the example uses. Pick a temperature breakout with a published schematic. A breakout is a small board that brings the sensor’s tiny contacts out to larger pins. Check its allowed supply and logic voltages separately. A module that accepts five volts at its power input can still require lower voltage signals."
    ],
    [
      "### How to wire and debug an I2C sensor",
      "With power removed, connect a shared ground, the approved supply, the data line called SDA and the clock line called SCL. Match the labels to the actual pins selected by your firmware. Some breadboard power strips have a break halfway along their length. Check continuity before assuming both ends share power. Look for pull-up resistors on the breakout schematic and verify which voltage they connect to. After powering up, check the rail at the sensor and scan for its documented address. A response establishes that something answered. Read a device identifier if available and compare an actual measurement with the reference thermometer. For example, the Texas Instruments TMP117 datasheet assigns its temperature result to register 0x00 and specifies 0.0078125 degrees Celsius per count. A signed reading of 3,200 counts therefore represents 25 degrees Celsius. Use that example to check your conversion code before interpreting a strange reading as a wiring fault."
    ],
    [
      "### How to calculate a prototype power budget",
      "List the maximum current for the processor, sensor, indicator lights and any other load in each operating mode. For example, if simultaneous loads on a 3.3 V rail are 80, 5 and 10 milliamps, the regulator must supply at least 95 milliamps under those conditions. A linear regulator dropping five volts to 3.3 volts at that current dissipates about 0.16 watts, calculated by multiplying the voltage drop by current in amps. Check startup peaks and thermal limits separately. The [electronics fundamentals guide](/guides/electronics-fundamentals-and-calculators) walks through the arithmetic. Place the temperature sensor away from that heat source and compare open and closed readings later."
    ],
    [
      "### How to prove the USB logger recovers on the bench",
      "Use a cable known to carry data. [Flash the firmware](/flash) and save the output from startup through several readings. Unplug the board, wait five seconds and plug it back in without touching the application. Watch whether the operating system assigns a different port and whether the application finds it. If the board starts but the display stays blank, open a separate terminal after closing the application and check for fresh records. That separates a host reconnection problem from a board startup problem. Photograph the wiring, label the cable and save the working software version so you can return to this setup after the first PCB arrives."
    ],
    [
      "### When to stay on a development board or design a PCB",
      "Keep the development board when it fits the enclosure, meets the power budget, mounts securely and is available in the revision you need. A small carrier board can replace fragile jumper wires while retaining a proven processor module. For an ESP32 logger, [map the breadboard wiring to module pads](/blog/from-esp32-breadboard-to-custom-pcb) before removing the development board. You may need to replace its USB bridge or change how the logger sends records. Choose a full custom PCB when connector position, size, repeatable assembly or unit cost justifies the extra engineering. For example, a $600 redesign that saves $6 per unit needs 100 units to recover its cost before any rework. Avoid commissioning custom silicon to solve a problem you have yet to reproduce with standard parts. First establish that people can set up the logger and use its records."
    ],
    [
      "Stage 3. Compare atopile, tscircuit and KiCad for PCB design",
      "Electronic design automation (EDA) software describes the circuit and turns it into board geometry. With atopile you can describe connected modules and constraints in text. With tscircuit you can compose circuit elements in TypeScript and reuse patterns across variants. KiCad gives you a graphical schematic and layout editor with command-line checks and exports. Try representing the same connector, protection parts and sensor in each candidate workflow. Check whether a teammate can inspect the pins, change a footprint and reproduce the manufacturing files. The [code-first EDA guide](/guides/code-first-eda) covers the tradeoffs when you expect to maintain several related designs."
    ],
    [
      "### How to review an AI-generated schematic and netlist",
      "A schematic shows circuit intent. The netlist records which pins connect electrically. Compare it with your bench pin map one signal at a time. Follow the sensor supply to the regulator output, then inspect the ground return, address selection and pull-ups. Look for components the development board provided quietly, such as reset circuitry, a USB bridge or voltage regulation. A KiCad MCP bridge can expose editor actions to an assistant. Flux can assist with schematic work and Quilter can propose layouts. Compare [AI PCB design tools](/blog/ai-pcb-design-tools) by checking whether you can identify exactly what changed after a request to move the connector."
    ],
    [
      "### From bench wiring to a manufacturable two-layer board",
      "Start the [prompt-to-PCB walkthrough](/guides/prompt-to-pcb) with the board outline, mounting holes and fixed connector position. Verify pin one against the mating view and the recommended footprint. Keep a clear return path under signals and follow the chip vendor’s placement guidance for small supply capacitors. Leave room for probes at ground, input, regulated output and programming signals. Move the sensor away from heat sources and consider where room air enters the enclosure. Export a STEP model, a three-dimensional representation of the assembly. Compare the tallest components with their mechanical drawings because missing or simplified library models can conceal a collision."
    ],
    [
      "### How to check component stock before freezing footprints",
      "Attach a complete [manufacturer part number](/glossary/mpn) to each installed component. Compare JLCPCB Basic and Extended classifications with availability at LCSC, DigiKey and Mouser. Ask an assistant to flag shortages, changed lead times and quantities that only work if you buy a full reel. Have an engineer review any alternate sensor against the [sourcing checklist](/guides/electronics-bom-and-component-sourcing). Check its pinout, supply range, accuracy, bus address and software commands. A sensor can fit the same pads and still require a different conversion formula. Order a sample early if the substitute will determine whether the next batch can ship."
    ],
    [
      "Stage 4. Model a parametric enclosure in build123d, CadQuery or Zoo",
      "A parametric model uses named measurements to drive the shape. Start with board width, board length, mounting coordinates, wall thickness and connector height. Import the STEP assembly and establish a common origin at a mounting hole or board corner. [build123d](/guides/build123d) and CadQuery let you define geometry in Python. Zoo offers a modeling environment with its KCL language and text-based design assistance. Use [text-to-CAD](/blog/text-to-cad) to explore the first shape, then change board width by a few millimeters. Watch whether the lid, holes and port move as intended. A useful model should survive the second design request."
    ],
    [
      "### How to test USB cable clearance and bend radius",
      "Measure the molded grip around the thickest plug you expect people to use. Check how far the metal tip projects beyond that grip. Print just the port wall and one mounting boss so you can install the board at its intended height. Try the actual plug and verify data transfer with the wall in place. Route the cable toward the desk or adjacent wall and leave enough space for the manufacturer’s minimum bend radius and strain relief. A connector can seat fully on an open desk yet pull sideways when the enclosure sits against a cabinet. Test removal with your fingers in the available space too."
    ],
    [
      "### How to budget for 3D printing tolerances",
      "Suppose the plug measures 12.0 mm across and your printed opening measures 12.6 mm. A centered plug has 0.3 mm on each side. If mounting play shifts the board 0.4 mm, the plug can hit one edge. Print several opening widths in the intended orientation and label each directly in the model. Use the [3D printing guide](/blog/3d-printing-for-beginners) to check first-layer effects and dimensional errors. Choose [snap-fits](/guides/snap-fit-3d-printing) for a lid that seldom opens or size [heat-set inserts](/tools/heat-set-insert-calculator) for repeated service. Verify the screw tip cannot reach the circuit when fully tightened."
    ],
    [
      "Stage 5. Write firmware that makes failures visible",
      "Start firmware during the bench phase and keep the same output format when moving to custom hardware. Give each record a device identifier, firmware version, boot identifier, sequence number, temperature with units and status. Let the host add a receipt time. If a sensor read fails, emit an explicit error and leave the temperature field empty. Repeating the last value without warning makes a disconnected sensor look like a remarkably stable room. Keep diagnostic messages distinguishable from measurement records. Save a short example of both a good and a failed record so another person can write a parser without having your board."
    ],
    [
      "### How to automate a hardware-in-the-loop test",
      "A hardware-in-the-loop test runs real firmware on a physical board while a computer supplies events and evaluates the response. Have the host record the instant power returns, wait up to ten seconds for a fresh valid record and check that the boot identifier changes after a full power loss. Verify the next two intervals fall between 58 and 62 seconds. Repeat the disconnect cycle ten times and save each result. A person can unplug the cable on cue while the script handles timing and scoring. For unattended runs, use a controllable USB hub with verified per-port power switching and check for alternate power paths."
    ],
    [
      "### How to check the test script with a known fault",
      "Feed the parser a saved log with one record removed. It should report a gap at the correct time. Then try a duplicate sequence number and an old boot identifier. Finally, power down the board, remove the sensor module and restart. The firmware should report an error and the test should fail. Restore the module with power off and confirm normal operation returns. Give an agent the failing logs and ask it to propose a change without modifying the acceptance limits. The [agent-native hardware guide](/blog/agent-native-hardware) explains why reproducible commands and readable results help reviewers catch a change that hides a fault."
    ],
    [
      "### How to measure enclosure heating before the pilot",
      "Run the assembled board beside the reference thermometer with the lid off, then repeat with the lid installed after temperatures settle. Keep the board position, cable, sampling interval and nearby airflow consistent. Calculate the difference between logger and reference for each condition. If the difference grows after closing the lid, investigate regulator heating, vent placement and heat conducted through the mounting hardware. Try moving the sensor on a short cable as a diagnostic experiment. A fixed software offset may work at one processor load and fail at another. Repeat at the intended operating loads before deciding whether a layout change is necessary."
    ],
    [
      "Stage 6. Release a small electronics pilot batch",
      "Run [electrical, layout and factory checks](/blog/automated-dfm-checks) with the selected layer stack and fabrication limits. Use KiCad’s command line or KiBot to regenerate the reports and exports. Collect Gerber layer files, drill files, the bill of materials and the component placement list (CPL) under one revision. Review the assembly preview and compare the [fab estimate](/tools/fab-estimator) with a supplier quote at the same quantity and copper weight. Check [factory API permissions](/guides/fab-mcps-and-apis) before connecting a [fab MCP](/fab-mcps). Authorize confidential uploads, substitutions and payments separately. The [JLCPCB order walkthrough](/blog/how-to-order-pcb-from-jlcpcb) shows where to inspect the interpreted files."
    ],
    [
      "### How to inspect, test and ship each prototype",
      "Check the first board for incorrect orientation and shorts before applying current-limited power. Verify the rails, load the approved image and run the reconnect test. Repeat the comparison with the reference thermometer after warm-up with the lid closed. Log the serial number, board revision, firmware, cable, measurements and result. Hold failed units for investigation. Pack the tested cable, instructions, expected output and recovery steps. Confirm the destination and carrier requirements before dispatch. For saleable units, plan the [manufacturing handoff](/guides/prototype-to-manufacturing) and [EVT, DVT and PVT builds](/guides/evt-dvt-pvt). Ask a qualified lab about applicable market requirements before committing to tooling."
    ],
    [
      "What a hardware startup can learn from five prototypes",
      "Give a pilot participant the packaged logger and ask them to produce a file containing ten minutes of readings. Observe where they hesitate without supplying the missing instructions. If they cannot find the file or interpret a gap after reconnecting, a smaller PCB may do little to improve the experience. Record the issue alongside the electrical results and decide which change deserves the next build. The [hardware startup guide](/blog/ai-hardware-startup-after-cheap-design) explores how to prioritize these decisions. Keep a [project blueprint](/blueprint) with the requirements, source files, measurements and next experiment so another builder can reproduce the work."
    ],
    [
      "Electronics prototyping glossary for a design handoff",
      "The phrase [bits to atoms](/glossary/bits-to-atoms) describes the move from digital instructions to physical objects. A footprint defines the pads and mechanical features that connect a component to a board. A board spin is a new fabrication run following a design revision. A coupon is a small sample that isolates a feature such as a connector opening. A test harness is the wiring and software used to exercise a device. A fixture physically holds and connects the unit during that test. Use these terms when identifying which files, samples and tools a second builder needs."
    ]
  ],
  faq: [
    [
      "Can AI take a prompt straight to a working product?",
      "It can draft files and compare revisions. You still need to verify electrical limits, assemble a board, seat the actual cable and compare real readings with the acceptance criteria."
    ],
    [
      "What does vibe manufacturing change for beginners?",
      "You can ask for coordinated changes to the schematic, enclosure and parts list. Review the resulting changes together, especially where a moved connector affects both copper routing and the printed wall."
    ],
    [
      "What should I prototype first on a limited budget?",
      "Choose the uncertainty most likely to end the project. A borrowed board can answer a software question. A cardboard wall and the real cable may be enough to reveal an access problem."
    ],
    [
      "Do I need to learn Python or TypeScript first?",
      "No. You can start with a graphical editor and a working firmware example. Learn a scripting language when a repeated task such as generating enclosure variants or scoring logs becomes worth automating."
    ],
    [
      "Can I skip the custom PCB entirely?",
      "Yes, if the development board meets size, mounting, supply and power requirements. Secure the connections, document its exact revision and repeat the closed-case tests on the finished assembly."
    ],
    [
      "How long should I allow for a second board spin?",
      "Request a fresh fabrication and delivery estimate. Add time to reproduce the fault, review changes, secure parts and rerun acceptance tests. Some enclosure and software work can continue while boards are in transit."
    ],
    [
      "What should I save after a failed prototype?",
      "Keep the failing unit, original exports, firmware, wiring photos and test conditions. Write a test that reproduces the fault, then run it against both the original and revised units."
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
