export default `A cyberdeck is a portable computer built around one job and the controls that job needs. Start with the command you want to type away from a desk. A trail logger needs a readable display and reliable sleep. A field terminal needs a keyboard, a serial adapter and a way to recover when the network fails.

! Try the [Cardputer demo](/projects/m5stack--m5cardputer-userdemo) before drawing a keyboard cutout.
! Compare the [T-Deck board files](@tdeckrepo) against the revision in your hand.
! A [Raspberry Pi Zero 2 W](/products/raspberry-pi-zero-2-w) can run a Linux shell. Budget room for its cables.

## task | What makes a cyberdeck useful in the field?

Imagine debugging a sensor in a basement with no Wi-Fi. In one hand you need to hold the probe. With the other you must select a baud rate, read a line of output, save it and find it again after a restart. Try those actions on your proposed keyboard. If a common operation requires three keys and both thumbs, change the shortcut now.

An ESP32 cyberdeck can boot straight into a serial console or a menu of firmware tools. Linux earns its extra power draw if the job requires a compiler, local documentation, a terminal multiplexer or a particular USB driver. The [ClockworkPi uConsole](@uconsole) illustrates the modular Linux approach. Use its assembly documents to study how the keyboard, display and compute module come apart for service.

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

## screen | Test the display with a real log

Divide the usable pixel width by your font cell width and round down. A 320 pixel viewport with an 8 pixel cell fits 40 characters before margins. An 80 column diagnostic line wraps once, and a timestamp may occupy half the first line. Try a narrower font and a shortcut to hide timestamps before moving to a bigger display.

On an SPI display, a 320 by 240 frame at 16 bits per pixel holds 153,600 bytes. At a nominal 40 megabits per second, one full transfer alone takes about 31 milliseconds. Updating only the changed text rows leaves more time for keyboard scanning. Confirm the [ESP32 pin assignments](/tools/esp32-pinout) against the board schematic before sharing the bus with storage.

## power | How long will the battery last?

Measure watts at the USB input with the backlight set for outdoor use. Record idle, active transfer and startup separately. For a bank labeled 20 Wh, an assumed 85% usable conversion efficiency gives 17 Wh. At a measured average of 5 W that would mean about 3.4 hours. Replace the assumption with a timed discharge under your workload.

Use an intact protected pack and a matched charger. A battery management system can protect cells within its specified limits. Charging, power-path switching and regulated output each need their own documented support. Test whether a bank shuts down at low current and whether unplugging its charger resets the computer. Shut Linux down before interrupting power.

## enclosure | Print a slice before the shell

Tape the screen and keyboard to cardboard. Type a slash, pipe, escape and control sequence while wearing the gloves you use outside. Mark where your palm hides the bottom row. Move the display before setting the hinge axis.

Model the board, mounting holes and connector envelopes in [build123d](/guides/build123d). Print just the port wall and one corner. Seat the connector fully and flex the cable through its normal range. Add strain relief to the case, leave the antenna clearance specified by the board maker and keep screws away from the battery. Use the [tolerance chart](/charts/3d-print-tolerance-chart) to plan the next coupon.

## faq | Frequently asked questions

? Can I build a cyberdeck without Linux? | Yes. A microcontroller can run a dedicated terminal, logger or keyboard-driven instrument. Check that the firmware supports your exact peripheral.
? What should I test before printing the lid? | Cold boot, keyboard shortcuts, readable text, cable clearance, sustained temperatures and a clean shutdown on battery power.
? Can I connect a serial cable directly? | Check both ends for voltage and signaling. RS-232 and low-voltage UART pins need an appropriate transceiver between them. Match logic levels and check the ground arrangement first.`
