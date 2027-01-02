import type { Resource } from "../../resources";

export const reports = {
  "Game Boy link": {
    "title": "Game Boy link board that trades a Mew",
    "author": "@shin__hod",
    "url": "https://x.com/shin__hod/status/2138505521762300106",
    "tools": "Astra, microcontroller and Game Boy link cable",
    "fab": "JLCPCB, hand soldered",
    "outcome": "Working board; trades verified in-game",
    "lesson": "The agent chose parts that were hard to solder by hand. Specify the assembly method before layout and check package sizes. The builder cut a new link cable to preserve the original.",
    "order": "December 31, 2026"
  },
  "Muse synth": {
    "title": "Synth with an AI-designed PCB and a Meviy metal case",
    "author": "@NuCode",
    "url": "https://x.com/NuCode/status/2138479617677869506",
    "tools": "Muse, hardware synthesizer",
    "fab": "JLCPCB board and Meviy sheet-metal case",
    "outcome": "Working first sound test",
    "lesson": "Order the case with the first board to check connector fit. Listen to the physical audio output early. The builder heard a difference from the software plug-in before the interface was finished.",
    "order": "December 31, 2026"
  },
  "Family camera": {
    "title": "Family camera with a custom PCB",
    "author": "@ashirsc",
    "url": "https://x.com/ashirsc/status/2137645655514607719",
    "tools": "ESP32-P4, 2 MP camera, ring light, AI-assisted case design",
    "fab": "Perfboard in a printed tray, then a custom PCB",
    "outcome": "Working prototype with lid and button revisions",
    "lesson": "The first tray held a perfboard prototype. When the finished board arrived, the lid and buttons needed more work. Test the button travel with the lid closed before printing the final case.",
    "order": "October to December 2026"
  },
  "Trazo": {
    "title": "Trazo pen plotter",
    "author": "@aileenvl",
    "url": "https://x.com/aileenvl/status/2138683104273285208",
    "tools": "Raspberry Pi 5, Arduino Uno, Codex",
    "fab": "Borrowed 3D printer",
    "outcome": "Plotter demonstrated after repeated adjustments",
    "lesson": "The builder showed Codex photos and video of the plotter. Record the same pen stroke before and after each suggested adjustment so you can see whether it helped.",
    "order": "Built for meetups in Monterrey"
  },
  "Nazarov": {
    "title": "Boat controller and ESC",
    "author": "Yaroslav Nazarov",
    "url": "https://www.linkedin.com/posts/ynz_ive-recently-designed-and-ordered-two-custom-activity-7544562938485989376-3AtZ",
    "tools": "AI agents, ngspice, KiCad, Python checks",
    "fab": "JLCPCB",
    "outcome": "Both worked",
    "lesson": "Simulating startup under load exposed a power switch that passed both rule checks. Repeat the simulation after each revision.",
    "order": "5 PCBs each, 2 assembled with through-hole, 3 bare spares · About $130 per assembled ESC and about $250 per assembled controller · Lead times longer than advertised"
  },
  "Harizanov": {
    "title": "E-paper Zigbee sensor",
    "author": "Martin Harizanov",
    "url": "https://harizanov.com/2026/12/claude-code-pcb-design-worked-right-away/",
    "tools": "Claude Code, KiCad pcbnew Python, OpenSCAD, Zephyr",
    "fab": "JLCPCB",
    "outcome": "Both boards worked immediately",
    "lesson": "The thin cover stop broke on the first print. Try the latch on a physical case before finalizing it.",
    "order": "5 PCBs, 2 assembled · $123.29 before shipping and VAT. About EUR 30 of AI usage · 5 days of spare time to order. Arrived a few days later"
  },
  "TouchSynth": {
    "title": "TouchSynth analog synth",
    "author": "Tim (cpldcpu)",
    "url": "https://cpldcpu.github.io/2026/11/14/touchsynth/",
    "tools": "Claude Code, KiCad 10, ngspice, Freerouting",
    "fab": "JLCPCB",
    "outcome": "Worked, close to simulation",
    "lesson": "Amplifier gain came within 0.23 dB of simulation, but noise missed the target. Build in a path to measure the output.",
    "order": "Assembled boards · 19 hours of design. Arrived after two weeks"
  },
  "Inglot": {
    "title": "Halloween prop controller",
    "author": "Matt Inglot",
    "url": "https://mattinglot.substack.com/p/i-used-gpt-to-design-a-feature-packed",
    "tools": "Codex (GPT 5.6 Sol, GPT-6 Astra), KiCad",
    "fab": "JLCPCB",
    "outcome": "All major features worked",
    "lesson": "One trigger fired during USB uploads. Check what each output does while you flash firmware.",
    "order": "10 boards · About 2 months of part-time design"
  },
  "John": {
    "title": "MAX-M10S GNSS board",
    "author": "John",
    "url": "https://jlcpcb.com/hk/blog/max-m10s-gnss-ai-agent-pcb-design",
    "tools": "Claude Code, Codex, KiCad 10, Konnect",
    "fab": "JLCPCB",
    "outcome": "Both assembled boards passed",
    "lesson": "The receiver needed a passive antenna. The active one required power the board could not supply. Check accessories before rerouting.",
    "order": "5 PCBs, 2 assembled · About 5 weeks from design to test. Production 2026-09-30 to mid-October"
  },
  "KV-X": {
    "title": "Ten communication boards",
    "author": "KV-X大好きマン",
    "url": "https://note.com/fa_fa_fa/n/ncd0aeb44e508?hl=en",
    "tools": "Claude Code skills, KiCad",
    "fab": "JLCPCB",
    "outcome": "10 of 10 passed",
    "lesson": "A rotation table flipped parts. Inspect the placement preview, then repeat the same flashing and communication tests on every board.",
    "order": "10 assembled boards, 99 parts each · About $300 including shipping"
  },
  "A6M-Zero": {
    "title": "RP2350 e-ink board",
    "author": "A6M-Zero",
    "url": "https://a6mzero.com/posts/this-pcb-is-brought-to-you-by-fable-5/",
    "tools": "Fable 5, KiCad MCP, Freerouting",
    "fab": "JLCPCB",
    "outcome": "Worked",
    "lesson": "The upload preview exposed two package mismatches. Compare the exact flash and transistor packages with their pads.",
    "order": "5 assembled boards · EUR 130 · Delivery in a few days"
  },
  "Hutchison": {
    "title": "Kraftspa tub controller",
    "author": "Michael Hutchison",
    "url": "https://www.linkedin.com/pulse/human-loop-building-electronic-device-ai-agent-michael-hutchison-p1duc",
    "tools": "Claude Code, KiCad, ESP-IDF, OpenSCAD",
    "fab": "JLCPCB",
    "outcome": "Worked after fixes",
    "lesson": "The simulator missed swapped pins because the breadboard wires were also crossed. Test against the actual control panel.",
    "order": ""
  },
  "Astra": {
    "title": "Astra amplifier test",
    "author": "JLCPCB blog",
    "url": "https://jlcpcb.com/blog/gpt-6-astra-ai-designed-pcb-test",
    "tools": "GPT-6 Astra, EasyEDA Pro, KiCad",
    "fab": "JLCPCB",
    "outcome": "Played audio",
    "lesson": "The listening test established that the board played audio. Output power, distortion and temperature still needed measurement.",
    "order": ""
  },
  "Quilter": {
    "title": "Project Speedrun computer",
    "author": "Quilter with Sierra Circuits (Amit Bahl, Ben Jordan, Iryna Zhuravel)",
    "url": "https://www.quilter.ai/blog/ai-designed-motherboard-dfm-dfa-lessons",
    "tools": "Quilter",
    "fab": "Sierra Circuits",
    "outcome": "All 10 pairs ran",
    "lesson": "A replacement connector footprint had solder mask over plated holes. Inspect downloaded parts against the drawings.",
    "order": ""
  },
  "Böttger": {
    "title": "Sensor enclosure",
    "author": "Dominic Böttger",
    "url": "https://dominic-boettger.com/blog/3d-printed-case-with-claude-code-openscad/",
    "tools": "Claude Code, OpenSCAD",
    "fab": "Home printer",
    "outcome": "Fit after 3 prints",
    "lesson": "Unplugging USB pulled the board through the opening. A strut between two smaller windows held it in place.",
    "order": ""
  },
  "Groundrun": {
    "title": "Groundrun firmware testing",
    "author": "Adam Dunkels and the Groundrun team (reported by Useful AI)",
    "url": "https://usefulai.com/stories/adam-dunkels-claude-code-wireless-hardware",
    "tools": "Claude Code, hardware rigs",
    "fab": "n/a",
    "outcome": "Mistakes caught on hardware",
    "lesson": "Useful AI reports that an app showed success while boards still ran old firmware. Verify the version after restart under packet loss.",
    "order": ""
  },
  "Mouro": {
    "title": "pcb-agent Gerber checks",
    "author": "Rami Mouro",
    "url": "https://mouro.ai/blog/pcb-design-with-ai/",
    "tools": "Claude Code, KiCad, gerber-check",
    "fab": "not stated",
    "outcome": "Six designs manufactured",
    "lesson": "A later check found a socket facing into the board. Add each missed defect to the automated checks.",
    "order": ""
  },
  "Lao Fu": {
    "title": "HZ-CTL control board",
    "author": "Lao Fu",
    "url": "https://x.com/LaoFu_AI/status/2138858708730073360",
    "tools": "Claude, Codex, EasyEDA",
    "fab": "assembly house",
    "outcome": "Prototype built. Bring-up remained unresolved",
    "lesson": "The exported schematic showed 16 test points. The older layout in the same archive showed 39. Reopen the archive before upload.",
    "order": ""
  },
  "Diode": {
    "title": "Three Claude-designed devices",
    "author": "Anthropic and Diode",
    "url": "https://www.anthropic.com/research/claude-electronics-design",
    "tools": "Claude Fable 5.2, Zener",
    "fab": "Diode",
    "outcome": "All three worked",
    "lesson": "Wider mask openings fixed six thin slivers on the hub. Review each manufacturing warning before moving components.",
    "order": ""
  },
  "Matera": {
    "title": "KeyChainino board",
    "author": "Alessandro Matera",
    "url": "https://x.com/ale_matera/status/2123940298866758018",
    "tools": "Claude, KiCad",
    "fab": "not stated",
    "outcome": "Worked after bootloader rewrite",
    "lesson": "The boards came alive after a bootloader rewrite. Verify the boot sequence before ordering replacements.",
    "order": ""
  },
  "Imoto": {
    "title": "Serial bridge safety",
    "author": "Ken Imoto",
    "url": "https://kenimoto.dev/blog/claude-code-real-hardware-usb/",
    "tools": "Claude Code, MCP over USB serial",
    "fab": "n/a",
    "outcome": "Working bridge with limits",
    "lesson": "A wrong bus write can damage a device. Default to dry runs and restrict writes in the tool itself.",
    "order": ""
  },
  "agentpad13": {
    "title": "agentpad13 macropad",
    "author": "Iluvatar Labs",
    "url": "https://news.ycombinator.com/item?id=49453466",
    "tools": "Marvin research agent",
    "fab": "not stated",
    "outcome": "Built and working",
    "lesson": "Marvin tried different placements and routes within a budget. Give the agent cost limits before it selects parts.",
    "order": "Built macropads · About $40"
  }
};

