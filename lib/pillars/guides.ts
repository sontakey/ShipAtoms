import type { Resource } from "../resources";
const base = {
  section: "guides",
  art: "layers",
  checkedOn: null,
  link: "/guides/prompt-to-hardware-prototype",
};
export const guides: Resource[] = [
  {
    ...base,
    slug: "ai-cad-and-3d-printing",
    title: "AI CAD and 3D printing for electronics enclosures",
    answer:
      "Give your CAD tool the board outline, mounting holes and cable dimensions. Ask for an editable model, then print just the wall around the port. That small piece tells you whether a full enclosure is worth printing.",
    headers: ["Design choice", "Use it for", "Failure to check"],
    rows: [
      [
        "build123d",
        "A Python model with repeated bosses and cutouts",
        "A fillet consumes the thin wall next to a hole",
      ],
      [
        "CadQuery",
        "A family of cases driven by a board-size table",
        "A face selector moves after a dimension changes",
      ],
      [
        "Printed snap",
        "Tool-free access with few opening cycles",
        "The hook splits across layer lines",
      ],
      [
        "Heat-set insert",
        "A lid removed for regular service",
        "The boss bulges into the board edge",
      ],
    ],
    notes: [
      [
        "1. Establish a common origin",
        "Start with the board STEP file from [AI PCB design](/guides/prompt-to-pcb). Choose a mounting hole as the origin and a second hole to set direction. Measure connector height from the seating plane. A drawing viewed from below can quietly swap left and right.",
      ],
      [
        "2. Ask for constraints you can edit",
        "Try this request in a [text to CAD workflow](/blog/text-to-cad). Build a tray from board length, width and thickness. Keep wall thickness independent of board clearance. Place each screw boss from a hole coordinate. Return a list of unknown dimensions. Change the width and check that the port stays on its connector. Compare [build123d and CadQuery](/guides/build123d) if you want the model in version control.",
      ],
      [
        "3. Print a section through the problem",
        "For a first [3D printed enclosure](/blog/3d-printed-enclosure), slice a strip containing one boss and the port. Print three labeled openings at different offsets using the final material and orientation. Seat the board on its standoffs and check that the plug shoulders clear the wall. The [3D printing for beginners guide](/blog/3d-printing-for-beginners) covers printer setup.",
      ],
      [
        "4. Test closure with the cable installed",
        "For [snap fit 3D printing](/guides/snap-fit-3d-printing), flex a sample hook in its printed orientation. For a [heat-set insert](/glossary/heat-set-insert), use the insert maker’s pilot dimensions and practice on a spare boss away from electronics. Close the lid with a strip of paper over the tallest part. Trapped paper flags a clearance problem before the [pilot build](/guides/prototype-to-manufacturing).",
      ],
    ],
    faq: [
      [
        "What is code-first CAD?",
        "A script describes geometry and constraints. Change one named dimension and rebuild all affected parts.",
      ],
      [
        "Which file goes to the slicer?",
        "Use a supported mesh such as 3MF. Keep the source model and STEP file for later mechanical changes.",
      ],
      [
        "How much clearance should I add?",
        "Measure a coupon on your machine. For a centered opening, half the difference between the opening and plug widths is the clearance on each side.",
      ],
      [
        "Why does a printed hole come out small?",
        "Check first-layer spread, seam position and extrusion calibration. Measure at several depths before changing the entire model scale.",
      ],
      [
        "When should I split the case?",
        "Split it when supports would trap material inside, or when the board cannot slide past the connector lip during assembly.",
      ],
    ],
    sources: [
      [
        "build123d documentation",
        "https://build123d.readthedocs.io/en/latest/",
      ],
      ["CadQuery documentation", "https://cadquery.readthedocs.io/en/latest/"],
      ["Prusa additive manufacturing guides", "https://help.prusa3d.com/"],
    ],
  },
  {
    ...base,
    slug: "esp32-and-embedded-hardware",
    title: "ESP32 hardware development guide",
    answer:
      "Start with a USB development board and one input. Flash a serial example, save the boot log and confirm the input still works after a cold start. Add Wi-Fi and battery power only after that test passes.",
    headers: ["Platform", "Choose when", "Before wiring"],
    rows: [
      [
        "ESP32-C3",
        "A button or relay needs Wi-Fi and Bluetooth LE",
        "Check boot straps and available GPIO on the exact module",
      ],
      [
        "ESP32-S3",
        "You need native USB device functions or a camera",
        "Confirm memory variant and which USB port reaches the chip",
      ],
      [
        "M5Stack Cardputer",
        "A keyboard and screen are part of the experiment",
        "Check which pins the built-in peripherals share",
      ],
      [
        "Arduino Uno R3",
        "You already have compatible 5 V shields",
        "Check level conversion before connecting 3.3 V peripherals",
      ],
    ],
    notes: [
      [
        "1. Pick the smallest useful experiment",
        "Try a button that publishes its state. Compare [ESP32-S3 vs ESP32-C3](/compare/esp32-s3-vs-esp32-c3) for USB and memory, or [Arduino vs ESP32](/compare/arduino-vs-esp32) for an existing shield. Browse [ESP32 projects for beginners](/blog/esp32-projects-for-beginners) for a known wiring diagram.",
      ],
      [
        "2. Make a pin ledger",
        "Copy the silk label, GPIO number, boot function and idle level from the board schematic. Check the [ESP32 pinout](/tools/esp32-pinout). Pick a free input with a pull-up and wire the button to ground with power disconnected. In the [ESP32 simulator](/tools/esp32-simulator), check both transitions. A simulation cannot reveal a weak cable.",
      ],
      [
        "3. Establish a recovery path",
        "Follow [how to flash ESP32 boards](/how-to-flash) for the exact board. Unplug it to identify which serial port disappears. Flash the smallest example, reset and capture the first boot lines. If the board disappears after flashing, disconnect accessories and use the board’s documented download mode.",
      ],
      [
        "4. Test a missing network",
        "For [ESP32 Home Assistant projects](/blog/esp32-home-assistant-projects), log a sequence number with each press. Reboot the access point and check for duplicate events on reconnect. For a battery node, measure time spent reconnecting and use the [battery life calculator](/tools/battery-life-calculator) before shrinking it into [wearable hardware](/guides/open-source-wearable-hardware).",
      ],
    ],
    faq: [
      [
        "Can I use the Arduino IDE?",
        "Yes. Install Espressif’s board support and select the correct target and flash settings.",
      ],
      [
        "Why does boot fail with the button held?",
        "A strapping input may be sampled during reset. Move the button to a documented free pin and retest both states.",
      ],
      [
        "Can a 5 V sensor connect directly?",
        "Check the output voltage and any pull-ups. Use a suitable level shifter if the signal exceeds the input rating.",
      ],
      [
        "What limits ESP32 battery life?",
        "Radio retries, regulator idle current, LEDs and USB bridges can dominate. Measure at the battery input over a complete cycle.",
      ],
      [
        "When is a custom board useful?",
        "Move to a custom PCB when connectors, standby draw or size prevent the development kit from meeting the brief.",
      ],
    ],
    sources: [
      [
        "Espressif ESP-IDF getting started",
        "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/get-started/",
      ],
      ["Arduino ESP32 core", "https://github.com/espressif/arduino-esp32"],
      ["ESPHome ESP32 platform", "https://esphome.io/components/esp32/"],
    ],
  },
  {
    ...base,
    slug: "open-source-wearable-hardware",
    title: "Open source wearable hardware from board to enclosure",
    answer:
      "Choose a platform with editable board files, a buildable firmware example and a case you can modify. Prove a Bluetooth button on the bench, measure a full power cycle and fit the parts around a dummy battery before ordering a small batch.",
    headers: ["Starting point", "First experiment", "Constraint to check"],
    rows: [
      [
        "Bangle.js or PineTime",
        "Send a button event from a watch",
        "Confirm recovery access before replacing firmware",
      ],
      [
        "Watchy",
        "Update an e-paper watch face",
        "Budget for display refresh and radio bursts",
      ],
      [
        "OpenEarable",
        "Stream a short motion log",
        "Check the board revision and audio software terms",
      ],
      [
        "Seeed XIAO ESP32-S3",
        "Prototype DIY smart glasses hardware on a frame",
        "Route the cable clear of the hinge",
      ],
      [
        "nRF52 or nRF54 development kit",
        "Prototype a compact Bluetooth LE remote",
        "Check stack support, package and antenna layout for the exact chip",
      ],
    ],
    notes: [
      [
        "1. Find the files you can change",
        "In the [open wearables collection](/collections/open-wearables), check the licenses for hardware, firmware and enclosure separately. For open source smartwatch hardware, start with [Watchy](/projects/sqfmi--watchy) and change one display element. For open earable hardware, compare the [OpenEarable board](/projects/openearable--open-earable-2) with its enclosure drawing. A public download alone gives no assurance of redistribution rights.",
      ],
      [
        "2. Budget every Bluetooth wake-up",
        "Start with a button, a counter and one Bluetooth Low Energy (BLE) notification. Disconnect the phone and measure advertising separately from the connected idle state. As a worked example, 10 mA for one second plus 0.02 mA for 59 seconds averages 0.186 mA. A 20 mAh cell would give about 107 hours ideally. Derate for cutoff, conversion losses and retries. Compare the same workload on an [ESP32 development board](/guides/esp32-and-embedded-hardware).",
      ],
      [
        "3. Build an open source smart ring mock-up",
        "Wrap a paper strip around a mandrel and mark the rigid islands. For a sub-2 mm wall budget, draw a radial section through the tallest component, solder, adhesive and shell. Include the cell maker’s clearance. Print a [case section](/guides/ai-cad-and-3d-printing) with an inert spacer. Never bend, compress or trim a pouch cell to make it fit.",
      ],
      [
        "4. Route flex for the actual bend",
        "Use a flexible printed circuit (FPC) between rigid boards when connectors fit. Rigid-flex removes those connectors but ties the whole assembly to one stackup. For wearable flex PCB design, ask the fabricator for the bend radius and transition rules. Keep vias, pads and stiffener edges out of the bend. Check continuity in the assembled position.",
      ],
      [
        "5. Keep the first batch repairable",
        "Leave programming pads accessible to a spring-pin jig. Log idle draw, reconnect time and a button count for each serial number. Repeat with the lid fitted to catch antenna detuning. Trial epoxy potting on an unpowered dummy assembly to check heat and shrinkage. Keep cells removable and follow the cell maker’s charging and protection requirements before [small-batch assembly](/guides/prototype-to-manufacturing).",
      ],
    ],
    faq: [
      [
        "Which ring is useful for display packaging?",
        "Study VisRing’s curved display and compare its board outline with the case download. Check the revision of both files.",
      ],
      [
        "Can I reuse a research board commercially?",
        "Read the license for that specific archive. Ask the rights holder if it contains only a paper notice.",
      ],
      [
        "How do I debug a sealed device?",
        "Plan recovery pads and a fixture before closing the case. Keep an unsealed reference unit for comparison.",
      ],
      [
        "Why does range fall after assembly?",
        "The battery, metal fasteners and nearby materials can change antenna behavior. Compare packet loss with the shell off and on at fixed distances.",
      ],
      [
        "What is the first test for low power wearable electronics?",
        "Measure current at the cell connector with the debugger unplugged. Capture boot, advertising, connection and standby in one trace.",
      ],
    ],
    sources: [
      ["Watchy hardware and firmware", "https://github.com/sqfmi/Watchy"],
      [
        "OpenEarable 2 repository",
        "https://github.com/OpenEarable/open-earable-2",
      ],
      ["PineTime firmware", "https://github.com/InfiniTimeOrg/InfiniTime"],
      ["Bangle.js development", "https://www.espruino.com/Bangle.js"],
      ["Nordic developer documentation", "https://docs.nordicsemi.com/"],
    ],
  },
  {
    ...base,
    slug: "physical-ai-and-open-robotics",
    title: "Physical AI and open source robotics",
    answer:
      "Build a loop that senses one change, chooses an action and checks the result. Start with a recorded input and a printed command. Connect one actuator only when you can stop it independently of the model.",
    headers: ["Build", "First output", "Failure to simulate"],
    rows: [
      ["StackChan", "Turn toward a fixed target", "Target disappears mid-turn"],
      ["Microduck robot", "Replay one bounded pose", "A command arrives late"],
      [
        "LeRobot hardware",
        "Record a leader and follower joint pair",
        "One joint has a reversed sign",
      ],
      [
        "Cyberdeck",
        "Display a local camera decision",
        "The network is unavailable",
      ],
    ],
    notes: [
      [
        "1. Pick one visible behavior",
        "Use the [physical AI learning path](/physical-ai/learn) to choose a mechanism. For a desk companion, start with the [StackChan lesson](/lessons/stackchan). For a walking platform inspect [Microduck](/microduck) and the [Microduck robot lesson](/lessons/microduck) before choosing motors. Record the desired behavior and a safe idle state.",
      ],
      [
        "2. Run perception without motion",
        "Point a camera at a colored card. Save left, center, right and empty frames. Log frame time, decision time and proposed angle. A [cyberdeck](/blog/cyberdeck) makes a useful field console. For [edge AI vision](/collections/edge-ai-vision), replay the same frames after changing resolution to see whether a faster decision costs accuracy.",
      ],
      [
        "3. Give the controller final authority",
        "Send a sequence number and a bounded target. Have the [embedded controller](/guides/esp32-and-embedded-hardware) reject stale, duplicate and out-of-range commands. Test loss of communication with the drive disconnected. Secure the mechanism, clear the travel envelope and provide a reachable hardware stop before energizing it.",
      ],
      [
        "4. Record one joint before a full demonstration",
        "For LeRobot, calibrate the neutral pose and travel limits before teleoperation. Mark the shaft with tape to reveal direction errors. Align camera and joint timestamps. A delayed image paired with the next action can teach the wrong movement. Save failed runs separately with the reason.",
      ],
      [
        "5. Unplug the network",
        "Test [local AI devices](/collections/local-ai-devices) from a cold boot without a network. Check model files, speech assets and configuration. Log the longest delay through the whole loop. For [voice assistants](/collections/voice-assistants), make loss of recognition return to idle.",
      ],
    ],
    faq: [
      [
        "Does a first robot need a learned model?",
        "No. A threshold detector gives you a repeatable baseline for checking direction, delay and stopping.",
      ],
      [
        "How do I compare offline AI devices?",
        "Replay identical inputs and record latency, memory use and sustained power after warm-up. Include startup without a network.",
      ],
      [
        "Why does the head oscillate?",
        "A delayed command can arrive after the target crosses center. Try a dead band and a lower speed limit, then inspect timestamps.",
      ],
      [
        "Can USB power the servos?",
        "Check stall current against the supply and cable ratings. Use the motor maker’s power arrangement and verify the controller stays up under load.",
      ],
      [
        "What should I publish with open source robotics hardware?",
        "Include editable parts, wiring, motor IDs, calibration procedures, firmware versions and license terms. Document how to stop and recover the machine.",
      ],
    ],
    sources: [
      ["Hugging Face LeRobot", "https://github.com/huggingface/lerobot"],
      [
        "Pollen Robotics Microduck",
        "https://github.com/pollen-robotics/microduck",
      ],
      ["Stack-chan repository", "https://github.com/stack-chan/stack-chan"],
    ],
  },
];
