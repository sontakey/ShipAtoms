export default `For a first KiCad board, make a 5 V indicator with a keyed input, one resistor and a red LED. Follow the positive terminal all the way to the LED anode, then follow the cathode back to ground. You can check that entire circuit on paper before ordering it.

! At 2 V forward voltage, 330 ohms gives about 9.1 mA. Enter 3 V and 330 ohms in the [Ohm’s law calculator](/tools/ohm-law-calculator) to check resistor heating. Check your part with the [LED resistor calculator](/tools/led-resistor-calculator).
! Download the connector drawing before choosing a footprint.
! Keep fabrication and assembly files in separate folders for each revision.

## schematic | Draw and check one complete circuit

Create a project in [KiCad](https://docs.kicad.org/master/en/getting_started_in_kicad/getting_started_in_kicad.html). In Schematic Editor place a two-pin connector, resistor and LED. Wire pin 1 to the resistor, the other end to the anode and the cathode to connector pin 2. Label the supply and ground. Look for junction dots where wires meet. Highlight each net to catch an endpoint that landed one grid step short.

Annotate the symbols and run Electrical Rules Checker (ERC). If a passive connector supplies an otherwise undriven power input, confirm the external source before adding a PWR_FLAG on that net. A flag tells ERC where power comes from. It cannot correct swapped leads. Explain every exception before moving on.

## footprints | Match pads to physical leads

Use Assign Footprints. Start with parts you can measure. Compare the component data sheet with the pad numbers in the footprint viewer. A 3D render can look plausible even when pin numbers are reversed.

|Part|Measure|Reject the footprint if|
|J1|Pitch and mating direction|The cable exits through another part|
|R1|Body length and lead spacing|Leads must bend at the body|
|D1|Cathode mark and pad number|The symbol cathode maps to the anode hole|

Print the board at 1:1 with scaling disabled. Verify scale with a ruler and place the real components over the print. For a future controller board, compare the [ESP32 pinout](/tools/esp32-pinout) with the exact [S3 development board](/products/espressif-esp32-s3-devkitc-1-n8r8) before copying a header pattern.

## layout | Place, route and run DRC

In PCB Editor use Update PCB from Schematic. Draw one closed perimeter on Edge.Cuts. Set clearances, minimum track width, drills and copper-to-edge distance in Board Setup from the chosen stackup and fabrication service. Convert published limits with the [mm to mil tool](/tools/mm-to-mil-converter).

Place the connector at the accessible edge and the LED where it will be visible. Route the supply and its return. Mark polarity on silkscreen away from exposed pads. Refill zones after moving tracks. Run Design Rules Checker (DRC) with schematic parity enabled. Resolve unconnected items, clearance errors and outline gaps. Inspect the actual copper under any warning you exclude.

To see what an autorouter does with a placed board, try [KouRoute](/software/kouhei1970--kouroute) on its bundled four-layer demo. It writes a separate routed copy and leaves your file untouched. Draw power and fast-signal tracks yourself first, then run DRC again on the routed copy.

## release | Inspect the files the factory will receive

Plot Gerbers for all used copper layers, both solder masks, required silkscreens and Edge.Cuts. Include paste layers when ordering a stencil. Generate Excellon drills using a consistent origin and the fabricator's plated and non-plated hole convention. Unpack the final ZIP in an empty directory and load those files into Gerber Viewer.

Measure the outline and connector pitch. Toggle the drills over copper and look for centered holes. Check that mask openings expose pads, the board has one perimeter and bottom text reads correctly from below. Compare with the [Gerber guide](/glossary/gerbers).

If you want an agent to help with an existing project, [fabPlane](/software/fabplane--fabdesk) opens KiCad projects with its bundled KiCad build. Keep an untouched copy first, because files saved by a newer development build may not open in an older KiCad release. The [VAIO P replacement boards](/projects/fabplane--vaio-p-boards) show this version difference in practice.

## assembly | Reconcile the BOM and placement file

Export a bill of materials from Schematic Editor with references, quantities, values, footprints and manufacturer part numbers. In PCB Editor generate component placement files (CPL) with X, Y, side and rotation. Confirm units and origin in the assembly preview. Through-hole parts may require manual placement. Agree on the populated subset before comparing counts.

For each fitted reference, match the BOM to the placement record and inspect pin 1 or polarity. Remove do-not-fit parts from the assembly order. Compare the mechanical outline with an [enclosure project](/projects/szymswiat--cq-enclosure) before freezing mounting holes. Archive the source revision with the exact files you inspected.

## faq | Frequently asked questions

? Can I order a bare PCB without a BOM? | Usually yes. Supply the fabrication layers, drill files and stackup requirements. A BOM and placement data describe assembly.
? What should I check before applying power? | With power removed, inspect polarity and check for a supply short. Use a current-limited supply and measure the resistor voltage to calculate actual LED current.`;
