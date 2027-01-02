export default `For a first KiCad board, make a 5 V indicator with a keyed input, one resistor and a red LED. Trace positive to the anode and the cathode back to ground on paper before you order.

! At 2 V forward voltage, 330 ohms gives about 9.1 mA. Enter 3 V and 330 ohms in the [Ohm’s law calculator](/tools/ohm-law-calculator) to check resistor heating. Check your part with the [LED resistor calculator](/tools/led-resistor-calculator).
! Download the connector drawing before choosing a footprint.
! Keep fabrication and assembly files in separate folders for each revision.

## schematic | Draw and check one complete circuit

Create a project in [KiCad](https://docs.kicad.org/master/en/getting_started_in_kicad/getting_started_in_kicad.html). In Schematic Editor, wire a two-pin connector's pin 1 to a resistor, the resistor to the LED anode and the cathode to pin 2. Label supply and ground. Check for junction dots, and highlight each net to catch an endpoint one grid step short.

Annotate the symbols and run the Electrical Rules Checker (ERC). If a passive connector feeds an undriven power input, confirm the external source before adding a PWR_FLAG. The flag tells ERC where power comes from but cannot fix swapped leads. Explain every exception.

## footprints | Match pads to physical leads

In Assign Footprints, compare each data sheet with the pad numbers in the footprint viewer. A 3D render can look right with the pins reversed.

|Part|Measure|Reject the footprint if|
|J1|Pitch and mating direction|The cable exits through another part|
|R1|Body length and lead spacing|Leads must bend at the body|
|D1|Cathode mark and pad number|The symbol cathode maps to the anode hole|

Print the board at 1:1 with scaling off, check it with a ruler and lay the real parts on it. For a later controller board, compare the [ESP32 pinout](/tools/esp32-pinout) with the exact [S3 development board](/products/espressif-esp32-s3-devkitc-1-n8r8) before copying a header pattern.

## layout | Place, route and run DRC

In PCB Editor, run Update PCB from Schematic. Draw one closed outline on Edge.Cuts. In Board Setup, enter your fab's clearance, track width, drill and copper-to-edge limits for your stackup. Convert units with the [mm to mil tool](/tools/mm-to-mil-converter).

Put the connector at a reachable edge and the LED where it shows. Route the supply and return, mark polarity on silkscreen clear of pads and refill zones after moving tracks.

Run the Design Rules Checker (DRC) with schematic parity on. Fix unconnected items, clearance errors and outline gaps. Inspect the copper under any warning you exclude.

To try an autorouter, run [KouRoute](/software/kouhei1970--kouroute) on its four-layer demo. It writes a separate routed copy. Route power and fast signals by hand first, then run DRC on the copy.

## release | Inspect the files the factory will receive

Plot Gerbers for used copper layers, both masks, needed silkscreens and Edge.Cuts, plus paste if you order a stencil. Generate Excellon drills with a consistent origin and your fab's plated and non-plated convention. Unpack the final ZIP in an empty folder and load it into Gerber Viewer.

Measure the outline and connector pitch. Toggle drills over copper to check holes are centered. Confirm mask openings expose pads, there is one outline and bottom text reads correctly from below. Compare with the [Gerber guide](/glossary/gerbers).

[fabPlane](/software/fabplane--fabdesk) lets an agent work on an existing project using its bundled KiCad build. Keep an untouched copy, since files saved by a newer development build may not open in an older release, as the [VAIO P replacement boards](/projects/fabplane--vaio-p-boards) show.

## assembly | Reconcile the BOM and placement file

Export a bill of materials from Schematic Editor with references, quantities, values, footprints and manufacturer part numbers. In PCB Editor, generate placement files (CPL) with X, Y, side and rotation, and confirm units and origin in the assembly preview. Through-hole parts may need manual placement. Agree on the fitted parts before comparing counts.

Match each fitted reference to its placement record and check pin 1 or polarity. Drop do-not-fit parts from the order. Check the outline against an [enclosure project](/projects/szymswiat--cq-enclosure) before fixing the holes. Archive the source revision with the exact files you inspected.

## faq | Frequently asked questions

? Can I order a bare PCB without a BOM? | Usually yes. Send the fabrication layers, drill files and stackup. The BOM and placement files are only for assembly.
? What should I check before applying power? | With power off, check polarity and for a supply short. Then power it from a current-limited supply and measure the resistor voltage to get the real LED current.`;
