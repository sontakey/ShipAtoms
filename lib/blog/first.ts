export default `Good ESP32 projects for beginners need a board, a USB cable and a question, like "is the parts tray back on the shelf?" An ESP32 is a small computer that runs your program and reads electrical signals. Most models add Wi-Fi and Bluetooth Low Energy (BLE).

Build three steps on one board: a serial greeting, a button, then a desk status light. Each step adds one new thing to check.

! On the [ESP32-DevKitC V4 with WROOM-32E](@esp), J2 position 11 is IO27. Header position 11 and GPIO11 are different things.
! Espressif lists [GPIO34 through GPIO39](@gpio) on the original ESP32 as input-only, without software pull-ups or pull-downs. Avoid them for the internal pull-up exercise.

## choose | Which ESP32 should I buy for a first project?

Photograph both sides of your board and note the names on the radio module and carrier board. "ESP32" alone won't locate the USB port, reset button or pin labels.

This guide uses an Espressif ESP32-DevKitC V4 with ESP32-WROOM-32E. Compare your board with the [manufacturer drawing](@esp). If the headers don't match, find the drawing for your board.

LEDs show why. The V4 has only a power LED. The [ESP32-C3-DevKitM-1](@c3) has an RGB LED on GPIO8, and the [S3 DevKitC-1 v1.1](@s3) has one on GPIO38. A copied blink sketch may drive a pin you aren't watching.

Look up labels in the [interactive header map](/tools/esp32-pinout), the [S3 and C3 comparison](/compare/esp32-s3-vs-esp32-c3) and the [board pinouts and wiring examples](/pinouts).

| Project | Extra hardware | Evidence that it worked |
| Serial greeting | Data-capable USB cable | Your edited message appears after reset |
| Button monitor | Normally open switch and jumpers | Press and release show opposite states |
| Desk status | Same switch, plus Home Assistant | The entity follows the switch after reconnecting |

## family | How do the original ESP32, S3, C3 and C6 compare?

Memory matters more than clock speed. A yes or no fits any chip. A floor plan on a screen needs room for picture data.

| Chip | What the silicon offers | When it makes sense |
| Original ESP32 | Xtensa LX6 processor, 2.4 GHz Wi-Fi, Bluetooth Classic and BLE | The WROOM example here, or a project that needs Bluetooth Classic. |
| ESP32-S3 | Two Xtensa LX7 cores, USB OTG, vector instructions for signal processing and AI, Wi-Fi and BLE | Pick a module with extra PSRAM for a larger display or camera buffer. |
| ESP32-C3 | Single RISC-V core, 2.4 GHz Wi-Fi and BLE | A low-cost small sensor with a few inputs. |
| ESP32-C6 | RISC-V processor, 2.4 GHz Wi-Fi 6, BLE and an IEEE 802.15.4 radio for Thread or Zigbee | Trying a supported Thread or Zigbee firmware stack. |

Narrow the list with the [ESP32 family comparison chart](/charts/esp32-family-comparison-chart), then check the module suffix. Espressif's [S3 ordering table](@s3) shows memory varies within one family.

PSRAM is extra working memory, separate from flash. USB OTG lets firmware act as a USB host or device, if the board wires it to a connector.

## alternatives | Arduino vs ESP32 vs Raspberry Pi Pico for a first build

"Arduino" can mean a board, an editor or a set of libraries, and you can write Arduino sketches for an ESP32. If your class uses an Arduino Uno R3 with a plug-in shield, use that so you don't rework the wiring. See [Arduino vs ESP32](/compare/arduino-vs-esp32).

A Raspberry Pi Pico suits a wired USB keypad or a MicroPython lesson with Pico diagrams. The Pico W adds wireless. If a project ships a working ESPHome config for a specific ESP32, start on that board.

## boards | Which development board will fit the finished project?

Count the free breadboard rows beside each header. Wide boards can leave no room for jumpers. Two small breadboards side by side fix that.

| Board family | Good first use | Check before committing to a case |
| Espressif DevKits | Learn wiring with labeled headers and published drawings | Measure header spacing and keep EN and BOOT reachable. |
| Seeed Studio XIAO | Fit a sensor into a narrow bracket | Check the exact XIAO variant, antenna layout and whether headers need soldering. |
| M5Stack Atom, CoreS3 and Cardputer | A compact indicator, a touchscreen or a pocket keyboard | See which pins the built-in hardware uses and which connectors are free. |
| LilyGO T-Display and T-Deck | Text on a small screen or a keyboard terminal | Match the display driver and backlight controls to the board revision. |
| Waveshare display boards | A wall panel with the screen already attached | Match the vendor example to panel size, touch controller and interface. |

For a handheld, open the [LilyGO T-Deck examples](@tdeckrepo) and the [cyberdeck guide](/blog/cyberdeck). Type a line, fix a typo and read it at arm's length before you design a case.

## plan | What does a weekend ESP32 project cost?

Plan on $4 to $25 for a board, or $10 to $40 for a starter kit with board, breadboard, switches and jumpers (rough US prices). Screens, keyboards, shipping and tools cost extra. Check for a data cable and soldered headers.

Saturday: an hour for the greeting, then an hour or two for the switch. Sunday: a couple of hours for the dashboard, bracket and disconnect test, if Home Assistant already runs. The [ESP32 build planner](/esp32-build-planner) lists each stage.

Parts in the mail? Try the input logic in the [ESP32 simulator](/tools/esp32-simulator) where supported. Predict an open and a grounded switch before you run it.

## flash | How do I check the ESP32 pinout and flash the board?

Use a known data cable. On boards with two USB sockets, use the programming one. Mark ground, power and your signal pin on the header diagram.

Check the [GPIO restrictions](@gpio) for flash and strapping pins. The chip reads strapping pins at reset to pick startup settings, so a button held on one at power-up can block startup.

For a ready-made image from a trusted project, use the [browser flashing guide](/flash). ESP Launchpad and esptool-js tools flash through a compatible browser. Close other serial monitors, pick your port, confirm the chip family and use the project's flash layout. Save any config before you overwrite it.

In Arduino IDE, install Espressif's board support, pick the board and port, and upload. In PlatformIO, open the folder with platformio.ini and check the environment. The greeting below uses ESP-IDF. Use one route so you know which program made the output.

## hello | How do I tell whether the ESP32 is running my code?

A power LED says nothing about your firmware. Your own message, printed again after a reset, does.

Power the V4 from its Micro-USB port only. Espressif says USB and the header supply options are mutually exclusive. Leave other wires off. Note which serial port appears when you plug in. If none does, try a cable you know carries data.

Follow [Espressif's setup guide](@start), copy [hello_world](@hello) into a new folder and run these from the [Linux and macOS walkthrough](@espcli) in an ESP-IDF shell. Replace PORT with your serial device. Setting the target resets the build config.

~~~
idf.py set-target esp32
idf.py build
idf.py -p PORT flash monitor
~~~

You should see the greeting and a restart countdown. The restart is on purpose, not a power fault. Exit with Ctrl+], change the greeting in main/hello_world_main.c, then flash and monitor again.

Press EN to reset. If your word comes back, save the command, board name and a log excerpt. That's your known-good starting point.

If the build fails, read the first compiler error. If upload can't open the port, close other monitors. If the old greeting shows, check you edited the right folder.

## switch | How do I wire an ESP32 button without an external resistor?

Unplug USB. Wire a normally open pushbutton between IO27 and a GND pin on the V4. Four-leg tactile switches have pins joined inside, so use a continuity meter on the loose, unpowered switch to find the pair that closes when pressed.

The internal pull-up holds the input high. Pressing pulls it to ground. Invert it once so "on" means pressed. Keep supply pins out of this, and if you can't find GND and IO27 with confidence, stay unplugged.

Save the greeting project, then switch to [ESPHome](/projects/esphome--esphome). Follow the [ESPHome device setup](@esphome) for your board with logging on, and merge in this fragment from the [GPIO binary sensor docs](@button). Keep one binary_sensor section.

~~~
binary_sensor:
  - platform: gpio
    id: desk_button
    name: "Desk button"
    pin:
      number: GPIO27
      mode:
        input: true
        pullup: true
      inverted: true
    filters:
      - delayed_on_off: 20ms
~~~

Validate, install, then open the [device logs](@logger) with the button released. Hold a press, then let go. You should see off, on, off, with no flicker while you hold.

The [binary sensor reference](@binary) suggests 20 milliseconds as a starting debounce for tactile switches. Longer delays can hide a short press. Random events with no hand nearby mean a bad wire or pull-up, not a timing problem.

## buses | How do I add a sensor or display without losing the button?

Keep the button wired and list every pin in use. Power off before adding a module. ESP32 inputs are 3.3 V logic, and a breakout powered from 5 V may pull its data lines to 5 V. Check its schematic and add a level converter if needed.

New to voltage and meters? Read the [electronics fundamentals guide](/guides/electronics-fundamentals-and-calculators).

| Interface | First wiring check | First useful result |
| I2C | SDA (data) and SCL (clock), shared ground, pull-ups to 3.3 V | A bus scan finds the sensor's listed address. |
| SPI | Clock, data direction and chip select, then display reset and data/command pins | The screen draws a solid color and a border. |
| UART | Transmitter on one side to receiver on the other, shared ground | A known message arrives at the documented baud rate. |

For I2C, pick a sensor breakout with a published example and compare the scanned address with the module's jumper. If the driver still errors, read the chip marking. Look-alike modules can hold different sensors.

For SPI, run the vendor's smallest drawing example. A white panel with the backlight on means checking the controller setting and chip select. Then use [LVGL](/software/lvgl--lvgl) for labels and buttons.

For UART, keep the programming console for logs and use another serial port.

## status | How can I turn the button into a useful desk project?

Put the switch under a removable tray so it tells you when the tray is seated. Test it by hand, then with a card where the tray touches. If the tray doesn't close the switch, fix the mechanics.

Expose it with [Home Assistant's ESPHome integration](@ha) and name the entity for what it measures, like "tray contact", not "tools returned".

Unplug the node. The entity should go unavailable. Press the switch, reconnect and compare. It reports the current position, not what happened during the outage.

Keep it informational. A mains lamp or a door raises the stakes of an unexpected reset, so practice with a dashboard light.

## power | Why does the board fail after I put it in a case?

Test the wiring on the desk first. If upload stalls at "Connecting", unplug the peripherals. On the DevKit, hold BOOT, tap EN and release BOOT once the uploader connects. After flashing, tap EN to run. If uploads fail only with the switch attached, recheck the strapping pins.

Wi-Fi draws bursts of current. A long thin cable or weak supply can trip the brownout detector. Switch to a short known-good cable and a suitable USB supply, then add accessories back one at a time. Leave the detector on.

Leave slack in the USB lead so the lid can't press a button, pinch a jumper or bend the connector. Keep the antenna clear of metal. Cold-start with the tray in and out before you mount it.

## next | Which ESP32 project ideas use the same button circuit?

For cool ESP32 projects on this circuit, show the tray state on a screen in another room. Read the [Cheap Yellow Display project](/projects/witnessmenow--esp32-cheap-yellow-display) and its [community docs](@screen) first. Draw a fixed label before live data.

If an AI assistant will read the button, decide [how it reports a stale reading](/blog/agent-native-hardware#time). Or build an [ESPHome Bluetooth proxy](/blog/esp32-home-assistant-projects) and keep the desk node as a control.

In the [ESP32 project library](/esp32-projects), pick a repository with a named board and one result you can reproduce.

## glossary | What do the labels in an ESP32 tutorial mean?

GPIO is a general-purpose input or output. A header is a row of pins. A pull-up holds an unconnected input high. Firmware is the program, and flash is the memory that keeps it without power.

A serial monitor shows the board's messages on your computer. Baud rate is the serial speed, and both ends must match.

Next, the [ESP32 iPhone Agent guide](/guides/esp32-iphone-agent) uses a XIAO ESP32S3 to mirror an iPhone screen over AirPlay and act as a mouse and keyboard, so an AI agent can tap through apps.

## faq | Frequently asked questions

? What are some basic projects I can do with ESP32? | Start with a custom serial greeting, then read a pushbutton, then show its state in Home Assistant. Each step adds one new thing to check when something fails.
? What cool things can I do with an ESP32? | Build a desk light that shows whether a tool tray is seated. Then put a display in another room and check how it handles a disconnected sensor.
? Can I use an ESP32 without Wi-Fi? | Yes. The serial greeting and button readout work locally, and only the Home Assistant step needs a connection to the controller.
? Why does my ESP32 light up but never appear as a port? | Check the cable carries data, then find your board's USB interface and follow its driver steps. A power light only means the board has power.
? Is GPIO27 the same as pin 27? | No. GPIO27 is a signal name, and on the DevKitC V4 it sits at J2 position 11, so always check your board's header drawing.
? Do I need to learn C before using ESPHome? | No. The button example is YAML, and reading logs and the electrical states matters more here than writing C.`
