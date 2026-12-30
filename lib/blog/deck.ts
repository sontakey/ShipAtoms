export default `Cyberdecks are portable computers that makers assemble around a particular task. You might build one because you need a physical keyboard beside a machine, a screen you can read in direct sun or a case that holds every adapter you need for a field visit. Start with the command you want to type away from a desk. A trail logger needs a readable display and reliable sleep. A field terminal needs a keyboard, a serial adapter and a way to recover when the network fails.

! Try the [Cardputer demo](/projects/m5stack--m5cardputer-userdemo) before drawing a keyboard cutout.
! Compare the [T-Deck board files](@tdeckrepo) against the revision in your hand.
! A [Raspberry Pi Zero 2 W](/products/raspberry-pi-zero-2-w) can run a Linux shell. Budget room for its cables.

## task | What makes a cyberdeck useful in the field?

Imagine debugging a sensor in a basement with no Wi-Fi. In one hand you need to hold the probe. With the other you must select a baud rate, read a line of output, save it and find it again after a restart. Try those actions on your proposed keyboard. If a common operation requires three keys and both thumbs, change the shortcut now.

An ESP32 cyberdeck can boot straight into a serial console or a menu of firmware tools. Linux earns its extra power draw if the job requires a compiler, local documentation, a terminal multiplexer or a particular USB driver. The [ClockworkPi uConsole](@uconsole) illustrates the modular Linux approach. Use its assembly documents to study how the keyboard, display and compute module come apart for service.

## types | Which cyberdeck architecture fits your project?

Choose the software first. If you already use a Linux program to decode a log file, find out whether it runs on the processor you intend to carry. If all you need is the last few lines from a sensor and a button to save them, you can put that entire routine in a microcontroller’s firmware. The difference becomes especially clear when you try to recover a file without an internet connection.

| Design | A job it suits | What to verify before building |
| Raspberry Pi Linux terminal | Editing scripts and reading USB instruments | Confirm the program runs on ARM Linux and the instrument has a compatible driver. |
| ESP32-S3 pocket deck | Collecting short readings and navigating menus | Check which pins the screen, keyboard and storage already occupy. |
| E-ink notebook | Reading manuals or drafting notes outdoors | Try typing and scrolling at the panel’s actual refresh speed. |
| Pelican-style field case or clamshell | Carrying a larger screen, adapters and a removable keyboard together | Check lid balance and cable movement with the case fully loaded. |

A clamshell describes how the computer folds, so you can combine it with any of the other choices. A shallow hinged enclosure works on a train table. A deep equipment case can carry leads underneath a removable instrument panel, but its front edge can dig into your wrists. Mock up that edge with a stack of books before deciding how deep the base needs to be.

For a Linux deck, the Zero 2 W makes sense for a compact text console. Its USB data connection and power input use similar-looking micro USB sockets. Identify both on the drawing before ordering cables. A keyboard and a USB serial adapter may already require a hub. A larger board with several full-size USB sockets can save space once you include the hub and its leads.

For a pocket deck, compare the [M5Stack Cardputer documentation](https://docs.m5stack.com/en/core/Cardputer) with the [LilyGO T-Deck repository](@tdeckrepo). The original Cardputer combines an ESP32-S3, a 56-key keyboard and a 240 × 135 display. The T-Deck adds a trackball and a 320 × 240 display. Try selecting a filename, correcting a typo and returning to the console. Those three actions tell you whether the pointing device earns its space.

For a reading or writing deck, study [PocketMage](/projects/talismandesign--pocketmage_pda) for the layout of a keyboard-equipped organizer and [CrossPoint Reader](/projects/crosspoint-reader--crosspoint-reader) for a reading interface. CrossPoint is reader firmware, so check its supported devices before assuming you can use it with a loose display. Compare the [e-ink gadget collection](/collections/ai-eink-gadgets) for ways to keep frequently used actions available without reopening a menu.

## budget | Three bills of materials

These are planning allowances in US dollars for example builds. Reprice each line locally. They exclude tools, tax, shipping and failed prints. Count a part bundled with a board only once.

| Part | Pocket terminal | Small Linux deck | Field workstation |
| Compute | $40 integrated handheld | $25 board | $80 board and cooling |
| Screen | Included | $35 HDMI panel | $80 daylight display allowance |
| Input | Included | $20 compact keyboard | $55 keyboard and pointer |
| Power | $10 USB supply | $30 power bank | $55 rated USB-C supply |
| Case, storage and leads | $10 | $40 | $80 |
| Total | $60 | $150 | $350 |

Start the pocket build with the [Cardputer](/products/m5stack-cardputer) or compare the [T-Deck](/products/lilygo-t-deck) if you prefer a trackball. Check the exact radio option and antenna requirements before choosing a case. The [ESP32 pocket assistant](/projects/rau7han--esp32-ai-pocket-assistant) is a useful second reference for a task-driven interface.

For Linux, inspect a [Pi Zero voice build](/projects/gilzone--pi-zero-voice-ai) for peripheral choices. Compare the port arrangement of the [Pi 4](/products/raspberry-pi-pi-4-model-b) against the [Pi 5](/products/raspberry-pi-5). Place actual plugs on a paper outline. A right-angle adapter can block the adjacent port, and a memory card still needs finger clearance.

## time | How much time and money should you set aside?

The $150 column assumes a minimal Linux machine. Add a $15 allowance for a compatible USB serial adapter and $15 for a spare prepared memory card to reach $180 for the example field terminal. A hub, a brighter screen or a stronger hinge can take a custom Linux build toward $350. The field workstation column includes a supply for use near an outlet. Price a portable battery separately if that model needs to work away from power.

For a $60 handheld, the integrated display and keyboard do most of the work. Allow an evening to run the manufacturer's demo, change a shortcut and save a test file if the software already supports the board. Writing a new display driver or designing a keyboard changes the schedule substantially. The [beginner ESP32 projects](/blog/esp32-projects-for-beginners) are a useful way to learn how to flash a board and read its startup messages first.

For a Pi with a ready-made screen and keyboard, reserve one weekend for software, wiring and a cardboard mockup. Leave a second weekend for the first enclosure, cable changes and a battery run. Ask a print service about lead time before arranging a field trip. A replacement panel that takes an afternoon to model can still take another week to arrive.

## screen | Test the display with a real log

Divide the usable pixel width by your font cell width and round down. A 320 pixel viewport with an 8 pixel cell fits 40 characters before margins. An 80 column diagnostic line wraps once, and a timestamp may occupy half the first line. Try a narrower font and a shortcut to hide timestamps before moving to a bigger display.

On an SPI display, a 320 by 240 frame at 16 bits per pixel holds 153,600 bytes. At a nominal 40 megabits per second, one full transfer alone takes about 31 milliseconds. Updating only the changed text rows leaves more time for keyboard scanning. Confirm the [ESP32 pin assignments](/tools/esp32-pinout) against the board schematic before sharing the bus with storage.

## displays | Should a cyberdeck use IPS, OLED or e-ink?

An IPS LCD is a practical starting point for a Linux desktop or fast-moving console. Its backlight stays on even when most of the screen is black. Look at the display from the angle you will use when the deck sits below eye level. A glossy cover can reflect the sky directly into your eyes even when the bare panel looks good indoors.

OLED pixels emit their own light. A dark interface with a few bright characters can suit a small status display. Compare power using the actual screen content, because a white document lights far more pixels than a black console. If the same bright status bar will remain visible for hours, consider dimming or blanking it when idle to reduce uneven wear.

E-ink holds a static image without continuously driving the panel. The rest of the computer can still consume power. Some panels support partial updates that leave faint traces of older text. Read the panel instructions for when to perform a full refresh. For a notebook, try refreshing the current line while typing and repainting the page during a natural pause. For rapidly scrolling logs, use a faster display or show a summary with a key to open individual records.

Before mounting any panel, check the interface as well as its dimensions. A finished HDMI module usually has a controller board and a separate power requirement. A bare panel with a ribbon cable may require a specific controller, connector orientation and software driver. Include the controller in the cardboard layout. Its sockets often determine the minimum thickness of the lid.

## keyboard | How do you choose a cyberdeck keyboard?

A thumb keyboard works when both hands support the deck. An ortholinear keyboard arranges the keys in a straight grid and can make good use of a rectangular panel. Either layout can hide punctuation behind a function key. Try the following harmless sample as plain text in an editor. It exercises the characters that small keyboards frequently move onto a second layer.

~~~
cd ~/field-notes
grep "port_2" logs/day-01.txt | tail -n 5
~~~

Now select the previous line, insert a missing character and cancel an action. Check whether Control and Escape are accessible while you hold the device. If one hand must hold a probe, a dedicated button that freezes scrolling can be more useful than a second row of symbols. Give the pause indicator a permanent place on screen so a frozen display cannot be mistaken for a silent sensor.

For a first Linux build, a USB keyboard keeps input available during setup and recovery. A wireless keyboard saves a cable, but you should confirm it reconnects after a cold boot without requiring a mouse. For a custom key matrix, where firmware scans rows and columns to identify a press, test simultaneous key combinations before committing to a front panel.

## power | How long will the battery last?

Measure watts at the USB input with the backlight set for outdoor use. Record idle, active transfer and startup separately. For a bank labeled 20 Wh, an assumed 85% usable conversion efficiency gives 17 Wh. At a measured average of 5 W that would mean about 3.4 hours. Replace the assumption with a timed discharge under your workload.

Use an intact protected pack and a matched charger. A battery management system can protect cells within its specified limits. Charging, power-path switching and regulated output each need their own documented support. Test whether a bank shuts down at low current and whether unplugging its charger resets the computer. Shut Linux down before interrupting power.

## supply | What do a UPS and battery management system actually do?

Start on the bench with the supply specified for your computer. [Raspberry Pi’s power requirements](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#power-supply) distinguish the Pi 4’s recommended 5 V at 3 A from the Pi 5’s 5 V at 5 A recommendation. A bank advertising 30 W might deliver that figure only at a higher voltage. Read the supported output combinations for the individual port, then check what changes when a second device is plugged in.

A battery management system, or BMS, may disconnect a pack when voltage or current crosses a limit. An uninterruptible power supply, or UPS, is intended to keep the load running when its input disappears. For a Linux deck, look for a documented low-battery signal and software that initiates shutdown while there is still energy to finish writing files. Check how the unit starts again after power returns.

Use a complete battery assembly with documented output limits. Keep it clear of heatsinks, sharp edges and hinge hardware. Do not compress a pouch cell to close a lid or connect two power outputs together to get more current. If a pack swells, becomes unusually hot or shows physical damage, stop using it and follow the manufacturer’s safety guidance.

A useful bench check is to start with the computer alone, then attach the screen, storage and radio one at a time with power off between changes. Repeat startup after each addition. If the machine resets when the backlight comes on, try the specified wall supply and a short, rated cable before reinstalling the operating system.

## radio | Which wireless and radio options belong in a field deck?

Wi-Fi is convenient for copying a large log to a laptop. Bluetooth can free up a USB socket for an instrument. For either connection, repeat the transfer with the lid closed and the deck held as it will be used. Your hand, a metal faceplate or a battery placed over a board antenna can change a link that worked across the bench.

LoRa is useful for small, occasional messages between compatible radios. Check whether your particular T-Deck includes a radio, which frequency band it supports and which antenna the manufacturer specifies. Both ends need compatible settings and a common message format. A LoRa radio alone does not provide access to a LoRaWAN network. Check local transmission rules and attach the proper antenna before transmitting.

A receive-only software-defined radio, often called an SDR, lets software select and process signals from a radio receiver. For a first project, try a local public broadcast where permitted. Include the receiver’s USB current, antenna connector and storage needs in your plan. Compare reception on battery power and on the bench supply. If interference changes with display brightness, move the receiver away from the screen electronics and repeat the comparison.

## enclosure | Print a slice before the shell

Tape the screen and keyboard to cardboard. Type a slash, pipe, escape and control sequence while wearing the gloves you use outside. Mark where your palm hides the bottom row. Move the display before setting the hinge axis.

Model the board, mounting holes and connector envelopes in [build123d](/guides/build123d). Print just the port wall and one corner. Seat the connector fully and flex the cable through its normal range. Add strain relief to the case, leave the antenna clearance specified by the board maker and keep screws away from the battery. Use the [tolerance chart](/charts/3d-print-tolerance-chart) to plan the next coupon.

## materials | When should you print a case or machine a panel?

A [3D-printed enclosure](/blog/3d-printed-enclosure) makes it easy to include cable guides, mounting posts and recesses for individual keys. If this is your first print, follow the [beginner printing walkthrough](/blog/3d-printing-for-beginners) for first-layer checks and the [Raspberry Pi case guide](/blog/3d-printed-raspberry-pi-case) for port alignment. With [text-to-CAD tools](/blog/text-to-cad), specify the hole centers and plug dimensions explicitly, then measure them in the exported model.

A CNC mill cuts material away with a rotating tool. A flat machined front panel can span a large equipment case while printed brackets underneath hold the boards. Ask the machinist for the smallest practical inside corner radius. A rectangular switch with sharp corners may need extra relief at the corners of its opening. Deburr cable passages and insulate exposed circuitry from conductive panels.

With a hinged lid, leave a gentle loop of flexible cable and secure it on both sides of the moving section. Open and close the unpowered case slowly while watching the loop. Check that the latch cannot catch it and the hinge never pulls on the socket. Cutting holes in a sealed case can compromise its original water resistance. Keep the finished deck dry unless the assembly has been appropriately tested.

## build | How to build a Raspberry Pi cyberdeck step by step

This example uses a Linux board, an HDMI display, a USB keyboard and a USB serial adapter to save messages from a low-voltage development board. Keep the first session indoors with both boards accessible. You should be able to unplug the instrument and still use the deck to read yesterday’s files.

1. Draw the layout at full size. Put the display above the keyboard, place the battery low in the base and trace every plug with its cable attached. Tape weights similar to the planned components inside the mockup. Check whether pressing the top row tips the open case backward.

2. Prepare the boot card. Use [Raspberry Pi Imager](https://www.raspberrypi.com/software/) to write a compatible Raspberry Pi OS image to the intended card. Double-check the destination because writing erases it. Set up a local account, boot on the bench and confirm the keyboard layout by typing punctuation. Save a copy of the instrument manual locally.

3. Connect the display with power off. Start at its supported resolution and enlarge the terminal font until you can read it at arm’s length. Install a serial terminal program with file logging, such as minicom, while you have network access. Restart with networking disabled and confirm you can open the program and manual.

4. Identify the adapter. Plug the USB end into the Pi with the instrument side disconnected. Compare the available serial devices before and after insertion. On Linux, the following directory often contains a stable name based on the adapter identity. Some adapters do not supply one.

~~~
ls -l /dev/serial/by-id/
~~~

5. Check the instrument manual for electrical levels and serial settings. For an initial receive-only connection between compatible, common-ground logic devices, power down and connect the instrument’s transmit pin to the adapter’s receive pin and their grounds together. Leave the adapter’s power pin disconnected when the instrument has its own supply. Use an appropriate isolated interface if the equipment cannot safely share a ground.

6. Set the terminal to the documented speed, data bits, parity and stop bits. For example, 115200 8N1 means 115200 baud, eight data bits, no parity and one stop bit. Start logging to a new file, then restart the instrument to capture its opening message. Stop logging and open the saved file in a separate editor. Check the beginning and the end.

7. Mount the boards on standoffs with the power disconnected. Route the cables, secure the connectors against accidental pulls and check screw lengths from inside. Leave the case open for the first powered run. Shut down, close the case and repeat the same workload while watching temperature and any low-voltage warnings.

8. Run a complete session on battery. Capture a second file, shut down cleanly and boot again without Wi-Fi. Verify that the files have distinct names and sensible timestamps. If the clock resets offline, include a session number in each filename and consider a supported battery-backed clock.

> Put a short copy of the recovery instructions inside the lid. Include the adapter name, serial settings, log folder and shutdown procedure. Those details are hardest to look up when the deck itself is the only computer available.

## faults | Why does a cyberdeck work on the bench but fail in its case?

| Symptom | First useful comparison |
| The console shows scrambled text. | Check baud rate and framing against the manual, then verify the electrical interface. |
| The screen goes black as the hinge moves. | Power down and inspect the cable loop and connector seating at both ends. |
| The computer slows down after several minutes. | Repeat the same job with the lid open and compare temperatures and throttling indicators. |
| The pocket deck turns off while idle. | Check the bank’s minimum load and whether it supports a documented low-current mode. |
| The keyboard misses presses during a screen redraw. | Try updating fewer rows and check how often the firmware scans for input. |

## glossary | What do common cyberdeck terms mean?

A single-board computer, or SBC, puts the main parts of a computer on one board. A microcontroller usually runs a dedicated program stored on the device. Firmware is that device-level software. Flashing means writing a new image into its storage.

UART is the hardware that sends and receives a stream of serial characters. SPI is a clocked connection often used between a processor and nearby parts such as displays. A pinout is a map of the connector pins. A schematic shows how those pins connect to other parts of the circuit.

Watts describe how quickly a device uses energy. Watt-hours describe a quantity of energy. A battery’s milliamp-hour figure only becomes useful for comparing packs when you also know the voltage at which it was specified.

## faq | Frequently asked questions

? Can I build a cyberdeck without Linux? | Yes. A microcontroller can run a dedicated terminal, logger or keyboard-driven instrument. Check that the firmware supports your exact peripheral.
? What should I test before printing the lid? | Cold boot, keyboard shortcuts, readable text, cable clearance, sustained temperatures and a clean shutdown on battery power.
? Can I connect a serial cable directly? | Check both ends for voltage and signaling. RS-232 and low-voltage UART pins need an appropriate transceiver between them. Match logic levels and check the ground arrangement first.
? How much does a cyberdeck cost to build? | Allow about $60 for an integrated pocket device or $180 to $350 for a custom Linux terminal. Check whether your budget includes a portable power source, storage and the actual instrument cable.
? Can I use a cyberdeck offline? | Yes. Store manuals and programs locally, then practice opening a saved file after a restart with wireless connections disabled.
? Is e-ink good for a terminal? | It works well for a page of relatively static text. If you need to follow fast output, try an IPS display and a shortcut to pause scrolling.
? Do I need a 3D printer to build a cyberdeck? | No. Mount the components on a removable panel inside an existing case. A cardboard pattern helps you locate the cutouts before ordering or cutting the panel.`
