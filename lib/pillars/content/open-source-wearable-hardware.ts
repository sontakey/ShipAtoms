import type { Resource } from "../../resources";

export const guide: Resource = {
  "section": "guides",
  "slug": "open-source-wearable-hardware",
  "title": "How to build an open source smartwatch and other wearable hardware",
  "answer": "An open source smartwatch gives you design files and permission to study, change and share the hardware under its license. Some watches instead offer programmable firmware on a fixed board. Both can be useful, depending on what you want to change. The four practical starting points for open source wearable hardware are a watch with a screen, a ring with a curved circuit, glasses with electronics along the temples and an earable with a fitted shell. Start by finding space for the battery, the antenna and the person wearing it.",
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
      "A watch gives you a flat surface for the board, a back you can take off and room to reach a reset pad. Those conveniences disappear quickly as you move to a ring. For a first project, try a watch that shows the next appointment when you press a button. It needs a clock, a display, a way to receive updates and a battery. You can debug each function with the case open. Later, the same button and wireless link can become a remote control on a glasses frame."
    ],
    [
      "### Read the project files before choosing a platform",
      "Open the [wearable hardware collection](/collections/open-wearables) and pick the part you want to redesign. For a new strap mount, look for editable case geometry and a drawing of the spring bar. For a different charging circuit, find the schematic, board layout, bill of materials and exact board revision. Check the license beside each download. A firmware license may say nothing about manufacturing the board. A public archive can be useful for study even when permission to distribute a modified design remains unclear."
    ],
    [
      "Watchy and ZSWatch offer different starting points",
      "Watchy makes a good study project for an electronic paper display. The image can remain visible between updates, so you can investigate what happens to the rest of the board while the screen holds a page. Match the Watchy hardware repository to your revision before copying a pin map. For ZSWatch, open Watch-HW beside the firmware repository. Pick one button and follow its schematic label to the processor pin and then to the board configuration. This small exercise reveals mismatched revisions before you order a board."
    ],
    [
      "### When PineTime or Bangle.js is the faster route",
      "PineTime is the device and InfiniTime is firmware you can study and build for it. Read the update and recovery instructions for your particular bootloader before experimenting. Bangle.js lets you explore an interaction in JavaScript. Try drawing a large symbol when a button is pressed, then check whether you can read it while moving your arm. If the symbol needs the whole display, that changes your screen choice. You can answer that question without designing a charging circuit or paying for a custom enclosure."
    ],
    [
      "How to study an open source smart ring",
      "Taiting Lu’s Penn State projects include downloadable mechanical and PCB archives for VisRing, OmniRing and FuSenseRing. Start with VisRing because the curved display makes the packaging problem easy to see. Open the mechanical archive and the PCB files side by side. Locate where the circuit wraps, where components need a flat surface and where a cable or pad must stay accessible during assembly. Check the included rights and fabrication notes before reusing any geometry. The drawing can teach you how parts fit even if your ring needs a different diameter."
    ],
    [
      "### A paper ring can reveal an expensive error",
      "Cut a paper strip to the width of the proposed circuit and wrap it around a cylinder the size of the inner shell. Mark the overlap. Now add a millimeter of radial spacing to represent the shell wall and repeat. Circumference equals pi times diameter, so moving the circuit outward by 1 mm adds about 6.28 mm around a full turn. That is a significant length on a tiny board. Measure along the actual circuit path, including any flat sections, before fixing the connector position."
    ],
    [
      "Where electronics belong on DIY smart glasses",
      "For DIY smart glasses, begin with one job such as taking a picture when a button is pressed. An ESP32-S3 camera board lets you explore capture and storage on the bench. Audio needs space for a microphone opening and an acoustic path. A microdisplay adds an optical problem because the eye cannot focus comfortably on a bare panel a few centimeters away. Use a documented optical module and check alignment on a stand. The [smart glasses collection](/collections/ai-smart-glasses) helps separate camera frames from designs with a display."
    ],
    [
      "### Balance the temples before routing a cable",
      "Tape inert weights to a spare frame and put it on a head form. Compare a battery near the hinge with the same mass farther back along the temple. Check how the frame tips when you fold one arm. If you split electronics across the frame, draw the cable route through every hinge position. A hinge can pinch a perfectly good cable the first time it closes. Keep the field of view clear and provide a visible recording indicator if the frame includes a camera."
    ],
    [
      "What OpenEarable teaches about small enclosures",
      "OpenEarable provides a hardware platform for experimenting with electronics around the ear. Choose one revision and follow its assembly files, firmware and connector information together. For a first enclosure experiment, mount the board on a stand and fit a removable lid. Check that the lid leaves the intended openings clear and that wires cannot move against a microphone. A tiny change in the opening or cavity can change the sound. Keep experimental prints out of the ear and use parts designed for the intended contact."
    ],
    [
      "Step 1. Draw a cross section through the thickest point",
      "For the appointment watch, draw the lens, adhesive, display, connector, circuit board, tallest component, battery and back cover at their actual thicknesses. Add space for assembly and battery expansion according to the supplier’s drawing. A nominal 2 mm connector beside the cell may cost no extra height. The same connector above the cell adds its full height. Draw a second section through the charging contacts. They need support when pressed, and the springs behind them may occupy the space you expected to use for wiring."
    ],
    [
      "### Make a battery model that includes the awkward end",
      "The capacity ranges in the table are design exercises for single cell lithium polymer packs. They are independent of the named projects. Find a cell with a mechanical drawing, maximum dimensions, charge limits and a stated discharge rating. Model the folded tabs, protection board, insulation and wire exit. Cut a dummy from foam or plastic and add a real cable. Try closing the case without pushing on the dummy. Never bend a flat pouch around a ring or clamp it between the lid and a screw boss."
    ],
    [
      "### Step 2. Choose a processor by what stays on",
      "A microcontroller, often called an MCU, runs your firmware and controls the peripherals. Nordic’s nRF52840 is a useful reference for a Bluetooth Low Energy watch with buttons and a modest display. The nRF5340 separates application and network processing across two cores and supports more demanding designs such as Bluetooth LE Audio. Check software support for your intended audio configuration. Extra processing capacity also means more firmware states to manage. For a simple remote, compare the smallest complete module that supports your code with the board area needed by a bare chip."
    ],
    [
      "### When an ESP32 makes sense",
      "Choose the ESP32-S3 when a supported camera interface, external memory options or image processing matter. An ESP32-C3 can handle simpler wireless controls with Wi-Fi and Bluetooth Low Energy. List every required pin, including display reset, charging status, flash access and buttons, before choosing the package. Check whether a pin changes startup behavior when held low. Estimate energy per successful transfer in your actual use case. A fast transfer followed by a long quiet interval can be preferable to holding a connection open while waiting for a reply."
    ],
    [
      "### Choose the power management circuit alongside the cell",
      "A power management integrated circuit, or PMIC, may combine charging, voltage regulation and a switch that disconnects the load for storage. Nordic’s nPM1300 documentation is one place to study these functions. Check its programmable ranges against your cell. If a 40 mAh cell permits charging at 0.5 C, you need a setting of 20 mA or less. Verify the default at first power on, before firmware runs. A small cell can be connected to a charger long before your program gets a chance to change a register."
    ],
    [
      "### How a 40 mAh cell can go flat overnight",
      "Suppose a converter and peripherals left enabled take 5 mA with the screen blank. The ideal runtime is only 40 / 5 = 8 hours. Measure each branch before blaming the battery. Even a regulator with 100 microamps of quiescent current consumes 2.4 mAh per day. That is 6% of this cell’s nominal capacity every day before the screen does anything. Use the [electronics calculations guide](/guides/electronics-fundamentals-and-calculators) to include conversion losses and check the peak current during radio and display activity."
    ],
    [
      "### Step 3. Decide which parts of the board really need to bend",
      "FR-4 is the glass reinforced material used for many rigid boards. A thin sheet saves height in a watch, but repeated bending can crack joints. Polyimide flex uses a flexible film to carry copper between sections. Rigid-flex combines rigid component areas with flexible sections in a single fabricated assembly. For two flat boards joined across a short gap, compare a replaceable flex cable and two connectors with the integrated option. Count connector height, access for the latch and the cost of replacing a damaged cable."
    ],
    [
      "### Give the fabricator a drawing of the bend",
      "Tell the factory whether the flex bends once during assembly or moves every time a hinge opens. Ask for a minimum bend radius for the actual layer construction, copper type and expected use. Draw that radius inside the case model. Keep pads, vias and stiffener edges out of the active bend and route conductors smoothly across it. Ask where the flexible cover layer ends. A sharp change in stiffness can concentrate strain in one spot. Check a sample around a smooth mandrel before installing expensive parts."
    ],
    [
      "### Reserve antenna space before placing the battery",
      "A Bluetooth antenna interacts with nearby conductors and the material around it. A metal bezel, battery foil or even the wearer’s hand can shift its tuning. Copy the antenna maker’s reference placement, including the prescribed ground plane and copper free region on each layer. A chip antenna may need a specific length of ground plane to work well. Put these restrictions into the design rules before trying [AI PCB layout tools](/blog/ai-pcb-design-tools). Keep room for the matching components specified by the reference design."
    ],
    [
      "### Compare radio performance with the lid on",
      "Place the receiver in a fixed position and send numbered packets at a fixed interval. Count missing numbers with the board exposed, then repeat with the battery and lid in their final locations. Rotate the enclosure through the same positions for each run. Keep transmit power and distance constant. If the link changes sharply when the back goes on, investigate the metal and battery placement before increasing radio power. This comparison can identify a packaging problem. Formal antenna tuning and radio compliance still require appropriate measurements."
    ],
    [
      "### Step 4. Plan for contact, cleaning and repair",
      "Stereolithography, or SLA, makes detailed resin models for checking small features. Selective laser sintering, or SLS, can produce nylon shells with useful clips and complex shapes. Neither process alone establishes suitability for prolonged skin contact. Ask for documentation covering the finished material, intended contact duration and required washing, curing or finishing process. Include dyes, adhesives and exposed metal in that review. Use a known suitable strap and a separate back plate to isolate experimental internals. The [printing guide](/blog/3d-printing-for-beginners) explains how to start with a small fit sample."
    ],
    [
      "### Design a seal you can inspect",
      "Draw a continuous gasket path and follow it around the buttons and charging contacts. Use the gasket supplier’s compression guidance and mechanical stops to control how far the lid closes. Test an empty shell with a dry paper insert before putting electronics inside. A dry insert after a splash does not establish a waterproof rating. Potting fills space with a curing compound and can make repair difficult. Check cure heat, shrinkage and compatibility on a separate sample. Keep the cell removable and free to expand as specified."
    ],
    [
      "### Step 5. Give firmware a way to recover",
      "Leave accessible pads for ground, reset and the processor’s debug interface. Make a simple cradle with spring contacts so you can reach them without soldering wires to each prototype. First load firmware that reports a version and responds to a button. Then add a timer wake, display update and wireless transfer separately. For each state, list which devices should be powered and which event wakes the processor. A disconnected peripheral can still receive current through a signal pin driven high, so check pin states when switching off a rail."
    ],
    [
      "### Try the update with the back still open",
      "An over the air update, often called OTA, sends new firmware wirelessly. Reserve enough flash for the bootloader and the update strategy before finalizing the board. Use signed images and a recovery path supported by your platform. On a recoverable bench unit, verify that an interrupted transfer leaves a working image and that an invalid image is rejected. Check the minimum battery level required to begin. Finally, practice reaching the recovery pads with the strap attached. A strap pin can block the only angle that worked on the bench."
    ],
    [
      "What to budget for the first prototypes",
      "For planning in US dollars, allow $20 to $60 for a small outsourced resin fit print or $40 to $100 for a nylon enclosure order, with roughly one to two weeks including shipping. Set aside $50 to $150 for a small batch of simple bare flex circuits and two to three weeks for fabrication and delivery. These are example allowances, not supplier quotes. Stiffeners, unusual copper, rigid-flex construction, assembly and expedited freight can change the total substantially. Ask for a quote from the actual files before freezing the design."
    ],
    [
      "### Put battery sourcing on the calendar first",
      "As a starting allowance, budget $10 to $30 per stocked miniature protected pack plus shipping and a week or two for domestic delivery. A custom curved cell may require a minimum order and a much longer schedule. Confirm transport restrictions and stock before designing around it. For a sample budget, two $15 cells, a $40 fit print and a $90 flex order total $160 before electronics, assembly, tax or a second revision. The [prototype manufacturing guide](/guides/prototype-to-manufacturing) covers the files to send for an assembly quote."
    ],
    [
      "A glossary for miniature hardware drawings",
      "A keepout marks an area where specified objects must stay out. A stiffener supports a flexible circuit locally, often beneath a connector. Coverlay is the insulating film over flex traces. A datum is a reference surface or point used to locate other features. A tolerance stack describes how variation in several parts affects the finished fit. When a watch back rocks on the bench, check the tallest possible stack of parts against the shallowest permitted case before sanding the lid."
    ]
  ],
  "faq": [
    [
      "Which watch should I start with if I only know JavaScript?",
      "Bangle.js lets you prototype the screen and button behavior directly. If the next goal is a custom board, check the hardware files and reuse terms separately before choosing a reference layout."
    ],
    [
      "Can I make a ring from a watch board?",
      "You can reuse the interaction and some firmware. A ring normally needs a new layout because the flat area, antenna surroundings, battery geometry and access for assembly all change."
    ],
    [
      "Do smart glasses need a display?",
      "No. A button operated camera or audio interface can work without optics. Removing the display also removes alignment hardware and gives you more room near the hinge."
    ],
    [
      "Is a flexible circuit required for a curved case?",
      "Only if the circuit itself must follow the curve. Try placing a flat board along a chord inside the shell and measure the remaining wall thickness at its corners."
    ],
    [
      "How can I check a watch without wearing it?",
      "Use a wrist sized cylinder, dummy cell and adjustable strap to check balance and clearance. Exercise the buttons and charging cradle before considering a contact trial with suitable finished materials."
    ],
    [
      "Can I charge a tiny cell from a development board?",
      "Only after verifying polarity, chemistry, termination voltage, programmed current and temperature requirements against the exact cell specification. Many development boards arrive configured for larger packs."
    ],
    [
      "What should I save for the next revision?",
      "Keep the case drawing, board revision, firmware build, battery part number and current readings together. Add photographs showing wire placement before the lid closes so another assembly can reproduce the fit."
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
