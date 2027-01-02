export default `Cyberdecks are portable computers built around one job. Start with the command you want to type away from a desk. A trail logger needs a readable screen and reliable sleep. A field terminal needs a keyboard, a serial adapter and a way to recover offline.

! Try the [Cardputer demo](/projects/m5stack--m5cardputer-userdemo) before drawing a keyboard cutout.
! Compare the [T-Deck board files](@tdeckrepo) against the revision in your hand.
! A [Raspberry Pi Zero 2 W](/products/raspberry-pi-zero-2-w) can run a Linux shell. Budget room for its cables.

## task | What makes a cyberdeck useful in the field?

Picture a basement with no Wi-Fi. One hand holds a probe. The other picks a baud rate, saves a line and finds it after a restart. If that takes three keys and both thumbs, change the shortcut now.

An ESP32 cyberdeck can boot straight into a serial console or a firmware menu. Linux is worth its extra power draw when you need a compiler, local docs, a terminal multiplexer or a specific USB driver. The [ClockworkPi uConsole](@uconsole) assembly docs show how a modular Linux deck comes apart for service.

## types | Which cyberdeck architecture fits your project?

Pick the software first. If you only need recent sensor lines and a save button, microcontroller firmware can do it all.

| Design | A job it suits | What to verify before building |
| Raspberry Pi Linux terminal | Editing scripts and reading USB instruments | The program runs on ARM Linux and the instrument has a driver. |
| ESP32-S3 pocket deck | Short readings and menus | Which pins the screen, keyboard and storage already use. |
| E-ink notebook | Manuals and notes outdoors | Typing and scrolling at the panel's real refresh speed. |
| Pelican-style field case or clamshell | A larger screen, adapters and a removable keyboard | Lid balance and cable movement when fully loaded. |

A clamshell works with any design. A deep case's front edge can dig into your wrists, so mock it up with books.

The Zero 2 W suits a text console. Its USB data and power sockets are both micro USB, so mark them before ordering cables. After adding a hub, a board with full-size USB can take less room.

Compare the [M5Stack Cardputer documentation](https://docs.m5stack.com/en/core/Cardputer) with the [LilyGO T-Deck repository](@tdeckrepo). The original Cardputer has an ESP32-S3, a 56-key keyboard and a 240 × 135 display. The T-Deck adds a trackball and a 320 × 240 display.

For reading or writing, study [PocketMage](/projects/talismandesign--pocketmage_pda) and [CrossPoint Reader](/projects/crosspoint-reader--crosspoint-reader). CrossPoint is reader firmware, so check its supported devices. See the [e-ink gadget collection](/collections/ai-eink-gadgets) for one-press actions.

## budget | Three bills of materials

Planning allowances in US dollars for example builds. Reprice locally. They exclude tools, tax, shipping and failed prints. Count a part bundled with a board once.

| Part | Pocket terminal | Small Linux deck | Field workstation |
| Compute | $40 integrated handheld | $25 board | $80 board and cooling |
| Screen | Included | $35 HDMI panel | $80 daylight display allowance |
| Input | Included | $20 compact keyboard | $55 keyboard and pointer |
| Power | $10 USB supply | $30 power bank | $55 rated USB-C supply |
| Case, storage and leads | $10 | $40 | $80 |
| Total | $60 | $150 | $350 |

For the pocket build, start with the [Cardputer](/products/m5stack-cardputer), or the [T-Deck](/products/lilygo-t-deck) for a trackball. Check the radio option and antenna before choosing a case. See the [ESP32 pocket assistant](/projects/rau7han--esp32-ai-pocket-assistant) for a task-driven interface.

For Linux, see the [Pi Zero voice build](/projects/gilzone--pi-zero-voice-ai) and compare ports on the [Pi 4](/products/raspberry-pi-pi-4-model-b) and [Pi 5](/products/raspberry-pi-5). Lay real plugs on a paper outline.

## time | How much time and money should you set aside?

Add $15 for a USB serial adapter and $15 for a spare memory card to the $150 column: $180. Upgrades push a custom build toward $350. The field workstation assumes an outlet, so price a battery separately.

A $60 handheld takes an evening if its software supports the board. Learn flashing first with the [beginner ESP32 projects](/blog/esp32-projects-for-beginners). A Pi build takes one weekend for software and a mockup, and a second for the case and a battery run.

## screen | Test the display with a real log

Divide usable pixel width by font cell width. A 320 pixel viewport with an 8 pixel cell fits 40 characters, so an 80 column line wraps once. Try a narrower font before buying a bigger screen.

On SPI, a 320 by 240 frame at 16 bits per pixel is 153,600 bytes. At a nominal 40 megabits per second, one full transfer takes about 31 milliseconds. Redraw only changed rows. Check the [ESP32 pin assignments](/tools/esp32-pinout) against the schematic before sharing the bus with storage.

## displays | Should a cyberdeck use IPS, OLED or e-ink?

IPS LCD is a good default for Linux or a fast console. Its backlight always draws power, and a glossy cover can reflect the sky.

OLED suits a dark screen with bright text. Dim or blank a status bar that stays up for hours to reduce uneven wear.

E-ink holds a still image without power, but partial updates can leave ghost text. Follow the panel's full-refresh advice, and use a faster display for scrolling logs.

An HDMI module has a controller board and its own power. A bare ribbon-cable panel needs a matching controller and driver. Its sockets often set the lid's thickness.

## keyboard | How do you choose a cyberdeck keyboard?

Thumb keyboards suit two-handed grips. Ortholinear keyboards, with keys in a straight grid, fit a rectangular panel. Both hide punctuation on a second layer, so type this harmless sample in an editor:

~~~
cd ~/field-notes
grep "port_2" logs/day-01.txt | tail -n 5
~~~

Check you can reach Control and Escape while holding the deck. If one hand holds a probe, add a button that freezes scrolling and a visible pause indicator.

Use a USB keyboard for a first Linux build so input works during recovery. A wireless one must reconnect after a cold boot. Test key combinations on a custom matrix before cutting a panel.

## power | How long will the battery last?

Measure watts at the USB input with the backlight at outdoor brightness. A 20 Wh bank at an assumed 85% efficiency gives 17 Wh, or about 3.4 hours at a measured 5 W. Confirm with a timed discharge.

Use an intact protected pack and a matched charger. A battery management system can protect cells within its specified limits. Charging, power-path switching and regulated output each need their own documented support. Test whether a bank shuts down at low current and whether unplugging its charger resets the computer. Shut Linux down before interrupting power.

## supply | What do a UPS and battery management system actually do?

Start on the bench with the specified supply. [Raspberry Pi's power requirements](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#power-supply) recommend 5 V at 3 A for the Pi 4 and 5 V at 5 A for the Pi 5. A 30 W bank may only reach that at a higher voltage.

A battery management system, or BMS, cuts off a pack past its voltage or current limits. An uninterruptible power supply, or UPS, keeps the load running when input drops. On Linux, look for a low-battery signal that triggers shutdown before files are lost. Also check how the unit starts again after power returns.

Use a complete battery assembly with documented output limits. Keep it clear of heatsinks, sharp edges and hinge hardware. Do not compress a pouch cell to close a lid or connect two power outputs together to get more current. If a pack swells, becomes unusually hot or shows physical damage, stop using it and follow the manufacturer's safety guidance.

Start with the computer alone, then add the screen, storage and radio one at a time, powered off between changes. Boot after each addition. If it resets when the backlight comes on, try the specified wall supply and a short, rated cable before reinstalling the operating system.

## radio | Which wireless and radio options belong in a field deck?

Test Wi-Fi and Bluetooth with the lid closed, held as you use it. A hand, metal faceplate or battery over the antenna can break a bench-tested link.

LoRa sends small messages between compatible radios. Check whether your T-Deck has one, its band and the specified antenna. A LoRa radio alone does not give you a LoRaWAN network. Check local transmission rules and fit the proper antenna before transmitting.

A receive-only software-defined radio (SDR) tunes signals in software. Start with a local public broadcast where permitted. If interference changes with screen brightness, move it away from the display.

## enclosure | Print a slice before the shell

Tape the screen and keyboard to cardboard. Type a slash, pipe, escape and control sequence in your outdoor gloves, then set the hinge.

Model the board and connectors in [build123d](/guides/build123d). Print only the port wall and one corner. Add strain relief, keep the board maker's antenna clearance and keep screws away from the battery. Plan the next test with the [tolerance chart](/charts/3d-print-tolerance-chart).

## materials | When should you print a case or machine a panel?

A [3D-printed enclosure](/blog/3d-printed-enclosure) makes cable guides and posts easy. See the [beginner printing walkthrough](/blog/3d-printing-for-beginners) and the [Raspberry Pi case guide](/blog/3d-printed-raspberry-pi-case). With [text-to-CAD tools](/blog/text-to-cad), give exact hole centers, then measure the export.

A CNC-milled front panel suits a large case. Deburr cable passages and insulate circuits from conductive panels.

On a hinged lid, leave a cable loop secured on both sides and check the latch never catches it. Cutting holes in a sealed case can ruin its water resistance, so keep the deck dry unless tested.

## build | How to build a Raspberry Pi cyberdeck step by step

This build logs a low-voltage development board with a Linux board, HDMI display, USB keyboard and USB serial adapter. Work indoors first.

1. Draw the layout full size, with the battery low and every plug traced with its cable. Check the open case doesn't tip when you press the top row.

2. Write Raspberry Pi OS with [Raspberry Pi Imager](https://www.raspberrypi.com/software/). Double-check the target card, because writing erases it. Save the instrument manual locally.

3. Connect the display with power off. Install a logging serial terminal such as minicom while online, then reboot offline and confirm it opens.

4. Plug in the adapter's USB end with the instrument side disconnected. Compare serial devices before and after. This directory often has a stable name:

~~~
ls -l /dev/serial/by-id/
~~~

5. Check the manual for electrical levels. For a receive-only link between compatible, common-ground logic devices, power down and wire instrument transmit to adapter receive, grounds together. Leave the adapter's power pin disconnected when the instrument has its own supply. Use an appropriate isolated interface if the equipment cannot safely share a ground.

6. Set the serial format. For example, 115200 8N1 means 115200 baud, eight data bits, no parity and one stop bit. Log to a new file and restart the instrument to catch its opening message.

7. Mount boards on standoffs with power disconnected. Run it open first, then closed, watching temperature and low-voltage warnings.

8. Run a full session on battery, shut down cleanly and reboot without Wi-Fi. If the clock resets offline, add a session number to filenames or a supported battery-backed clock.

> Put a short copy of the recovery instructions inside the lid. Include the adapter name, serial settings, log folder and shutdown procedure. Those details are hardest to look up when the deck itself is the only computer available.

## faults | Why does a cyberdeck work on the bench but fail in its case?

| Symptom | First useful comparison |
| The console shows scrambled text. | Check baud rate and framing, then the electrical interface. |
| The screen goes black as the hinge moves. | Power down and check the cable loop and both connectors. |
| The computer slows down after several minutes. | Rerun with the lid open and compare temperatures and throttling. |
| The pocket deck turns off while idle. | Check the bank's minimum load and any low-current mode. |
| The keyboard misses presses during a screen redraw. | Update fewer rows and check the firmware's scan rate. |

## glossary | What do common cyberdeck terms mean?

A single-board computer (SBC) puts a computer on one board. A microcontroller runs one dedicated program, its firmware. Flashing writes firmware to storage.

UART sends serial characters. SPI is a clocked link, often to displays. A pinout maps connector pins, and a schematic shows what they connect to.

Watts measure power and watt-hours measure energy. A milliamp-hour rating only compares packs at a known voltage.

## faq | Frequently asked questions

? Can I build a cyberdeck without Linux? | Yes. A microcontroller can run a terminal or logger if its firmware supports your peripheral.
? What should I test before printing the lid? | Cold boot, shortcuts, readable text, cable clearance, temperatures and a clean battery shutdown.
? Can I connect a serial cable directly? | Check both ends first. RS-232 and low-voltage UART pins need a transceiver between them, with matched logic levels and a checked ground.
? How much does a cyberdeck cost to build? | About $60 for an integrated pocket device or $180 to $350 for a custom Linux terminal. Check that this covers portable power, storage and the instrument cable.
? Can I use a cyberdeck offline? | Yes. Store manuals and programs locally and test opening files after an offline restart.
? Is e-ink good for a terminal? | For static text, yes. For fast output, use IPS and a key that pauses scrolling.
? Do I need a 3D printer to build a cyberdeck? | No. Mount the parts on a removable panel in an existing case.`