export const checklist: { name: string; items: { number: number; text: string; refs: (keyof typeof reports)[] }[] }[] = [
  {
    "name": "Before design",
    "items": [
      {
        "number": 1,
        "text": "Write a specification with numbers, and have the agent list its assumptions. Vague specs led to over-engineering.",
        "refs": [
          "Inglot",
          "TouchSynth",
          "Mouro"
        ]
      },
      {
        "number": 2,
        "text": "State cost limits, quantity and assembly method up front.",
        "refs": [
          "Inglot",
          "Lao Fu",
          "agentpad13"
        ]
      },
      {
        "number": 3,
        "text": "Pull requirements from manufacturer documents and cite page numbers. Do not rely on memory or forums.",
        "refs": [
          "Mouro",
          "Hutchison",
          "John"
        ]
      },
      {
        "number": 4,
        "text": "Tell the design agent how you will assemble the board before layout. Check package sizes, hand-soldering finishes and parts the fab will skip.",
        "refs": [
          "Game Boy link",
          "John"
        ]
      }
    ]
  },
  {
    "name": "Schematic and parts",
    "items": [
      {
        "number": 5,
        "text": "Check every part's supply voltage, pinout and ratings against its datasheet.",
        "refs": [
          "John",
          "Inglot"
        ]
      },
      {
        "number": 6,
        "text": "Match each footprint to the package of the exact part number.",
        "refs": [
          "A6M-Zero",
          "Quilter"
        ]
      },
      {
        "number": 7,
        "text": "Check downloaded footprints against the datasheet land pattern, including solder mask on pads.",
        "refs": [
          "Inglot",
          "Quilter"
        ]
      },
      {
        "number": 8,
        "text": "Check microcontroller pin behaviour at boot and during flashing, not just the pin table.",
        "refs": [
          "Inglot"
        ]
      },
      {
        "number": 9,
        "text": "Check stock and lead time at design time and again on order day. Review every substitution.",
        "refs": [
          "John",
          "Lao Fu",
          "Mouro",
          "KV-X"
        ]
      },
      {
        "number": 10,
        "text": "Ask whether parts can be combined or removed, and keep only test points you can probe.",
        "refs": [
          "Lao Fu"
        ]
      }
    ]
  },
  {
    "name": "Simulation and review",
    "items": [
      {
        "number": 11,
        "text": "Simulate startup, brownout, shorts and load where the circuit has power stages.",
        "refs": [
          "Nazarov"
        ]
      },
      {
        "number": 12,
        "text": "Give each circuit block a simulation bench, scoped to one question.",
        "refs": [
          "TouchSynth",
          "Inglot"
        ]
      },
      {
        "number": 13,
        "text": "Run electrical rule checks (ERC) and repeat design rule checks (DRC), and remember they only check the rules that are set.",
        "refs": [
          "Nazarov",
          "John",
          "Mouro",
          "Astra"
        ]
      },
      {
        "number": 14,
        "text": "Prove the rules work by breaking a copy on purpose and checking the tool complains.",
        "refs": [
          "John",
          "Nazarov"
        ]
      },
      {
        "number": 15,
        "text": "Have a second agent or a different model review, and ask it to trace problems inward from the connectors.",
        "refs": [
          "John",
          "Lao Fu"
        ]
      },
      {
        "number": 16,
        "text": "Review routing and placement visually. DRC-clean can still be poor.",
        "refs": [
          "Inglot",
          "TouchSynth"
        ]
      }
    ]
  },
  {
    "name": "Layout and mechanics",
    "items": [
      {
        "number": 17,
        "text": "Give the agent a floorplan by functional block, and change layer count if routing cannot finish.",
        "refs": [
          "TouchSynth"
        ]
      },
      {
        "number": 18,
        "text": "If routing dead-ends, consider changing the pinout rather than pushing the router.",
        "refs": [
          "Lao Fu"
        ]
      },
      {
        "number": 19,
        "text": "Check connector orientation, rotation of polarized parts and pin 1 marks.",
        "refs": [
          "Mouro",
          "Quilter",
          "Nazarov"
        ]
      },
      {
        "number": 20,
        "text": "Export a 3D STEP model with all components and check fit, heights and clearances in the enclosure.",
        "refs": [
          "Nazarov",
          "Lao Fu",
          "John"
        ]
      },
      {
        "number": 21,
        "text": "For enclosures, use datasheet dimensions with sources, render and inspect, then print a test case. Order a sheet-metal case alongside the first board to check connector fit. Recheck the lid and button travel with the manufactured board installed.",
        "refs": [
          "Muse synth",
          "Family camera",
          "Böttger",
          "Harizanov"
        ]
      }
    ]
  },
  {
    "name": "Before ordering",
    "items": [
      {
        "number": 22,
        "text": "Freeze a release package with hashes, and keep later edits separate.",
        "refs": [
          "John"
        ]
      },
      {
        "number": 23,
        "text": "Unpack the exported package and confirm it holds the latest schematic, PCB and outputs.",
        "refs": [
          "Lao Fu"
        ]
      },
      {
        "number": 24,
        "text": "Rebuild connectivity from the exported Gerber and drill files and compare it with the schematic netlist.",
        "refs": [
          "Nazarov"
        ]
      },
      {
        "number": 25,
        "text": "Parse the exported Gerbers for outline, mounting holes, keepouts, plane layers, power widths and silkscreen inside the board.",
        "refs": [
          "Mouro"
        ]
      },
      {
        "number": 26,
        "text": "Simulate manufacturing tolerances such as drill misalignment and etching, and inject opens and shorts to prove the checker catches them.",
        "refs": [
          "Nazarov"
        ]
      },
      {
        "number": 27,
        "text": "Check the silkscreen in the Gerbers against the assembly drawing: designators, polarity, pin 1, connector labels.",
        "refs": [
          "Astra",
          "Mouro"
        ]
      },
      {
        "number": 28,
        "text": "Check the component placement list (CPL) against the fab's rotation convention, and explain CPL positions that are not on the bill of materials (BOM).",
        "refs": [
          "Nazarov",
          "KV-X",
          "Hutchison",
          "Lao Fu"
        ]
      },
      {
        "number": 29,
        "text": "Keep payment, order submission and messages to the fab under human approval.",
        "refs": [
          "John",
          "Harizanov",
          "KV-X",
          "Hutchison"
        ]
      }
    ]
  },
  {
    "name": "After ordering",
    "items": [
      {
        "number": 30,
        "text": "Review the fab's production files and placement preview before approving. Ask about any moved vias or changed parts.",
        "refs": [
          "John",
          "Nazarov"
        ]
      },
      {
        "number": 31,
        "text": "Watch the confirmation deadline.",
        "refs": [
          "John",
          "KV-X"
        ]
      },
      {
        "number": 32,
        "text": "Expect lead times that can run longer than advertised, including factory holidays.",
        "refs": [
          "Nazarov",
          "John"
        ]
      }
    ]
  },
  {
    "name": "Bring-up",
    "items": [
      {
        "number": 33,
        "text": "Inspect the board, then check for shorts between power and ground before plugging in.",
        "refs": [
          "A6M-Zero"
        ]
      },
      {
        "number": 34,
        "text": "Power up in a defined order and follow a written, repeatable procedure for every board.",
        "refs": [
          "KV-X",
          "TouchSynth"
        ]
      },
      {
        "number": 35,
        "text": "If it does not work, check firmware, bootloader, programming, accessories and test setup before blaming the board.",
        "refs": [
          "Matera",
          "John",
          "Hutchison"
        ]
      },
      {
        "number": 36,
        "text": "Test on the real hardware under realistic conditions. For audio boards, listen through the actual digital-to-analog converter. Show the agent a photo or video of the fault, then test one suggested adjustment at a time.",
        "refs": [
          "Muse synth",
          "Trazo",
          "Hutchison",
          "Groundrun"
        ]
      },
      {
        "number": 37,
        "text": "Give agents that control hardware limits: allowlists, dry runs and tests they cannot edit.",
        "refs": [
          "Imoto",
          "Groundrun"
        ]
      },
      {
        "number": 38,
        "text": "Turn every failure into a new automated check and a note for the next revision.",
        "refs": [
          "Mouro",
          "Nazarov",
          "Groundrun"
        ]
      }
    ]
  }
];

