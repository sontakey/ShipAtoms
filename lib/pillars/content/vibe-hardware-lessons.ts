import type { Resource } from "../../resources";

export const reports = {
  "Hologram cube": {
    "title": "ESP32-S31 hologram cube prototype",
    "author": "@NebulaInscribe",
    "url": "https://x.com/NebulaInscribe/status/2139243737553522888",
    "tools": "ESP32-S31 board, 1.3-inch 240x240 TFT screen, glass prism, Dupont jumper wires",
    "fab": "Breadboard and glass prism",
    "outcome": "Working display, case unfinished",
    "lesson": "A loose jumper took nearly two hours to find. Reseat the leads before changing code. The first beam splitter failed to produce the effect, so test the replacement before printing the case.",
    "order": "2027-01-02"
  },
  "K1C mount": {
    "title": "AI-designed multicolor kit for a Creality K1C",
    "author": "@mtorores",
    "url": "https://x.com/mtorores/status/2135019963693883435",
    "tools": "AI coding agent, build123d, 3D printing, Creality K1C, Creality CFS, Creality extruder kit",
    "fab": "3D-printed mounts",
    "outcome": "Over 600 color changes in a print",
    "lesson": "The purge mount hit gussets behind the rear screw support. Give the agent the surrounding geometry, print one mount and show it exactly where the parts collide.",
    "order": "2026-12-21"
  },
  "Robot bin": {
    "title": "Mobile trash bin that catches thrown objects",
    "author": "Y.Ohara (f18c052f)",
    "url": "https://github.com/f18c052f/smart-trashbox-tribute",
    "tools": "Raspberry Pi 4, Intel RealSense D435, ESP32, ESP-NOW, hand-soldered perfboard, 3D printing",
    "fab": "Hand-soldered perfboard and printed parts",
    "outcome": "Caught 4 of 12 throws beyond 70 cm",
    "lesson": "The wheels slipped on fast starts. The builder used the depth camera to correct position. Dark objects registered late. The project uses MIT terms, but its bundled Bluetooth library allows only personal, noncommercial use.",
    "order": "2027-01-01"
  },
  "Game Boy link": {
    "title": "Game Boy link board that trades a Mew",
    "author": "@shin__hod",
    "url": "https://x.com/shin__hod/status/2138505521762300106",
    "tools": "Astra, microcontroller and Game Boy link cable",
    "fab": "JLCPCB, hand soldered",
    "outcome": "Working board; trades verified in-game",
    "lesson": "The agent picked parts too small to solder by hand. Set the assembly method and package sizes before layout. The builder cut a new link cable to keep the original intact.",
    "order": "December 31, 2026"
  },
  "Muse synth": {
    "title": "Synth with an AI-designed PCB and a Meviy metal case",
    "author": "@NuCode",
    "url": "https://x.com/NuCode/status/2138479617677869506",
    "tools": "Muse, hardware synthesizer",
    "fab": "JLCPCB board and Meviy sheet-metal case",
    "outcome": "Working first sound test",
    "lesson": "Order the case with the first board to check connector fit. Listen to the real audio output early. It sounded different from the software plug-in.",
    "order": "December 31, 2026"
  },
  "Family camera": {
    "title": "Family camera with a custom PCB",
    "author": "@ashirsc",
    "url": "https://x.com/ashirsc/status/2137645655514607719",
    "tools": "ESP32-P4, 2 MP camera, ring light, AI-assisted case design",
    "fab": "Perfboard in a printed tray, then a custom PCB",
    "outcome": "Working prototype with lid and button revisions",
    "lesson": "The lid and buttons needed rework once the real board replaced the perfboard. Test button travel with the lid closed before the final print.",
    "order": "October to December 2026"
  },
  "Trazo": {
    "title": "Trazo pen plotter",
    "author": "@aileenvl",
    "url": "https://x.com/aileenvl/status/2138683104273285208",
    "tools": "Raspberry Pi 5, Arduino Uno, Codex",
    "fab": "Borrowed 3D printer",
    "outcome": "Plotter demonstrated after repeated adjustments",
    "lesson": "The builder showed Codex photos and video of the plotter. Record the same pen stroke before and after each change to see if it helped.",
    "order": "Built for meetups in Monterrey"
  },
  "Nazarov": {
    "title": "Boat controller and ESC",
    "author": "Yaroslav Nazarov",
    "url": "https://www.linkedin.com/posts/ynz_ive-recently-designed-and-ordered-two-custom-activity-7544562938485989376-3AtZ",
    "tools": "AI agents, ngspice, KiCad, Python checks",
    "fab": "JLCPCB",
    "outcome": "Both worked",
    "lesson": "A startup simulation under load caught a power switch that passed both rule checks. Rerun it after every revision.",
    "order": "5 PCBs each, 2 assembled with through-hole, 3 bare spares · About $130 per assembled ESC and about $250 per assembled controller · Lead times longer than advertised"
  },
  "Harizanov": {
    "title": "E-paper Zigbee sensor",
    "author": "Martin Harizanov",
    "url": "https://harizanov.com/2026/12/claude-code-pcb-design-worked-right-away/",
    "tools": "Claude Code, KiCad pcbnew Python, OpenSCAD, Zephyr",
    "fab": "JLCPCB",
    "outcome": "Both boards worked immediately",
    "lesson": "The thin cover stop broke on the first print. Test the latch on a printed case first.",
    "order": "5 PCBs, 2 assembled · $123.29 before shipping and VAT. About EUR 30 of AI usage · 5 days of spare time to order. Arrived a few days later"
  },
  "TouchSynth": {
    "title": "TouchSynth analog synth",
    "author": "Tim (cpldcpu)",
    "url": "https://cpldcpu.github.io/2026/11/14/touchsynth/",
    "tools": "Claude Code, KiCad 10, ngspice, Freerouting",
    "fab": "JLCPCB",
    "outcome": "Worked, close to simulation",
    "lesson": "Gain landed within 0.23 dB of simulation, but noise missed the target. Add a way to measure the output.",
    "order": "Assembled boards · 19 hours of design. Arrived after two weeks"
  },
  "Inglot": {
    "title": "Halloween prop controller",
    "author": "Matt Inglot",
    "url": "https://mattinglot.substack.com/p/i-used-gpt-to-design-a-feature-packed",
    "tools": "Codex (GPT 5.6 Sol, GPT-6 Astra), KiCad",
    "fab": "JLCPCB",
    "outcome": "All major features worked",
    "lesson": "One trigger fired during USB uploads. Check each output while you flash.",
    "order": "10 boards · About 2 months of part-time design"
  },
  "John": {
    "title": "MAX-M10S GNSS board",
    "author": "John",
    "url": "https://jlcpcb.com/hk/blog/max-m10s-gnss-ai-agent-pcb-design",
    "tools": "Claude Code, Codex, KiCad 10, Konnect",
    "fab": "JLCPCB",
    "outcome": "Both assembled boards passed",
    "lesson": "The board could not power the active antenna, so it needed a passive one. Check accessories before you reroute.",
    "order": "5 PCBs, 2 assembled · About 5 weeks from design to test. Production 2026-09-30 to mid-October"
  },
  "KV-X": {
    "title": "Ten communication boards",
    "author": "KV-X大好きマン",
    "url": "https://note.com/fa_fa_fa/n/ncd0aeb44e508?hl=en",
    "tools": "Claude Code skills, KiCad",
    "fab": "JLCPCB",
    "outcome": "10 of 10 passed",
    "lesson": "A rotation table flipped parts. Check the placement preview, then run the same flash and link tests on every board.",
    "order": "10 assembled boards, 99 parts each · About $300 including shipping"
  },
  "A6M-Zero": {
    "title": "RP2350 e-ink board",
    "author": "A6M-Zero",
    "url": "https://a6mzero.com/posts/this-pcb-is-brought-to-you-by-fable-5/",
    "tools": "Fable 5, KiCad MCP, Freerouting",
    "fab": "JLCPCB",
    "outcome": "Worked",
    "lesson": "The upload preview showed two package mismatches. Match the exact flash and transistor packages to their pads.",
    "order": "5 assembled boards · EUR 130 · Delivery in a few days"
  },
  "Hutchison": {
    "title": "Kraftspa tub controller",
    "author": "Michael Hutchison",
    "url": "https://www.linkedin.com/pulse/human-loop-building-electronic-device-ai-agent-michael-hutchison-p1duc",
    "tools": "Claude Code, KiCad, ESP-IDF, OpenSCAD",
    "fab": "JLCPCB",
    "outcome": "Worked after fixes",
    "lesson": "The breadboard wires were crossed too, so the simulator missed swapped pins. Test on the real control panel.",
    "order": ""
  },
  "Astra": {
    "title": "Astra amplifier test",
    "author": "JLCPCB blog",
    "url": "https://jlcpcb.com/blog/gpt-6-astra-ai-designed-pcb-test",
    "tools": "GPT-6 Astra, EasyEDA Pro, KiCad",
    "fab": "JLCPCB",
    "outcome": "Played audio",
    "lesson": "A listening test showed it played audio. Power, distortion and temperature were not measured.",
    "order": ""
  },
  "Quilter": {
    "title": "Project Speedrun computer",
    "author": "Quilter with Sierra Circuits (Amit Bahl, Ben Jordan, Iryna Zhuravel)",
    "url": "https://www.quilter.ai/blog/ai-designed-motherboard-dfm-dfa-lessons",
    "tools": "Quilter",
    "fab": "Sierra Circuits",
    "outcome": "All 10 pairs ran",
    "lesson": "A replacement connector footprint had solder mask over plated holes. Check downloaded parts against their drawings.",
    "order": ""
  },
  "Böttger": {
    "title": "Sensor enclosure",
    "author": "Dominic Böttger",
    "url": "https://dominic-boettger.com/blog/3d-printed-case-with-claude-code-openscad/",
    "tools": "Claude Code, OpenSCAD",
    "fab": "Home printer",
    "outcome": "Fit after 3 prints",
    "lesson": "Unplugging USB pulled the board through the opening. A strut between two smaller windows fixed it.",
    "order": ""
  },
  "Groundrun": {
    "title": "Groundrun firmware testing",
    "author": "Adam Dunkels and the Groundrun team (reported by Useful AI)",
    "url": "https://usefulai.com/stories/adam-dunkels-claude-code-wireless-hardware",
    "tools": "Claude Code, hardware rigs",
    "fab": "n/a",
    "outcome": "Mistakes caught on hardware",
    "lesson": "Per Useful AI, an app showed success while boards still ran old firmware. Read the version after restart, with packet loss.",
    "order": ""
  },
  "Mouro": {
    "title": "pcb-agent Gerber checks",
    "author": "Rami Mouro",
    "url": "https://mouro.ai/blog/pcb-design-with-ai/",
    "tools": "Claude Code, KiCad, gerber-check",
    "fab": "not stated",
    "outcome": "Six designs manufactured",
    "lesson": "A later check found a socket facing into the board. Turn each missed defect into a check.",
    "order": ""
  },
  "Lao Fu": {
    "title": "HZ-CTL control board",
    "author": "Lao Fu",
    "url": "https://x.com/LaoFu_AI/status/2138858708730073360",
    "tools": "Claude, Codex, EasyEDA",
    "fab": "assembly house",
    "outcome": "Prototype built. Bring-up remained unresolved",
    "lesson": "The exported schematic had 16 test points, but the older layout in the same archive had 39. Reopen the archive before upload.",
    "order": ""
  },
  "Diode": {
    "title": "Three Claude-designed devices",
    "author": "Anthropic and Diode",
    "url": "https://www.anthropic.com/research/claude-electronics-design",
    "tools": "Claude Fable 5.2, Zener",
    "fab": "Diode",
    "outcome": "All three worked",
    "lesson": "Wider mask openings fixed six thin slivers on the hub. Read each fab warning before moving parts.",
    "order": ""
  },
  "Matera": {
    "title": "KeyChainino board",
    "author": "Alessandro Matera",
    "url": "https://x.com/ale_matera/status/2123940298866758018",
    "tools": "Claude, KiCad",
    "fab": "not stated",
    "outcome": "Worked after bootloader rewrite",
    "lesson": "A bootloader rewrite brought the boards to life. Check the boot sequence before you reorder.",
    "order": ""
  },
  "Imoto": {
    "title": "Serial bridge safety",
    "author": "Ken Imoto",
    "url": "https://kenimoto.dev/blog/claude-code-real-hardware-usb/",
    "tools": "Claude Code, MCP over USB serial",
    "fab": "n/a",
    "outcome": "Working bridge with limits",
    "lesson": "A wrong bus write can damage a device. Make dry runs the default and limit writes in the tool.",
    "order": ""
  },
  "agentpad13": {
    "title": "agentpad13 macropad",
    "author": "Iluvatar Labs",
    "url": "https://news.ycombinator.com/item?id=49453466",
    "tools": "Marvin research agent",
    "fab": "not stated",
    "outcome": "Built and working",
    "lesson": "Marvin tried placements and routes within a budget. Set cost limits before the agent picks parts.",
    "order": "Built macropads · About $40"
  }
};

