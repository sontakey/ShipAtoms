import type { Resource } from "../../resources";

export const guide: Resource = {
  "section": "guides",
  "slug": "electronics-fundamentals-and-calculators",
  "title": "Electronics calculators for circuits and PCBs",
  "answer": "Eight calculations take a project from a breadboard to a board you can order. Use Ohm’s law to check heat, a voltage divider to scale a signal, and a series resistor to set LED current. Estimate battery life from time spent awake and asleep. Size copper traces, convert mils to mm, check wires and connectors, then set a safe charging current. Electronics calculators give useful answers once you know which voltage, current and time interval belong in each box.",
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
      "Suppose you want a small wireless desk sign. It wakes once a minute, fetches a message and lights an indicator. Draw a box for the battery, another for the regulator that produces 3.3 V, and separate branches for the radio, display and light. Add the return path to battery negative. Every part of that drawing carries a different combination of currents. Label each branch with its voltage and write down what can run at the same time. You can now see why the battery lead and the indicator lead need different calculations."
    ],
    [
      "### Which current should you put in the calculator?",
      "Keep three columns in your notebook. The average over a minute tells you how much charge leaves the cell. The largest sustained load helps you estimate heating. The short burst when the radio starts can pull the supply low enough to reset the processor. A meter showing a steady few milliamps can miss that burst entirely. For each column, mark whether the number came from a datasheet, a measurement or an assumption. The examples below use illustrative loads so you can substitute the figures for your own board."
    ],
    [
      "1. Use Ohm’s law to find a hot resistor",
      "Voltage is the difference in electrical potential between two points. Current is the rate at which charge flows. For a resistor, voltage equals current times resistance, or V = I × R. Try the [Ohm’s law calculator](/tools/ohm-law-calculator) with these values. Put a 100 ohm resistor across 5 V and it draws 5 / 100 = 0.05 A, which is 50 mA. Electrical power is P = V × I, so the tiny part has to release 0.25 W as heat. You can also use P = I²R when you know the current through a wire or a switch."
    ],
    [
      "### Read the small print on the power rating",
      "A quarter watt resistor would be right at its nominal rating in that example. If the supply can reach 5.25 V and a 5% resistor can be as low as 95 ohms, the worst case becomes 5.25² / 95, about 0.29 W. A half watt part is a better candidate. Check the manufacturer’s derating curve, which tells you how much less power the part can handle as its surroundings get hotter. A surface mount part may also rely on a particular area of board copper to carry heat away."
    ],
    [
      "2. Scale a voltage for an input",
      "A voltage divider uses two resistors in series. Connect the upper resistor to the voltage you want to read and the lower one to ground. Measure the junction relative to ground. With almost no current flowing into the measuring input, Vout = Vin × Rlower / (Rupper + Rlower). Two 10 kilohm resistors turn 4.2 V into 2.1 V. Before connecting a processor, check both its safe pin voltage and the smaller range over which its analog input can make a useful measurement. Those limits can differ. Add a 10 kilohm load in the [voltage divider calculator](/tools/voltage-divider-calculator) to see why the reading falls to 1.4 V."
    ],
    [
      "### Why a divider cannot power your display",
      "Imagine connecting a 1 kilohm load between that junction and ground. It sits in parallel with the lower resistor, so their combined resistance is 10,000 × 1,000 / 11,000, about 909 ohms. The junction falls to about 0.35 V. Now imagine the display changing how much current it draws every time it refreshes. Its supply would change with the picture. Use a regulator designed for the full load. Reserve the divider for measuring signals and check how much current the measuring circuit itself takes."
    ],
    [
      "### The hidden cost of a permanently connected divider",
      "The two 10 kilohm resistors draw 4.2 / 20,000 = 210 microamps even when the processor is off. Increasing both values tenfold cuts that to 21 microamps. There is a catch. Many analog inputs briefly connect a tiny capacitor to the pin and need time to charge it. High resistance can make the first reading inaccurate. Check the converter’s recommended source resistance and acquisition time. Compare several readings against a meter at known input voltages before trusting the result in firmware."
    ],
    [
      "3. Choose an LED resistor you can actually buy",
      "For a red indicator on a 3.3 V rail, suppose the LED drops 2.0 V at your chosen brightness and you want 5 mA. The resistor has to drop the remaining 1.3 V. R = (Vsupply − Vforward) / I gives 1.3 / 0.005 = 260 ohms. Choose a nearby standard value of 270 ohms. That gives about 4.8 mA and the resistor dissipates roughly 0.0063 W. Try the same numbers in the [LED resistor calculator](/tools/led-resistor-calculator) before changing the color."
    ],
    [
      "### Check the light at both ends of the supply range",
      "At 3.45 V with a forward drop of 1.8 V and a 270 ohm resistor at its lower 5% limit, current rises to about 6.4 mA. Compare that with the LED rating and the output pin’s specified drive capability. If a blue LED needs nearly the entire supply voltage, small variations can cause large changes in brightness. Give parallel indicators their own resistors. For a battery project, try a dimmer setting indoors before budgeting several milliamps for a light that stays on all day."
    ],
    [
      "4. Estimate battery life one minute at a time",
      "Assume the whole sign draws 120 mA from the battery for two seconds and 0.08 mA for the other 58 seconds. Multiply each current by its duration, add the products and divide by the full cycle. The average is (120 × 2 + 0.08 × 58) / 60 = 4.08 mA, rounded. A 500 mAh cell gives about 122 hours in the ideal calculation. If only 80% of that capacity proves usable, the estimate falls to about 98 hours. Treat 80% as a scenario to investigate."
    ],
    [
      "### Find which change buys the most time",
      "Halving the active interval to one second brings the average down to about 2.08 mA. Cutting the sleeping current in half while keeping the original two second wake saves only about 0.039 mA on average. For this sign, shortening the network connection deserves attention first. Repeat the exercise for a device that wakes once an hour and the priorities can reverse. Use the [battery life calculator](/tools/battery-life-calculator) to compare cases and include a failed connection that keeps the radio awake for longer than expected."
    ],
    [
      "### When milliamp hours become misleading",
      "A 500 mAh cell at a nominal 3.7 V stores about 0.5 Ah × 3.7 V = 1.85 Wh. A load drawing 100 mA at 5 V consumes 0.5 W. With a converter operating at an assumed 85% efficiency, the battery supplies about 0.59 W and the ideal runtime is roughly 3.1 hours. Dividing 500 by 100 would suggest five hours because it ignores the voltage change. Use watt hours when crossing voltage rails and look up efficiency at the actual load."
    ],
    [
      "### Measure what stays awake",
      "A regulator can draw current just to keep its output ready. This quiescent current appears in datasheets as IQ. A development board may also keep a power light, USB interface and voltage divider connected during deep sleep. Measure at the battery connector with the programming cable unplugged so the computer cannot quietly supply part of the load. Start on a current range that tolerates startup. A meter on its most sensitive range can drop enough voltage internally to cause a reset. Never place a meter set to current directly across a supply."
    ],
    [
      "5. Size a PCB trace for heat and voltage drop",
      "A trace is a thin copper wire bonded to the board. One ounce copper describes the mass spread over a square foot, roughly 35 micrometers thick. Two ounce copper is roughly 70 micrometers. Ask the manufacturer for finished thickness on each layer because plating and processing affect the result. Start with the [PCB trace width and current chart](/charts/pcb-trace-width-current-chart) and check which model it uses. IPC-2152 describes how conductor size and board conditions affect temperature rise. Older IPC-2221 equations can give different estimates."
    ],
    [
      "### Run a second check with a ruler",
      "Take a 100 mm long, 0.5 mm wide trace in 0.035 mm copper. Its cross section is 0.0175 square millimeters. Using copper resistivity near room temperature of about 0.0172 ohm square millimeters per meter, R = resistivity × length / area gives 0.098 ohms. At 2 A that single trace drops nearly 0.20 V and releases about 0.39 W. An identical return doubles the drop. Doubling the width roughly halves the resistance. Copper resistance rises as it warms, so leave room for the actual operating temperature."
    ],
    [
      "### Follow the narrowest section of the route",
      "A wide copper pour can shrink to a thin neck beside a mounting hole or at a connector pad. Check every layer change, including the plated holes called vias, and trace how current gets back to the source. Motor startup and Wi-Fi transmission deserve separate checks for short voltage dips. Place the recommended bypass capacitors near the device pins and inspect the rail there during startup. When using [AI PCB design tools](/blog/ai-pcb-design-tools), give power nets explicit width rules and inspect the finished route yourself."
    ],
    [
      "6. Convert mils to mm before drawing a footprint",
      "One mil is one thousandth of an inch. Multiply mils by 0.0254 to get millimeters, or divide millimeters by 0.0254 to get mils. A 6 mil clearance is 0.1524 mm. A 100 mil header pitch is 2.54 mm. A drawing marked 0.1 inch means the same pitch. Keep the original precision in your layout and use the [mm to mil converter](/tools/mm-to-mil-converter) when the fabrication form and component drawing use different units."
    ],
    [
      "### Catch a wrong pitch with a paper print",
      "A ten pin row has nine gaps. At 2.54 mm pitch the distance from the first pin center to the last is 22.86 mm. At 2.50 mm it is 22.50 mm. The difference is easier to spot across the row than between neighboring pins. Print the board at actual size with a known reference line, measure that line to catch printer scaling, then place the connector on the paper. Check which side the cable exits and whether the drawing shows the mating face or the solder side."
    ],
    [
      "7. Check the wire and both halves of its connector",
      "American Wire Gauge runs backwards. A smaller AWG number means a thicker conductor. Suppose the cable datasheet gives 0.085 ohms per meter and the supply sits one meter away. The outgoing and return conductors total two meters, so at 2 A the cable alone loses 0.34 V. That leaves 4.66 V from a 5 V source before contact losses. Compare the remaining voltage with the minimum at the load. Shortening a bench lead can solve a problem that looks like faulty firmware."
    ],
    [
      "### How much current can the connector carry?",
      "Ampacity means the current a conductor can carry under specified conditions. Look up the terminal, housing, wire size and number of simultaneously loaded contacts as a combination. A rating measured with one contact in free air may be unsuitable for a bundle inside a warm case. Check that the crimp grips the conductor and the insulation in their intended places. With power disconnected, give each lead a gentle pull. Under load, measure the voltage across each connection. A larger drop than on an identical neighboring connection deserves investigation."
    ],
    [
      "8. Match a LiPo charger to the cell",
      "Read the exact cell specification for charge voltage, allowed current and temperature range. If a 500 mAh cell permits charging at 0.5 C, the current limit is 250 mA. The same setting would be 5 C on a 50 mAh cell. Check the programming resistor against the charger datasheet before plugging in a smaller pack. A conventional single cell charger may finish at 4.2 V. Other chemistries and variants require different limits. Verify connector polarity with a meter even when the plugs fit."
    ],
    [
      "### Budget for heat during charging",
      "A linear charger supplied with 5 V while the cell is at 3.5 V and charging at 0.25 A dissipates about (5 − 3.5) × 0.25 = 0.375 W. That heat needs a path out of the board. Charging current normally tapers near the final voltage, so dividing capacity by current understates total time. If the sign runs while plugged in, choose a charger with suitable power path management. A load connected straight across the cell can interfere with the charger’s end of charge decision."
    ],
    [
      "### What protection adds",
      "A compatible protection circuit can disconnect a pack during specified faults such as excessive discharge or a short circuit. You still need a charger that controls both voltage and current. Verify the protection threshold against startup demand and the cable rating. Keep sharp fasteners away from the pouch, allow the clearance specified by the cell supplier and stop using a swollen or damaged pack. Do initial circuit checks from a current limited bench supply with the battery disconnected and any charging input removed."
    ],
    [
      "Before ordering, check the design in this order",
      "First, mark maximum and minimum voltages on the sketch. Second, add simultaneous loads and check startup limits. Third, calculate resistor heat and the drop along the complete supply loop. Fourth, check connector orientation, pad spacing and copper clearances against the chosen factory rules. Fifth, inspect the exported [Gerbers](/glossary/gerbers) and drill files in a separate viewer. Finally, write down the expected idle current and rail voltages so you have a concrete acceptance check when the boards arrive. The [manufacturing guide](/guides/prototype-to-manufacturing) covers the rest of the handoff."
    ],
    [
      "### Bring up one branch at a time",
      "With the supply off, inspect polarity and check for unexpected continuity from power to ground. Capacitors can briefly make a meter beep. Investigate a persistent low resistance before switching on. Power the regulator first where the design allows it, confirm its output, then enable the other branches individually. For a radio board, use the [ESP32 pinout](/tools/esp32-pinout) alongside the exact board schematic and pick a simple indicator exercise from [ESP32 projects for beginners](/blog/esp32-projects-for-beginners). Record what changes when the radio starts."
    ],
    [
      "A short glossary for reading datasheets",
      "A rail is a shared supply voltage. A net is a set of electrically connected points. Ground is the reference for your voltage readings. Duty cycle is the fraction of time a load is active. Tolerance describes how far a value can vary from its label. Headroom is the difference between what a part needs and what you can supply. Keep the [glossary](/glossary), [reference charts](/charts) and [electronics tools](/tools) handy when comparing two parts that use different units."
    ]
  ],
  "faq": [
    [
      "Can I use a larger resistor on an LED?",
      "Yes, a larger series resistance generally reduces current and brightness. Try the next larger standard value and check visibility under the lighting where the device will be used."
    ],
    [
      "Why does my board work from USB and fail on battery?",
      "Check the voltage at the board during startup. A weak cell, protection cutoff, thin leads or a regulator with insufficient input voltage can all cause a brief dip."
    ],
    [
      "Is two ounce copper always worth ordering?",
      "Check whether wider traces fit first. Thicker copper can increase cost and change the minimum spacing the factory can produce. Compare both options against your voltage and temperature limits."
    ],
    [
      "How do I convert 0.2 mm to mils?",
      "Divide 0.2 by 0.0254 to get about 7.87 mils. If 0.2 mm is a minimum clearance, rounding up to 8 mils preserves it."
    ],
    [
      "Can I use a multimeter to measure radio bursts?",
      "An ordinary display often updates too slowly. Use an oscilloscope with a suitable current probe or a power analyzer with enough bandwidth to capture the event."
    ],
    [
      "What should I do when two calculators disagree?",
      "Compare the units, temperature assumptions and formulas. For trace sizing, check the layer and copper thickness. For runtime, check whether the calculator includes the regulator and the time spent asleep."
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