export const guide: Resource = {
  rows: [
  [
    "Nazarov",
    "5 PCBs each, 2 assembled with through-hole, 3 bare spares",
    "About $130 per assembled ESC and about $250 per assembled controller",
    "Lead times longer than advertised"
  ],
  [
    "Harizanov",
    "5 PCBs, 2 assembled",
    "$123.29 before shipping and VAT. About EUR 30 of AI usage",
    "5 days of spare time to order. Arrived a few days later"
  ],
  [
    "TouchSynth",
    "Assembled boards",
    "Not stated",
    "19 hours of design. Arrived after two weeks"
  ],
  [
    "Inglot",
    "10 boards",
    "Not stated",
    "About 2 months of part-time design"
  ],
  [
    "John GNSS",
    "5 PCBs, 2 assembled",
    "Not stated",
    "About 5 weeks from design to test. Production 2026-09-30 to mid-October"
  ],
  [
    "KV-X",
    "10 assembled boards, 99 parts each",
    "About $300 including shipping",
    "Not stated"
  ],
  [
    "A6M-Zero",
    "5 assembled boards",
    "EUR 130",
    "Delivery in a few days"
  ],
  [
    "agentpad13",
    "Built macropads",
    "About $40",
    "Not stated"
  ]
],
  section: "guides",
  slug: "vibe-hardware-lessons",
  title: "Lessons from real AI-designed hardware builds",
  answer: "Across 22 build reports, AI agents helped turn briefs into working boards, cases and firmware. The builders caught costly mistakes by simulating startup under load, checking the files the factory would use and testing on real hardware. In one boat controller revision, the power switch passed both rule checks but failed the startup simulation.",
  art: "layers",
  checkedOn: "2027-01-01",
  link: "/guides/vibe-hardware",
  related: ["/blog/ai-pcb-design-tools", "/guides/prototype-to-manufacturing", "/blog/how-to-order-pcb-from-jlcpcb", "/tools/pcb-art", "/guides/pcb-art"],
  sources: Object.values(reports).map(r => [r.author, r.url]),
  referenceTitle: "Reported costs and lead times",
  headers: ["Report", "Order", "Cost", "Time"],
  notes: [
    ["Common PCB failures and fixes", "Start with the last thing you verified. A rule check, a factory preview and a bench test each answer a different question."],
    ["### The board passes ERC and DRC but fails at startup", "Simulate the power switch with the load attached. Check rule exceptions too. On John’s receiver, an exception for a narrow section of trace let the clearance drop from 1 mm to about 0.151 mm elsewhere."],
    ["### Parts turn around in the assembly preview", "Compare pin 1 and polarity with the factory preview. Nazarov needed 40 rotation corrections and 13 center offsets across 41 parts. Check the factory convention before applying offsets to a [pick-and-place file](/glossary/cpl-pick-and-place)."],
    ["### The package misses the pads", "A6M-Zero spotted a wide SOIC-8 flash chip on SOP-8 pads. Match the package drawing to the footprint for the exact part number, including replacements."],
    ["### The case fits on screen but the plug won’t go in", "Measure the real connector and check which side takes the cable. Böttger’s first print assumed the connectors plugged in from above. They plugged in underneath."],
    ["### Labels disappear after export", "Compare the silkscreen in the [Gerbers](/glossary/gerbers) with the assembly drawing. The amplifier’s labels were added during export. Plotting again from KiCad lost them."],
    ["### A stocked part cannot be assembled", "Confirm the assembly house accepts each part before you commit to a layout. John removed the backup circuit after the assembler ruled out supercapacitors and batteries. Include sourcing in your [manufacturing and assembly review](/glossary/dfm-dfa)."],
    ["### The board appears dead", "Check the flashed version after restarting, then try the specified accessories. A bootloader rewrite revived KeyChainino. A passive antenna let John’s receiver find satellites."],
  ],
  faq: [
    ["Can an AI-designed board work on its first revision?", "Yes. Both of Harizanov’s assembled sensors worked immediately. The printed case still needed stronger stops. These selected reports cannot establish a success rate."],
    ["How can I tell if my design rules work?", "Make a copy, deliberately shrink a clearance and run the checker. If it stays quiet, inspect the rule and its exceptions before trusting the original result."],
    ["What should I save before I order?", "Keep the schematic, board, Gerbers, drills, parts list and placement file together. Reopen the archive and record file hashes so you can identify exactly what you sent."],
    ["How much should I budget for assembly?", "Compare orders with the same scope. Harizanov paid $123.29 for five boards with two assembled before shipping and VAT. KV-X paid about $300 including shipping for ten assembled boards."],
    ["Can an agent place the order?", "Harizanov and KV-X let the agent prepare the cart. Keep submission, payment and factory approvals with a person who can check the final files."],
    ["How do I verify a firmware update?", "Restart the target and read back the running version. Groundrun saw an app report success after packet loss even though the device still ran the old firmware."],
  ],
};