export const checklist: { name: string; items: { number: number; text: string; refs: (keyof typeof reports)[] }[] }[] = [
  {
    "name": "Before design",
    "items": [
      {
        "number": 1,
        "text": "Write a spec with numbers and have the agent list its assumptions. Vague specs led to over-engineering.",
        "refs": [
          "Inglot",
          "TouchSynth",
          "Mouro"
        ]
      },
      {
        "number": 2,
        "text": "State cost limits, quantity and assembly method up front. Check each bundled library for separate license limits.",
        "refs": [
          "Robot bin",
          "Inglot",
          "Lao Fu",
          "agentpad13"
        ]
      },
      {
        "number": 3,
        "text": "Take requirements from manufacturer documents, with page numbers, not memory or forums.",
        "refs": [
          "Mouro",
          "Hutchison",
          "John"
        ]
      },
      {
        "number": 4,
        "text": "Tell the agent how you will assemble the board before layout. Check package sizes, hand-solder finishes and parts the fab skips.",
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
        "text": "Check each part's supply voltage, pinout and ratings against its datasheet.",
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
        "text": "Check downloaded footprints against the datasheet land pattern, including mask on pads.",
        "refs": [
          "Inglot",
          "Quilter"
        ]
      },
      {
        "number": 8,
        "text": "Check what microcontroller pins do at boot and while flashing, not just the pin table.",
        "refs": [
          "Inglot"
        ]
      },
      {
        "number": 9,
        "text": "Check stock and lead time while designing and again on order day. Review every substitution.",
        "refs": [
          "John",
          "Lao Fu",
          "Mouro",
          "KV-X"
        ]
      },
      {
        "number": 10,
        "text": "Cut or combine parts where you can. Keep only test points you can probe.",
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
        "text": "Simulate startup, brownout, shorts and load on any power stage.",
        "refs": [
          "Nazarov"
        ]
      },
      {
        "number": 12,
        "text": "Give each circuit block its own simulation bench for one question.",
        "refs": [
          "TouchSynth",
          "Inglot"
        ]
      },
      {
        "number": 13,
        "text": "Run electrical rule checks (ERC) and design rule checks (DRC) again. They only catch the rules you set.",
        "refs": [
          "Nazarov",
          "John",
          "Mouro",
          "Astra"
        ]
      },
      {
        "number": 14,
        "text": "Break a copy on purpose and confirm the checker complains.",
        "refs": [
          "John",
          "Nazarov"
        ]
      },
      {
        "number": 15,
        "text": "Have a second agent or model review it, tracing problems inward from the connectors.",
        "refs": [
          "John",
          "Lao Fu"
        ]
      },
      {
        "number": 16,
        "text": "Look at the routing and placement. A DRC-clean board can still be poor.",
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
        "text": "Give the agent a floorplan by block. Add layers if routing cannot finish.",
        "refs": [
          "TouchSynth"
        ]
      },
      {
        "number": 18,
        "text": "If routing dead-ends, change the pinout instead of pushing the router.",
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
        "text": "Export a 3D STEP model with all parts and check fit, heights and clearances in the case.",
        "refs": [
          "Nazarov",
          "Lao Fu",
          "John"
        ]
      },
      {
        "number": 21,
        "text": "Build cases from sourced datasheet dimensions, render them, then print a test case. Order a sheet-metal case with the first board. Recheck the lid and button travel with the real board inside. Check behind each mounting hole for ribs or gussets. Print one mount first and show the agent any interference.",
        "refs": [
          "K1C mount",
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
        "text": "Freeze a release package with hashes. Keep later edits apart.",
        "refs": [
          "John"
        ]
      },
      {
        "number": 23,
        "text": "Unpack the export and confirm it holds the latest schematic, PCB and outputs.",
        "refs": [
          "Lao Fu"
        ]
      },
      {
        "number": 24,
        "text": "Rebuild connectivity from the Gerber and drill files and compare it with the netlist.",
        "refs": [
          "Nazarov"
        ]
      },
      {
        "number": 25,
        "text": "Parse the Gerbers for outline, mounting holes, keepouts, planes, power widths and silkscreen on the board.",
        "refs": [
          "Mouro"
        ]
      },
      {
        "number": 26,
        "text": "Simulate drill misalignment and etching. Inject opens and shorts to prove the checker catches them.",
        "refs": [
          "Nazarov"
        ]
      },
      {
        "number": 27,
        "text": "Match the Gerber silkscreen to the assembly drawing: designators, polarity, pin 1, connector labels.",
        "refs": [
          "Astra",
          "Mouro"
        ]
      },
      {
        "number": 28,
        "text": "Check the placement list (CPL) against the fab's rotation convention. Explain any CPL entry missing from the bill of materials (BOM).",
        "refs": [
          "Nazarov",
          "KV-X",
          "Hutchison",
          "Lao Fu"
        ]
      },
      {
        "number": 29,
        "text": "A person approves payment, order submission and messages to the fab.",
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
        "text": "Review the fab's production files and placement preview before you approve. Ask about moved vias or changed parts.",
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
        "text": "Expect lead times longer than advertised, including factory holidays.",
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
        "text": "Inspect the board and check power to ground for shorts before you plug in.",
        "refs": [
          "A6M-Zero"
        ]
      },
      {
        "number": 34,
        "text": "Power up in a set order, with the same written steps for every board.",
        "refs": [
          "KV-X",
          "TouchSynth"
        ]
      },
      {
        "number": 35,
        "text": "If it fails, check firmware, bootloader, programming, accessories and test setup before the board. Reseat jumpers before debugging code. Test the beam splitter before printing an optical housing.",
        "refs": [
          "Hologram cube",
          "Matera",
          "John",
          "Hutchison"
        ]
      },
      {
        "number": 36,
        "text": "Test real hardware in real conditions. For audio, listen through the actual digital-to-analog converter. Show the agent a photo or video of the fault and try one fix at a time. On fast starts, compare wheel travel with camera measurements to catch slip.",
        "refs": [
          "Robot bin",
          "Muse synth",
          "Trazo",
          "Hutchison",
          "Groundrun"
        ]
      },
      {
        "number": 37,
        "text": "Limit agents that drive hardware: allowlists, dry runs and tests they cannot edit.",
        "refs": [
          "Imoto",
          "Groundrun"
        ]
      },
      {
        "number": 38,
        "text": "Turn every failure into a new check and a note for the next revision.",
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
  answer: "These 25 reports cover AI-assisted designs and hands-on tests of boards, cases and robots. Builders caught costly AI PCB design mistakes by simulating startup under load, checking the factory files and testing real hardware. One boat controller's power switch passed both rule checks and still failed the startup simulation.",
  art: "layers",
  checkedOn: "2027-01-02",
  link: "/guides/vibe-hardware",
  related: ["/blog/ai-pcb-design-tools", "/guides/prototype-to-manufacturing", "/blog/how-to-order-pcb-from-jlcpcb", "/tools/pcb-art", "/guides/pcb-art"],
  sources: Object.values(reports).map(r => [r.author, r.url]),
  referenceTitle: "Reported costs and lead times",
  headers: ["Report", "Order", "Cost", "Time"],
  notes: [
    ["Common PCB failures and fixes", "Start from the last thing you verified. Rule checks, factory previews and bench tests each answer a different question."],
    ["### The board passes ERC and DRC but fails at startup", "Simulate the power switch with the load attached, and check rule exceptions. On John’s receiver, one exception for a narrow trace let clearance drop from 1 mm to about 0.151 mm elsewhere."],
    ["### Parts turn around in the assembly preview", "Compare pin 1 and polarity with the factory preview. Nazarov needed 40 rotation fixes and 13 center offsets across 41 parts. Learn the factory convention before you edit a [pick-and-place file](/glossary/cpl-pick-and-place)."],
    ["### The package misses the pads", "A6M-Zero caught a wide SOIC-8 flash chip on SOP-8 pads. Match the footprint to the exact part number's package, replacements included."],
    ["### The case fits on screen but the plug won’t go in", "Measure the real connector and check which side takes the cable. Böttger’s first print assumed the plugs went in from above. They went in underneath."],
    ["### Labels disappear after export", "Compare the [Gerbers](/glossary/gerbers) silkscreen with the assembly drawing. The amplifier’s labels were added at export, so replotting from KiCad lost them."],
    ["### A stocked part cannot be assembled", "Confirm the assembler accepts each part before layout. John dropped the backup circuit when the assembler ruled out supercapacitors and batteries. Put sourcing in your [manufacturing and assembly review](/glossary/dfm-dfa)."],
    ["### The board appears dead", "Read the flashed version after a restart, then try the specified accessories. A bootloader rewrite revived KeyChainino. A passive antenna let John’s receiver find satellites."],
  ],
  faq: [
    ["Can an AI-designed board work on its first revision?", "Yes. Both of Harizanov’s assembled sensors worked at once, though the case needed stronger stops. These hand-picked reports can't give a success rate."],
    ["How can I tell if my design rules work?", "Shrink a clearance in a copy and run the checker. If it stays quiet, fix the rule or its exceptions before you trust the result."],
    ["What should I save before I order?", "Keep the schematic, board, Gerbers, drills, parts list and placement file together. Reopen the archive and record hashes so you know exactly what you sent."],
    ["How much should I budget for assembly?", "Compare like for like. Harizanov paid $123.29 for five boards, two assembled, before shipping and VAT. KV-X paid about $300 with shipping for ten assembled boards."],
    ["Can an agent place the order?", "Harizanov and KV-X let the agent fill the cart. A person who can check the final files should submit, pay and approve."],
    ["How do I verify a firmware update?", "Restart the target and read back the running version. Groundrun saw an app report success after packet loss while the device still ran old firmware."],
  ],
};
