import type { Resource } from "../../resources";

export const guide: Resource = {
  "section": "guides",
  "slug": "electronics-fundamentals-and-calculators",
  "title": "Electronics calculators for circuits and PCBs",
  "answer": "Eight electronics calculators take a project from breadboard to a board you can order. Use Ohm’s law to check heat, a voltage divider to scale a signal and a series resistor to set LED current. Then estimate battery life, size traces, convert mils to mm, check wires and set a safe charge current.",
  "art": "layers",
  "link": "/tools",
  "headers": [
    "Calculation",
    "Inputs",
    "Margin to check",
    "Common trap"
  ],
  "rows": [
    [
      "Resistance and heat",
      "Volts and amperes",
      "Check rated power at enclosure temperature",
      "Entering milliamps as amps"
    ],
    [
      "Voltage divider",
      "Input range and both resistors",
      "Allow for tolerance and input loading",
      "Mixing ohms and kilohms"
    ],
    [
      "LED resistor calculator",
      "Supply, forward voltage and target current",
      "Round resistance up and check peak current",
      "Using typical forward voltage as a minimum"
    ],
    [
      "Battery life calculator",
      "Capacity, current and duration per state",
      "Allow for cutoff and cold operation",
      "Adding currents from different voltage rails"
    ],
    [
      "PCB trace width calculator",
      "Current, copper thickness, layer and temperature rise",
      "Check narrow sections and voltage drop",
      "Reading copper weight as thickness in mils"
    ],
    [
      "Footprint conversion",
      "Drawing dimensions and pitch",
      "Check span across the entire row",
      "Reading a mil as a millimeter"
    ],
    [
      "Wire and connector sizing",
      "Loop length, gauge and current",
      "Check bundled wires and adjacent loaded contacts",
      "Counting only the outgoing length"
    ],
    [
      "LiPo charging",
      "Cell limits and charger settings",
      "Check heat and input current with the device running",
      "Treating capacity as a charge current"
    ]
  ],
  "notes": [
    [
      "Start with a sketch of the power path",
      "Take a wireless desk sign that wakes once a minute, fetches a message and lights an indicator. Sketch the battery, the 3.3 V regulator, and separate branches for the radio, display and light, plus the return to battery negative. Label each branch with its voltage and what runs at the same time. Each branch needs its own calculation."
    ],
    [
      "### Which current should you put in the calculator?",
      "Track three currents. The one-minute average sets battery drain. The largest sustained load sets heating. The radio's startup burst can reset the processor, and a meter showing a steady few milliamps can miss it. Note whether each number came from a datasheet, a measurement or a guess. The loads below are examples."
    ],
    [
      "1. Use Ohm’s law to find a hot resistor",
      "Voltage is the push between two points. Current is the flow of charge. For a resistor, V = I × R. A 100 ohm resistor across 5 V draws 5 / 100 = 0.05 A, or 50 mA.\n\nPower is P = V × I, so that small part turns 0.25 W into heat. Use P = I²R when you know the current. Try it in the [Ohm’s law calculator](/tools/ohm-law-calculator)."
    ],
    [
      "### Read the small print on the power rating",
      "A quarter watt resistor would sit at its limit there. With a 5.25 V supply and a 5% resistor as low as 95 ohms, the worst case is 5.25² / 95, about 0.29 W. Pick a half watt part. Check its derating curve for hot enclosures. A surface mount part may need board copper to shed heat."
    ],
    [
      "2. Scale a voltage for an input",
      "A voltage divider is two resistors in series from the signal to ground. Read the junction. With almost no input current, Vout = Vin × Rlower / (Rupper + Rlower), so two 10 kilohm resistors turn 4.2 V into 2.1 V.\n\nCheck the pin's safe voltage and its narrower measuring range. Add a 10 kilohm load in the [voltage divider calculator](/tools/voltage-divider-calculator) and the reading falls to 1.4 V."
    ],
    [
      "### Why a divider cannot power your display",
      "A 1 kilohm load in parallel with the lower resistor gives 10,000 × 1,000 / 11,000, about 909 ohms, and the junction falls to about 0.35 V. A display's supply would swing with every refresh. Power loads from a regulator. Use a divider only to measure signals."
    ],
    [
      "### The hidden cost of a permanently connected divider",
      "Two 10 kilohm resistors draw 4.2 / 20,000 = 210 microamps, even with the processor off. Ten times larger values cut that to 21 microamps.\n\nBut many analog inputs need time to charge a tiny internal capacitor, so high resistance can spoil the first reading. Check the converter's source resistance and acquisition time, then compare readings with a meter."
    ],
    [
      "3. Choose an LED resistor you can actually buy",
      "Say a red LED on a 3.3 V rail drops 2.0 V and you want 5 mA. The resistor drops the other 1.3 V, so R = (Vsupply − Vforward) / I gives 1.3 / 0.005 = 260 ohms.\n\nThe nearest standard value, 270 ohms, gives about 4.8 mA and dissipates roughly 0.0063 W. Check it in the [LED resistor calculator](/tools/led-resistor-calculator)."
    ],
    [
      "### Check the light at both ends of the supply range",
      "At 3.45 V, with a 1.8 V drop and the 270 ohm resistor 5% low, current rises to about 6.4 mA. Check the LED and pin ratings. A blue LED near the supply voltage swings in brightness. Give parallel LEDs their own resistors, and try a dimmer setting before budgeting milliamps on battery."
    ],
    [
      "4. Estimate battery life one minute at a time",
      "Say the sign draws 120 mA for two seconds and 0.08 mA for 58 seconds. The average is (120 × 2 + 0.08 × 58) / 60 = 4.08 mA, rounded. A 500 mAh cell lasts about 122 hours in theory, or about 98 hours if only 80% is usable. Treat 80% as a case to test."
    ],
    [
      "### Find which change buys the most time",
      "Waking for one second instead of two drops the average to about 2.08 mA. Halving sleep current saves only about 0.039 mA. So shorten the network connection first. For hourly wakes the answer can flip. Compare cases in the [battery life calculator](/tools/battery-life-calculator), including a failed connection that keeps the radio on."
    ],
    [
      "### When milliamp hours become misleading",
      "A 500 mAh cell at a nominal 3.7 V stores about 0.5 Ah × 3.7 V = 1.85 Wh. A 100 mA load at 5 V uses 0.5 W. At an assumed 85% converter efficiency the battery supplies about 0.59 W, so runtime is roughly 3.1 hours, not the five hours 500 / 100 suggests. Use watt hours across rails."
    ],
    [
      "### Measure what stays awake",
      "Regulators draw quiescent current (IQ) just to stay ready. Dev boards may keep a power light, USB chip and divider on in deep sleep.\n\nMeasure at the battery connector with the programming cable unplugged. Start on a range that handles startup, since the most sensitive range can drop enough voltage to cause a reset. Never put a meter set to current across a supply."
    ],
    [
      "5. Size a PCB trace for heat and voltage drop",
      "One ounce copper is roughly 35 micrometers thick. Two ounce is roughly 70 micrometers. Ask the manufacturer for finished thickness per layer, since plating changes it. Start with the [PCB trace width and current chart](/charts/pcb-trace-width-current-chart) and check its model. IPC-2152 covers temperature rise. Older IPC-2221 equations can give different answers."
    ],
    [
      "### Run a second check with a ruler",
      "A 100 mm long, 0.5 mm wide trace in 0.035 mm copper has a 0.0175 square millimeter cross section. With resistivity of about 0.0172 ohm square millimeters per meter, R = resistivity × length / area gives 0.098 ohms.\n\nAt 2 A it drops nearly 0.20 V and releases about 0.39 W. The return doubles the drop. Double the width to roughly halve it. Warm copper resists more."
    ],
    [
      "### Follow the narrowest section of the route",
      "A wide pour can neck down at a mounting hole or connector pad. Check every layer change and via, and the return path. Check motor startup and Wi-Fi bursts for dips, with bypass capacitors near the pins. With [AI PCB design tools](/blog/ai-pcb-design-tools), set width rules for power nets and inspect the route yourself."
    ],
    [
      "6. Convert mils to mm before drawing a footprint",
      "A mil is a thousandth of an inch. Multiply mils by 0.0254 for millimeters, or divide millimeters by 0.0254 for mils. A 6 mil clearance is 0.1524 mm. A 100 mil (0.1 inch) header pitch is 2.54 mm. Keep full precision, and use the [mm to mil converter](/tools/mm-to-mil-converter) when drawings mix units."
    ],
    [
      "### Catch a wrong pitch with a paper print",
      "Ten pins span nine gaps: 22.86 mm at 2.54 mm pitch, 22.50 mm at 2.50 mm. The error shows across the row. Print at actual size, measure a reference line to catch scaling, and set the connector on the paper. Check the cable exit side and whether the drawing shows the mating face or solder side."
    ],
    [
      "7. Check the wire and both halves of its connector",
      "A smaller AWG number is a thicker wire. At 0.085 ohms per meter and one meter to the supply, the round trip is two meters, so 2 A loses 0.34 V. That leaves 4.66 V from 5 V before contact losses. Compare it with the load's minimum. A shorter bench lead can fix what looks like a firmware bug."
    ],
    [
      "### How much current can the connector carry?",
      "Ampacity is the current a conductor can carry under stated conditions. Rate the terminal, housing, wire size and loaded contacts together. One contact in free air isn't a bundle in a warm case. Check that the crimp grips conductor and insulation. Pull-test each lead with power off, then compare voltage drops across identical connections under load."
    ],
    [
      "8. Match a LiPo charger to the cell",
      "Read the cell's charge voltage, current and temperature limits. A 500 mAh cell at 0.5 C allows 250 mA, which would be 5 C on a 50 mAh cell. Check the programming resistor before plugging in a smaller pack. Single cell chargers often stop at 4.2 V, but other chemistries differ. Check polarity with a meter."
    ],
    [
      "### Budget for heat during charging",
      "A linear charger fed 5 V, charging a 3.5 V cell at 0.25 A, dissipates about (5 − 3.5) × 0.25 = 0.375 W. Give that heat a path out. Current tapers near full, so capacity divided by current understates charge time. If the sign runs while charging, use power path management, not a load across the cell."
    ],
    [
      "### What protection adds",
      "A protection circuit can cut the pack off on faults like excessive discharge or a short circuit. You still need a charger that controls voltage and current. Check its trip point against startup demand and the cable rating.\n\nKeep sharp fasteners off the pouch, leave the clearance the cell supplier specifies and retire swollen or damaged packs. Do first checks on a current limited bench supply with the battery and charging input disconnected."
    ],
    [
      "Before ordering, check the design in this order",
      "First mark maximum and minimum voltages. Add loads that run together and check startup. Calculate resistor heat and the full supply loop drop. Check connector orientation, pad spacing and clearances against the factory rules, then view the [Gerbers](/glossary/gerbers) and drill files separately.\n\nWrite down expected idle current and rail voltages for bring-up. The [manufacturing guide](/guides/prototype-to-manufacturing) covers the handoff."
    ],
    [
      "### Bring up one branch at a time",
      "With power off, check polarity and power-to-ground resistance. A brief beep is capacitors charging. A steady low reading needs fixing before you switch on. Power the regulator first, confirm its output, then enable each branch. For a radio board, use the [ESP32 pinout](/tools/esp32-pinout) with the board schematic and a simple build from [ESP32 projects for beginners](/blog/esp32-projects-for-beginners)."
    ],
    [
      "A short glossary for reading datasheets",
      "A rail is a shared supply voltage. A net is a set of connected points. Ground is the reference for readings. Duty cycle is the fraction of time a load is on. Tolerance is how far a value can stray from its label. Headroom is the margin between need and supply. See the [glossary](/glossary), [charts](/charts) and [tools](/tools)."
    ]
  ],
  "faq": [
    [
      "Can I use a larger resistor on an LED?",
      "Yes. It lowers current and brightness. Try the next standard value up and check it under real lighting."
    ],
    [
      "Why does my board work from USB and fail on battery?",
      "Measure the board voltage at startup. A weak cell, protection cutoff, thin leads or a regulator short on input voltage can cause a brief dip."
    ],
    [
      "Is two ounce copper always worth ordering?",
      "Try wider traces first. Thicker copper can cost more and raise the factory's minimum spacing."
    ],
    [
      "How do I convert 0.2 mm to mils?",
      "Divide 0.2 by 0.0254 to get about 7.87 mils. For a minimum clearance, round up to 8 mils."
    ],
    [
      "Can I use a multimeter to measure radio bursts?",
      "Usually not. The display is too slow. Use an oscilloscope with a current probe, or a fast power analyzer."
    ],
    [
      "What should I do when two calculators disagree?",
      "Compare units, temperature assumptions and formulas. For traces, check layer and copper thickness. For runtime, check whether the regulator and sleep time are included."
    ]
  ],
  "sources": [
    [
      "Texas Instruments · BQ24074 power path charger datasheet",
      "https://www.ti.com/lit/ds/symlink/bq24074.pdf"
    ],
    [
      "Microchip · MCP73831 charge controller",
      "https://www.microchip.com/en-us/product/MCP73831"
    ],
    [
      "IPC-2152 · Current carrying capacity in printed board design",
      "https://www.ipc.org/TOC/IPC-2152.pdf"
    ],
    [
      "KiCad · PCB editor and design rules",
      "https://docs.kicad.org/9.0/en/pcbnew/pcbnew.html"
    ],
    [
      "OSH Park · Four layer stackup",
      "https://docs.oshpark.com/services/four-layer/"
    ],
    [
      "Espressif · ESP32 hardware design guidelines",
      "https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32/"
    ]
  ]
};
