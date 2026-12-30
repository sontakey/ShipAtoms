export default `The clock wire on an ESP32-S3 breadboard can have three correct numbers. It plugs into position 15 on header J1, the firmware calls it GPIO9, and the custom PCB must route it to pad 17. Use that same translation for every wire, then account for the circuits that never needed a jumper.

! Keep the [working prototype](/guides/prompt-to-hardware-prototype) intact so you can compare its startup log and sensor readings with the first assembly.
! Try the DevKit’s native USB port before you remove its USB-to-serial bridge.
! Check the exact module in the assembler’s parts library before sizing the board. It can change which assembly service you need.

## map | Map the breadboard to module pads

Take a USB-powered room logger with an ESP32-S3-DevKitC-1-N16R8 and a 3.3 V sensor breakout. For the first revision, keep the breakout on a four-wire cable. That lets you change the controller board and keep the same sensor, address and driver.

Open the [DevKitC-1 v1.1 header tables](@s3) beside the [ESP32-S3-WROOM-1 datasheet](@wroom). Use the [ESP32 pinout](/tools/esp32-pinout) to orient the board, then follow each signal into the module footprint. Here the firmware explicitly selects GPIO8 and GPIO9 for the two-wire I2C bus.

| On the DevKit | On the new board | What to check |
| J1 position 12, data | GPIO8, module pad 12 to sensor SDA | Trace the pull-up to 3.3 V on the breakout. |
| J1 position 15, clock | GPIO9, module pad 17 to sensor SCL | Pad 15 is GPIO3, a strapping pin. |
| 3V3 and GND headers | Regulator output to pad 2 and the sensor, common ground | Match the cable pin order at both ends. |
| USB and UART sockets | One USB-C socket plus serial test pads | Record which port carries the application log. |
| Reset and Boot buttons | EN on pad 3 and GPIO0 on pad 27 | Leave both accessible with the board mounted. |

If you move the sensor onto the PCB later, bring its bypass capacitor, address straps and bus pull-ups with it. Two equal pull-ups in parallel halve the resistance. Check the combined load before fitting another pair.

## module | Module or bare chip?

For this ESP32 custom PCB design, keep the ESP32-S3-WROOM-1-N16R8. Its 16 MB of flash and 8 MB of octal PSRAM match the example kit. Leave GPIO35 through GPIO37 out of the connector plan because the memory interface uses them. Check the full suffix before approving a substitute.

A [C3-MINI-1](@mini) can suit a smaller logger if the firmware and pin budget fit. Redraw the pin map first. Its USB data lines use GPIO18 and GPIO19. More importantly, the proposed sensor clock on GPIO9 would share the C3 boot strap. A sensor holding that line low at reset can change how the board starts.

A bare chip puts the crystal, radio matching network, antenna design and more supply routing on your board. Price the layout work and radio measurements alongside any parts savings. A module keeps that work inside a known footprint, though the enclosure can still spoil reception.

## usb | Choose the USB-C data path

On the DevKit, move the data cable from the UART socket to the socket marked USB. Flash the firmware, unplug it, reconnect it and look for the next reading. If flashing works but the log vanishes, check whether the application still writes to UART0.

For a USB 2.0 device that takes power from a USB-C receptacle, give CC1 and CC2 separate 5.1 kΩ resistors to ground. Keep them independent. Join the two D+ contacts near the socket and do the same for D−. Add low-capacitance protection at the connector. Check the [Type-C sink requirements](@typec) and stay within the current the source permits.

| Data path | Route from the socket | Recovery |
| Native USB Serial/JTAG | D− to GPIO19, pad 13. D+ to GPIO20, pad 14. | Keep BOOT and EN available if firmware reassigns USB pins. |
| USB-to-UART bridge | D− and D+ to the bridge. Connect its 3.3 V TX to RXD0, pad 36, and RX to TXD0, pad 37. | Use a bridge with DTR and RTS for automatic reset. |

Choose one destination for the pair. For native USB, [Espressif’s schematic checklist](@s3design) suggests series resistor footprints near the processor, starting with 22 or 33 Ω per line. For a bridge, use its own reference circuit.

## power | Size the 3.3 V supply

The module specifies 3.0 to 3.6 V and calls for a supply capable of at least 500 mA. Add the sensor and any other simultaneous loads to the regulator budget. That 500 mA figure describes capacity. It won’t tell you how long a battery will last.

A low-dropout linear regulator (LDO) is simple for a lightly loaded USB board. At a hypothetical continuous 200 mA, dropping 5 V to 3.3 V turns (5 − 3.3) × 0.2 = 0.34 W into heat. Use the [regulator thermal calculation](@ldo) for the actual package and copper area. Keep the temperature sensor away from the regulator.

If the board runs warm, compare a switching buck converter at the same load. Check its light-load current too. Follow its layout drawing for the inductor and input capacitor, and keep the switching loop away from the antenna. Fit the regulator’s specified capacitors and local bypass parts at the module.

For a battery version, a [single cell charged to 4.2 V](@cell) exceeds the module limit. As it discharges below 3.3 V, a buck alone can no longer hold that output. Consider a buck-boost regulator, cell protection and a charger with power-path management if the logger must run while charging. Check charge current, temperature limits and reverse current into USB.

## boot | Make a blank board recoverable

Pull EN up to 3.3 V and connect RESET from EN to ground. Espressif suggests starting with 10 kΩ up and 1 µF from EN to ground. Check the rise time against the actual supply, especially during a slow battery startup.

On the S3, keep GPIO0 high for normal boot. To enter the ROM downloader, hold BOOT to ground GPIO0, tap RESET, then release BOOT. Leave GPIO46 floating or low for download. Check anything connected to GPIO0, GPIO3, GPIO45 and GPIO46 during reset, before firmware can set pin directions.

For bridge auto-reset, follow [Espressif’s two-transistor circuit](@reset). DTR controls GPIO0 and RTS controls EN. The circuit prevents a terminal asserting both lines from holding the board in reset. For the native USB version, expose ground, TXD0, RXD0, GPIO0 and EN as labeled test pads for a 3.3 V serial adapter.

## layout | Place the antenna before routing

Put the WROOM-1 antenna beyond the carrier edge with the feed point near the edge. If it cannot overhang, follow the [Espressif module placement drawing](@s3layout) for cutouts below and on either side of the antenna. Keep copper, tracks and parts out of that zone on every layer. Retain the ground and stitching vias shown by the drawing under the grounded end of the module.

Espressif recommends at least 15 mm of clearance around the antenna in all directions inside the housing. Check the battery, mounting posts, cable and lid in the assembled position. Compare range and throughput with the lid on and off.

For a simple two-layer carrier, route on top and keep the bottom ground plane continuous under USB. If the return current would have to detour around a slot or signal trace, move the trace or use four layers. Espressif recommends four for the S3 chip, with uninterrupted ground on layer two. In either case, use the actual stackup to size the USB pair for 90 Ω differential impedance, within 10%.

## bom | Check JLCPCB parts before layout freeze

Give each fitted location a designator. In the [bill of materials](/guides/electronics-bom-and-component-sourcing), keep Comment, Designator and Footprint alongside the manufacturer part number and JLCPCB code. These two entries illustrate why the library match matters.

| Location | Exact part | JLCPCB listing on 30 December 2026 |
| R1, EN pull-up | 0603WAF1002T5E, 10 kΩ, 1%, 0603 | [C25804](@basic), Basic, Economic or Standard |
| U1, radio module | ESP32-S3-WROOM-1-N16R8 | [C2913202](@jlcpart), Extended, Standard only, X-ray required |

The module sets the service for this assembly. JLCPCB’s [assembly capabilities](@pcba) list a 70 × 70 mm minimum for Standard single boards and panels, plus tooling rails and fiducials. For a 35 × 45 mm logger, agree on a panel with the assembler. Check that a rail or adjacent board won’t hit the overhanging antenna during assembly or separation.

Recheck stock, classification and [BOM field requirements](@bom) for the selected service. Economic assembly charges for Extended feeder loading. Standard charges for both classes. Consolidating identical resistors can help, but changing a Basic part won’t make this module eligible for Economic assembly.

## export | Export Gerbers, drills and the CPL

Run the schematic electrical rules check, update the PCB and refill zones. For two layers and 1 oz copper, [JLCPCB lists](@limits) 0.10 mm minimum track width and spacing. Use wider geometry where possible. Set via, slot and edge rules separately. Run the layout checks and review the [DFM checklist](/blog/automated-dfm-checks) against the chosen process.

In [KiCad PCB Editor](@board), set a single drill/place origin. Use it for plots, drills and placement. Save each revision in a clean folder.

| Deliverable | Export | Inspect before release |
| Fabrication ZIP | Plot [Gerbers](/glossary/gerbers) for all copper layers, solder masks, used silkscreens and Edge.Cuts. Generate Excellon drills. | Reopen the ZIP in a viewer. Check USB shell slots, mounting holes and the antenna cutout against copper. |
| BOM CSV | Export the fitted variant from Schematic Editor. Group identical parts and list every designator. | Exclude parts marked do not populate and flag anything you will hand-fit. |
| [Component placement list](/glossary/cpl-pick-and-place) | In File, Fabrication Outputs, select Component Placement. Choose CSV and millimetres. | A filter excluding through-hole pads can silently remove a USB-C socket with soldered shell legs. |

Map the placement columns to [JLCPCB’s CPL format](@place). Use Designator, Mid X, Mid Y, Layer and Rotation. Coordinates locate the component centre in millimetres. Use Top or Bottom and degrees positive counterclockwise. Check the origin of asymmetric footprints against the intended pickup point.

Expand grouped BOM rows and compare the factory-fitted designators with the CPL one for one. If J1 appears only in the BOM, fix the export before proceeding. In the assembly preview, check U1’s antenna end and pin one, the socket opening and every polarized part. Save the approved view with the [manufacturing package](/guides/prototype-to-manufacturing).

## cost | What do five or ten assemblies cost?

Use the [JLCPCB price table](@pricing) to separate batch charges from per-board costs. Here is a planning example in US dollars for single-sided Standard assembly with 12 feeder loads, 100 machine-soldered joints per board, one X-rayed module per board and two fixtures. Replace those assumptions with the counts on the quote.

| Selected assembly fees | 5 boards | 10 boards |
| Setup $25.56 and stencil $8.21 | $33.77 | $33.77 |
| Two fixtures at $8.21 | $16.42 | $16.42 |
| 12 feeder loads at $1.53 | $18.36 | $18.36 |
| Machine soldering at $0.0016 per joint | $0.80 | $1.60 |
| X-ray at $1.64 per module | $8.20 | $16.40 |
| Assembly fee subtotal | $77.55 | $86.55 |

The extra five boards add $9 in these fees. Budget separately for the bare boards, modules and other parts, any hand work, panel charges, packing, shipping and tax. Get a fresh quote for the complete printed circuit board assembly (PCBA) before choosing the batch size.

JLCPCB’s [lead-time guide](@lead) reports 24 to 48 hours for surface-mount assembly after fabrication on over 90% of orders. If the order qualifies for its 24-hour PCB build, that gives roughly two to three days of production. Allow separately for review, approvals and transit. [Global component sourcing](@jprod) alone can take 9 to 15 days.

## first | Check the first assembly

Inspect the unpowered board for reversed parts and shorts. Start with a current-limited supply, verify 3.3 V at the module and check EN. Flash one board, try USB-C in both orientations and capture a cold boot with the sensor attached. Compare the bus address and first reading with the breadboard. Watch the supply at the module during Wi-Fi startup.

If the log stops when the radio starts, check for a rail dip before changing the sensor driver. If only one plug orientation works, inspect both CC resistors and both sets of data contacts. Save the result and revision beside the firmware before adapting the design to other [ESP32 projects](/esp32-projects).

## faq | Frequently asked questions

? Can I keep the development board on a custom PCB? | Yes. A carrier with sockets can replace jumper wires while keeping the regulator, buttons and programming interface. Verify header spacing, cable access and antenna clearance against the actual board.
? Can I swap an ESP32-C3-MINI-1 into this design? | It needs a different footprint and pin map. For C3 joint download, hold GPIO9 low and GPIO8 high at reset. Espressif also recommends pulling GPIO2 high. Recheck the sensor wiring before porting the firmware.
? Are Gerbers enough for a populated board? | Gerbers and drill files describe the bare board. The assembler also needs a matched parts list and placement data for the fitted variant. Supply a drawing to clarify orientation and anything left for hand assembly.`
