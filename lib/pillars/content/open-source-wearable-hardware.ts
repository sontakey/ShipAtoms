import type { Resource } from "../../resources";

export const guide: Resource = {
  "section": "guides",
  "slug": "open-source-wearable-hardware",
  "title": "How to build an open source smartwatch and other wearable hardware",
  "answer": "An open source smartwatch gives you the design files and the right to study, change and share the hardware. Some watches only open the firmware. Open source wearable hardware has four starting points: a watch, a smart ring on a flex PCB, smart glasses and an earable. Plan the battery, antenna and fit first.",
  "art": "layers",
  "link": "/collections/open-wearables",
  "headers": [
    "Form factor",
    "Processor to consider",
    "Circuit construction",
    "Example cell budget",
    "Enclosure experiment"
  ],
  "rows": [
    [
      "Watch",
      "Nordic nRF52840 or nRF5340",
      "Thin rigid FR-4 with a display cable",
      "120 to 250 mAh",
      "SLA resin fit model and removable back"
    ],
    [
      "Ring",
      "Small Bluetooth chip or module chosen by package size",
      "Polyimide flex with stiffened islands",
      "30 to 40 mAh if the geometry permits",
      "Split shell with a dummy cell before potting trials"
    ],
    [
      "Glasses",
      "ESP32-S3 for camera work or ESP32-C3 for controls",
      "Rigid temple boards with a flexible interconnect",
      "100 to 250 mAh",
      "SLS nylon temple covers with screw access"
    ],
    [
      "Earable",
      "nRF5340 for a design needing Bluetooth LE Audio",
      "Stacked rigid boards or rigid-flex",
      "30 to 80 mAh",
      "Printed bench shell with a separate replaceable tip"
    ]
  ],
  "notes": [
    [
      "What you can learn from a watch before shrinking it",
      "A watch has a flat board, a removable back and room for a reset pad. A ring has none of these. Start with a watch that shows your next appointment at a button press. It needs a clock, a display, a wireless link and a battery, and you can debug each with the case open."
    ],
    [
      "### Read the project files before choosing a platform",
      "Open the [wearable hardware collection](/collections/open-wearables) and pick the part to change. A strap mount needs editable case geometry and a spring bar drawing. A charging circuit needs the schematic, layout, bill of materials and board revision. Check each download's license. Firmware terms may not cover making or sharing a modified board."
    ],
    [
      "Watchy and ZSWatch offer different starting points",
      "Watchy is a good way to study electronic paper, which holds its image between updates. Match the Watchy hardware repository to your revision before copying a pin map. For ZSWatch, open Watch-HW beside the firmware and trace one button from schematic label to processor pin to board configuration. That catches mismatched revisions before you order."
    ],
    [
      "### When PineTime or Bangle.js is the faster route",
      "PineTime is the device and InfiniTime is firmware you can build for it. Read the recovery steps for your bootloader first. Bangle.js lets you try an interaction in JavaScript. Draw a large symbol on a button press and check you can read it with your arm moving, before designing any charger or case."
    ],
    [
      "How to study an open source smart ring",
      "Taiting Lu’s Penn State projects publish mechanical and PCB archives for VisRing, OmniRing and FuSenseRing. Start with VisRing, where the curved display shows the packaging problem. Open both archives side by side. Find where the circuit wraps, which parts need flat ground and which pads stay reachable. Check the rights and fabrication notes before reusing geometry."
    ],
    [
      "### A paper ring can reveal an expensive error",
      "Wrap a paper strip of the circuit width around a cylinder the size of the inner shell and mark the overlap. Repeat with 1 mm of radial space for the wall. Circumference is pi times diameter, so 1 mm outward adds about 6.28 mm per turn. Measure the real path before fixing the connector."
    ],
    [
      "Where electronics belong on DIY smart glasses",
      "For DIY smart glasses, start with one job, such as a photo on a button press. An ESP32-S3 camera board lets you test capture and storage on the bench. Audio needs a microphone opening. A microdisplay needs a documented optical module, since your eye can't focus on a bare panel that close. See the [smart glasses collection](/collections/ai-smart-glasses)."
    ],
    [
      "### Balance the temples before routing a cable",
      "Tape inert weights to a spare frame on a head form. Compare a battery near the hinge with one farther back, and check the tip with one arm folded. Draw any cable through every hinge position, because a hinge can pinch it on first close. Keep the view clear and add a visible recording indicator to camera frames."
    ],
    [
      "What OpenEarable teaches about small enclosures",
      "OpenEarable is a hardware platform for electronics around the ear. Use one revision's assembly files, firmware and connector details together. Mount the board on a stand with a removable lid and check that wires can't rub a microphone. Small cavity changes alter the sound. Keep experimental prints out of the ear and use parts designed for the intended contact."
    ],
    [
      "Step 1. Draw a cross section through the thickest point",
      "Draw the lens, adhesive, display, connector, board, tallest part, battery and back at real thickness. Add assembly and swell space from the supplier’s drawing. A 2 mm connector beside the cell may add no height; above it, it adds 2 mm. Draw a second section through the charging contacts, whose springs take space too."
    ],
    [
      "### Make a battery model that includes the awkward end",
      "The table's capacities are design exercises for single cell lithium polymer packs, not project figures. Pick a cell with a drawing, maximum dimensions, charge limits and discharge rating. Model its tabs and wire exit in a foam dummy. Never bend a flat pouch around a ring or clamp it between the lid and a screw boss."
    ],
    [
      "### Step 2. Choose a processor by what stays on",
      "A microcontroller (MCU) runs your firmware. The nRF52840 suits a Bluetooth Low Energy watch with buttons and a modest display. The nRF5340 splits application and network work across two cores and supports Bluetooth LE Audio, so check software support for your audio setup. For a simple remote, compare a complete module with a bare chip's board area."
    ],
    [
      "### When an ESP32 makes sense",
      "Choose the ESP32-S3 for its camera interface, external memory or image processing. The ESP32-C3 handles simpler Wi-Fi and Bluetooth Low Energy controls. List every pin, including display reset, charge status, flash access and buttons, and check which change startup when held low. A fast transfer then a long sleep usually beats holding a connection open."
    ],
    [
      "### Choose the power management circuit alongside the cell",
      "A power management IC (PMIC) can combine charging, regulation and a storage disconnect switch. Study Nordic’s nPM1300 documentation and check its ranges against your cell. If a 40 mAh cell allows 0.5 C charging, set 20 mA or less. Verify the default at first power on, because the cell may charge before firmware changes a register."
    ],
    [
      "### How a 40 mAh cell can go flat overnight",
      "Say a converter and forgotten peripherals draw 5 mA with the screen blank. Runtime is 40 / 5 = 8 hours. Even a regulator with 100 microamps of quiescent current uses 2.4 mAh a day, or 6% of the cell. Measure each branch, and use the [electronics calculations guide](/guides/electronics-fundamentals-and-calculators) for conversion losses and peak radio current."
    ],
    [
      "### Step 3. Decide which parts of the board really need to bend",
      "FR-4 is the glass reinforced material in rigid boards. A thin sheet saves height, but repeated bending cracks joints. A polyimide flex PCB carries copper on a flexible film. Rigid-flex builds rigid and flex sections into one part. For two boards across a short gap, compare it with a replaceable flex cable, counting connector height and latch access."
    ],
    [
      "### Give the fabricator a drawing of the bend",
      "Tell the factory whether the flex bends once at assembly or at every hinge opening. Get the minimum bend radius for your stack, copper and use, and draw it in the case model. Keep pads, vias and stiffener edges out of the bend. Ask where the coverlay ends. Bend a sample around a mandrel before fitting expensive parts."
    ],
    [
      "### Reserve antenna space before placing the battery",
      "A metal bezel, battery foil or the wearer’s hand can detune a Bluetooth antenna. Copy the maker's reference placement, including the ground plane, the copper free area on each layer and the matching parts. A chip antenna may need a set ground length. Add these limits to your design rules before trying [AI PCB layout tools](/blog/ai-pcb-design-tools)."
    ],
    [
      "### Compare radio performance with the lid on",
      "Send numbered packets at a fixed interval to a fixed receiver. Count missing numbers with the board bare, then with the battery and lid fitted, at the same positions, power and distance. If the link drops with the back on, move metal or the battery before raising power. Formal antenna tuning and radio compliance still need proper measurements."
    ],
    [
      "### Step 4. Plan for contact, cleaning and repair",
      "SLA makes detailed resin fit models. SLS makes nylon shells with clips. Neither process alone establishes suitability for prolonged skin contact. Ask for documentation on the finished material, contact duration and required washing, curing or finishing, including dyes, adhesives and exposed metal. Use a known suitable strap and a separate back plate. Start with the [printing guide](/blog/3d-printing-for-beginners)."
    ],
    [
      "### Design a seal you can inspect",
      "Draw one continuous gasket path around the buttons and charging contacts. Set lid travel with the supplier’s compression guidance and stops. Test an empty shell with a dry paper insert; a dry insert after a splash does not establish a waterproof rating. Test potting on a sample. Keep the cell removable and free to expand as specified."
    ],
    [
      "### Step 5. Give firmware a way to recover",
      "Leave reachable pads for ground, reset and debug, and use a spring contact cradle instead of soldered wires. First load firmware that reports a version and answers a button, then add timer wake, display and radio one at a time. A peripheral on a switched-off rail can still draw current through a pin driven high."
    ],
    [
      "### Try the update with the back still open",
      "An over the air (OTA) update sends firmware wirelessly. Reserve flash for the bootloader and update scheme. Use signed images and a supported recovery path. On a bench unit, confirm an interrupted transfer leaves a working image and a bad image is rejected. Set a minimum battery level, and check you can reach the recovery pads with the strap on."
    ],
    [
      "What to budget for the first prototypes",
      "In US dollars, allow $20 to $60 for a small resin fit print or $40 to $100 for a nylon enclosure, about one to two weeks with shipping. Allow $50 to $150 for simple bare flex circuits and two to three weeks. These are example allowances, not supplier quotes. Stiffeners, rigid-flex, assembly and rush freight add more."
    ],
    [
      "### Put battery sourcing on the calendar first",
      "Budget $10 to $30 per stocked miniature protected pack plus shipping, and a week or two for domestic delivery. A custom curved cell may need a minimum order and a long lead time, so confirm stock and transport limits first. Two $15 cells, a $40 fit print and a $90 flex order total $160. See the [prototype manufacturing guide](/guides/prototype-to-manufacturing)."
    ],
    [
      "A glossary for miniature hardware drawings",
      "A keepout is an area objects must stay out of. A stiffener supports flex locally, often under a connector. Coverlay is the insulating film over flex traces. A datum is a reference surface for locating features. A tolerance stack is how part variation adds up. If a watch back rocks, check the tallest stack against the shallowest case."
    ]
  ],
  "faq": [
    [
      "Which watch should I start with if I only know JavaScript?",
      "Bangle.js lets you prototype screen and button behavior directly. Before a custom board, check the hardware files and reuse terms."
    ],
    [
      "Can I make a ring from a watch board?",
      "You can reuse the interaction and some firmware. A ring usually needs a new layout, because the flat area, antenna, battery shape and assembly access all change."
    ],
    [
      "Do smart glasses need a display?",
      "No. A button operated camera or audio interface works without optics, and dropping the display frees room near the hinge."
    ],
    [
      "Is a flexible circuit required for a curved case?",
      "Only if the circuit itself must follow the curve. Try a flat board along a chord inside the shell and measure the wall left at its corners."
    ],
    [
      "How can I check a watch without wearing it?",
      "Use a wrist sized cylinder, a dummy cell and an adjustable strap to check balance and clearance. Exercise the buttons and charging cradle before considering a contact trial with suitable finished materials."
    ],
    [
      "Can I charge a tiny cell from a development board?",
      "Only after verifying polarity, chemistry, termination voltage, programmed current and temperature requirements against the exact cell specification. Many development boards arrive configured for larger packs."
    ],
    [
      "What should I save for the next revision?",
      "Keep the case drawing, board revision, firmware build, battery part number and current readings together, plus photos of wire placement before the lid closes."
    ]
  ],
  "sources": [
    [
      "SQFMI · Watchy hardware",
      "https://github.com/sqfmi/Watchy-Hardware"
    ],
    [
      "ZSWatch · Hardware designs",
      "https://github.com/ZSWatch/Watch-HW"
    ],
    [
      "InfiniTime · PineTime firmware",
      "https://github.com/InfiniTimeOrg/InfiniTime"
    ],
    [
      "Espruino · Bangle.js 2",
      "https://www.espruino.com/Bangle.js2"
    ],
    [
      "Taiting Lu · VisRing mechanical archive",
      "https://www.taitinglu.com/assets/material/VisRing-Mechanical-Design.zip"
    ],
    [
      "Taiting Lu · VisRing PCB archive",
      "https://www.taitinglu.com/assets/material/VisRing-PCB.zip"
    ],
    [
      "OpenEarable · Version 2 hardware and software",
      "https://github.com/OpenEarable/open-earable-2"
    ],
    [
      "Nordic Semiconductor · nPM1300",
      "https://www.nordicsemi.com/Products/nPM1300"
    ],
    [
      "Nordic Semiconductor · nRF5340",
      "https://www.nordicsemi.com/Products/nRF5340"
    ],
    [
      "Espressif · ESP32-S3 PCB layout",
      "https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32s3/pcb-layout-design.html"
    ]
  ]
};
