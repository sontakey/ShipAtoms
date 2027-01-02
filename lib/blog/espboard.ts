export default `Going from an ESP32 breadboard to a custom PCB means translating every wire. On an ESP32-S3 DevKit, the clock wire is J1 position 15, GPIO9 in firmware and module pad 17 on your board. Then add the circuits the DevKit gave you free.

! Keep the [working prototype](/guides/prompt-to-hardware-prototype) as a reference.
! Try the DevKit’s native USB port before you drop its USB-to-serial bridge.
! Look up your module in the assembler’s library first. It can decide the service.

## map | Map the breadboard to module pads

The example is a USB room logger: an ESP32-S3-DevKitC-1-N16R8 and a 3.3 V sensor breakout on a four-wire cable, so the sensor and driver stay the same.

Read the [DevKitC-1 v1.1 header tables](@s3), the [ESP32-S3-WROOM-1 datasheet](@wroom) and the [ESP32 pinout](/tools/esp32-pinout). I2C is on GPIO8 and GPIO9.

| On the DevKit | On the new board | What to check |
| J1 position 12, data | GPIO8, module pad 12 to sensor SDA | Pull-up to 3.3 V on the breakout. |
| J1 position 15, clock | GPIO9, module pad 17 to sensor SCL | Pad 15 is GPIO3, a strapping pin. |
| 3V3 and GND headers | Regulator output to pad 2 and the sensor, common ground | Same cable pin order at both ends. |
| USB and UART sockets | One USB-C socket plus serial test pads | Which port carries the app log. |
| Reset and Boot buttons | EN on pad 3 and GPIO0 on pad 27 | Both reachable when mounted. |

If the sensor moves onto the PCB, bring its capacitor, straps and pull-ups. Two equal pull-ups in parallel halve the resistance.

## module | Module or bare chip?

For this ESP32 custom PCB, keep the ESP32-S3-WROOM-1-N16R8 (16 MB flash, 8 MB octal PSRAM). Its memory uses GPIO35 to GPIO37, so keep them free. Check the full suffix on any substitute.

A [C3-MINI-1](@mini) needs a new pin map. USB is on GPIO18 and GPIO19, and GPIO9 is a boot strap, so a sensor holding it low at reset changes the boot.

A bare chip adds the crystal, radio matching and antenna to your job. A module keeps them in a known footprint.

## usb | Choose the USB-C data path

On the DevKit, move the cable to the socket marked USB, flash and replug. If the log vanishes, the app still writes to UART0.

For a USB 2.0 device on USB-C, give CC1 and CC2 each a 5.1 kΩ resistor to ground. Join both D+ contacts and both D− contacts at the socket. Add low-capacitance protection, and see the [Type-C sink requirements](@typec).

| Data path | Route from the socket | Recovery |
| Native USB Serial/JTAG | D− to GPIO19, pad 13. D+ to GPIO20, pad 14. | Keep BOOT and EN reachable if firmware reassigns USB pins. |
| USB-to-UART bridge | D− and D+ to the bridge. Its 3.3 V TX to RXD0, pad 36, RX to TXD0, pad 37. | Pick a bridge with DTR and RTS for auto reset. |

Route the pair to one place. For native USB, [Espressif’s schematic checklist](@s3design) suggests 22 or 33 Ω series resistor footprints near the chip.

## power | Size the 3.3 V supply

The module needs 3.0 to 3.6 V and at least 500 mA, plus your other loads.

An LDO (low-dropout linear regulator) suits light loads. At a hypothetical 200 mA, 5 V to 3.3 V burns (5 − 3.3) × 0.2 = 0.34 W. Run the [regulator thermal calculation](@ldo) and keep the temperature sensor away.

If it runs warm, use a buck converter and keep its switching loop away from the antenna.

A [single cell charged to 4.2 V](@cell) exceeds the module limit and later falls below 3.3 V. Use a buck-boost, cell protection and a power-path charger, and check charge current, temperature limits and reverse current into USB.

## boot | Make a blank board recoverable

Pull EN up to 3.3 V with 10 kΩ, add 1 µF to ground and wire RESET from EN to ground. Check the rise time on a slow battery start.

GPIO0 high boots normally. For the ROM downloader, hold BOOT, tap RESET, release BOOT, with GPIO46 floating or low. Check what drives GPIO0, GPIO3, GPIO45 and GPIO46 at reset.

For bridge auto reset, copy [Espressif’s two-transistor circuit](@reset): DTR drives GPIO0 and RTS drives EN. With native USB, add test pads for ground, TXD0, RXD0, GPIO0 and EN.

## layout | Place the antenna before routing

Let the WROOM-1 antenna overhang the board edge. If it can’t, follow the [Espressif module placement drawing](@s3layout) and keep every layer clear under it. Keep the ground vias under the module’s grounded end.

Espressif asks for 15 mm of clearance around the antenna inside the housing, and test range with the lid on and off.

On two layers, keep the bottom ground unbroken under USB, or use four as Espressif recommends for the bare S3 chip. Size the USB pair for 90 Ω differential, within 10%.

## bom | Check JLCPCB parts before layout freeze

In the [bill of materials](/guides/electronics-bom-and-component-sourcing), give each part a designator, footprint, maker part number and JLCPCB code.

| Location | Exact part | JLCPCB listing on 30 December 2026 |
| R1, EN pull-up | 0603WAF1002T5E, 10 kΩ, 1%, 0603 | [C25804](@basic), Basic, Economic or Standard |
| U1, radio module | ESP32-S3-WROOM-1-N16R8 | [C2913202](@jlcpart), Extended, Standard only, X-ray required |

The module forces Standard assembly, which per the [assembly capabilities](@pcba) needs 70 × 70 mm. Panel the 35 × 45 mm logger and keep rails clear of the antenna.

Recheck stock and [BOM field requirements](@bom) before you order.

## export | Export Gerbers, drills and the CPL

Run the rules check and refill zones. [JLCPCB lists](@limits) 0.10 mm track and space for two layers of 1 oz copper, so go wider. Run the [DFM checklist](/blog/automated-dfm-checks).

In [KiCad PCB Editor](@board), use one drill/place origin for every output.

| Deliverable | Export | Inspect before release |
| Fabrication ZIP | [Gerbers](/glossary/gerbers) for copper, mask, used silkscreen and Edge.Cuts, plus Excellon drills. | Reopen it. Check USB slots, holes and the antenna cutout. |
| BOM CSV | The fitted variant from Schematic Editor, grouped, with every designator. | Drop do-not-populate parts. Flag hand-fitted ones. |
| [Component placement list](/glossary/cpl-pick-and-place) | File, Fabrication Outputs, Component Placement, CSV, millimetres. | A through-hole filter can silently drop the USB-C socket. |

Match [JLCPCB’s CPL format](@place): Designator, Mid X, Mid Y in millimetres, Layer and Rotation counterclockwise.

Every fitted designator must be in both files. In the preview, check U1’s antenna, pin one and polarized parts. File it with the [manufacturing package](/guides/prototype-to-manufacturing).

## cost | What do five or ten assemblies cost?

From the [JLCPCB price table](@pricing), in US dollars, for Standard assembly with 100 joints per board. Use your own counts.

| Selected assembly fees | 5 boards | 10 boards |
| Setup $25.56 and stencil $8.21 | $33.77 | $33.77 |
| Two fixtures at $8.21 | $16.42 | $16.42 |
| 12 feeder loads at $1.53 | $18.36 | $18.36 |
| Machine soldering at $0.0016 per joint | $0.80 | $1.60 |
| X-ray at $1.64 per module | $8.20 | $16.40 |
| Assembly fee subtotal | $77.55 | $86.55 |

Five more boards add $9. Boards, parts, shipping and tax are extra.

The [lead-time guide](@lead) reports 24 to 48 hours of assembly after fabrication on over 90% of orders, or two to three days with the 24-hour PCB build. [Global component sourcing](@jprod) can add 9 to 15 days.

## first | Check the first assembly

Check for reversed parts and shorts before power. On a current-limited supply, confirm 3.3 V and EN. Flash, try USB-C both ways up and compare a reading with the breadboard.

If the log stops when Wi-Fi starts, look for a rail dip. If one plug orientation fails, check both CC resistors. Then reuse the design in other [ESP32 projects](/esp32-projects).

## faq | Frequently asked questions

? Can I keep the development board on a custom PCB? | Yes. A socketed carrier replaces jumpers and keeps the regulator, buttons and programming port. Check header spacing, cable access and antenna clearance.
? Can I swap an ESP32-C3-MINI-1 into this design? | It needs a new footprint and pin map. For C3 download, hold GPIO9 low and GPIO8 high at reset, and pull GPIO2 high.
? Are Gerbers enough for a populated board? | No. They describe the bare board. The assembler also needs a matched parts list, placement data and a drawing for orientation and hand-fitted parts.`
