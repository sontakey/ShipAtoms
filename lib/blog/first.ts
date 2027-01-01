export default `The best ESP32 projects for beginners start with a board, a USB cable and something you want to know. Is the parts tray back on the shelf? An ESP32 is a microcontroller, a small computer that runs your program and reads electrical signals directly. Popular models include Wi-Fi and Bluetooth Low Energy (BLE), so the same inexpensive board can read a switch and report its position across the house. Start with a serial greeting, add the switch and finish with a desk status indicator. Keep the same board throughout so each new failure has a short list of causes.

! On the [ESP32-DevKitC V4 with WROOM-32E](@esp), J2 position 11 is IO27. Header position 11 and GPIO11 are different things.
! Espressif lists [GPIO34 through GPIO39](@gpio) on the original ESP32 as input-only, without software pull-ups or pull-downs. Avoid them for the internal pull-up exercise.

## choose | Which ESP32 should I buy for a first project?

If you already have a board, turn it over before you buy anything. Write down the name on the metal radio module and the name printed on the carrier board. A listing that just says ESP32 leaves out the information you need to find the USB port, reset button and pin labels. Photograph both faces while the labels are visible.

The examples below assume an Espressif ESP32-DevKitC V4 fitted with ESP32-WROOM-32E. Open the [manufacturer drawing](@esp) and orient the USB connector the same way. If the headers disagree, stop there. Find the drawing for your board rather than interpreting the difference as a minor revision.

A useful counterexample is an onboard LED. The V4 guide describes a power indicator. The [ESP32-C3-DevKitM-1 guide](@c3) documents an addressable RGB LED on GPIO8. The [S3 DevKitC-1 v1.1 guide](@s3) puts its RGB LED on GPIO38. A copied blink example might be exercising something quite different from the light you are watching.

Use the [interactive header map](/tools/esp32-pinout) to match a label to a function. For two other popular kits, the [S3 and C3 comparison](/compare/esp32-s3-vs-esp32-c3) explains which revision the table covers. If a tutorial gives only a pin number, check the [board pinouts and wiring examples](/pinouts) for your board before connecting the switch.

| Project | Extra hardware | Evidence that it worked |
| Serial greeting | Data-capable USB cable | A message you edited appears after reset |
| Button monitor | Normally open switch and jumpers | A press and release produce opposite states |
| Desk status | Same switch, plus Home Assistant | The correct entity follows the physical switch after reconnecting |

## family | How do the original ESP32, S3, C3 and C6 compare?

Imagine building two versions of that tray monitor. One sends a single yes or no answer whenever the tray moves. The other draws a floor plan with a colored rectangle for every shelf. Both can use the same switch. The second design has to keep enough picture data in memory and move it to the screen quickly enough to feel responsive. That difference is worth more attention than the processor speed on a product listing.

| Chip | What the silicon offers | When it makes sense |
| Original ESP32 | Xtensa LX6 processor, 2.4 GHz Wi-Fi, Bluetooth Classic and BLE | Choose it for the WROOM example here or a project that requires Bluetooth Classic. |
| ESP32-S3 | Two Xtensa LX7 cores, USB OTG, vector instructions for signal processing and AI, Wi-Fi and BLE | Choose a module with extra PSRAM for a larger display or camera buffer. |
| ESP32-C3 | Single RISC-V core, 2.4 GHz Wi-Fi and BLE | A low-cost choice for a small sensor with a few inputs. |
| ESP32-C6 | RISC-V processor, 2.4 GHz Wi-Fi 6, BLE and an IEEE 802.15.4 radio for Thread or Zigbee | Choose it to experiment with a supported Thread or Zigbee firmware stack. |

Use the [ESP32 family comparison chart](/charts/esp32-family-comparison-chart) to narrow the list, then check the module suffix against the board guide. Espressif’s [S3 ordering table](@s3) shows how memory varies within a single board family. PSRAM is additional working memory. A board advertised with generous flash storage for programs can still run out of working memory while drawing a picture. USB OTG lets suitable firmware act as a USB host or device, provided the board routes the required signals to a usable connector.

## alternatives | Arduino vs ESP32 vs Raspberry Pi Pico for a first build

Arduino can mean a physical board, a programming environment or the software libraries behind a sketch. You can write Arduino sketches for an ESP32. If your class uses an Arduino Uno R3 and a shield that plugs straight into its headers, matching the class hardware saves you from translating the wiring and checking every voltage. The [Arduino vs ESP32 comparison](/compare/arduino-vs-esp32) helps separate those hardware choices from the editor you prefer.

An original Raspberry Pi Pico is a good fit for a wired USB keypad or a MicroPython lesson that already supplies Pico wiring diagrams. The Pico W adds wireless connectivity. If the project you want to follow supplies a working ESPHome configuration for a specific ESP32, use that board for the first pass. Porting somebody else’s example is much easier once you know how the finished device should behave.

## boards | Which development board will fit the finished project?

For a breadboard exercise, look at a photo from directly above. Count the empty rows you will have beside each header. Some wide boards leave very little space for jumper wires. Two small breadboards placed side by side can rescue a layout that looked fine on paper.

| Board family | Good first use | Check before committing to a case |
| Espressif DevKits | Learn wiring with labeled headers and published drawings | Measure the header spacing and leave access to EN and BOOT. |
| Seeed Studio XIAO | Fit a sensor into a narrow bracket | Check the exact XIAO variant, antenna arrangement and whether headers need soldering. |
| M5Stack Atom, CoreS3 and Cardputer | Try a compact indicator, a touchscreen or a pocket keyboard respectively | Identify which pins the built-in hardware already occupies and which connectors remain free. |
| LilyGO T-Display and T-Deck | Put text on a small screen or build a keyboard terminal | Match the display driver and backlight controls to the board revision. |
| Waveshare display boards | Start a wall panel with the screen already attached | Match the vendor example to the panel size, touch controller and interface. |

For a handheld project, open the [LilyGO T-Deck examples](@tdeckrepo) alongside the [cyberdeck guide](/blog/cyberdeck). Try typing a line, correcting a mistake and reading the result at arm’s length. Those little tasks tell you whether the keyboard and screen suit your idea before you spend a weekend drawing a shell.

## plan | What does a weekend ESP32 project cost?

Allow roughly $4 to $25 for a basic development board or $10 to $40 for a starter kit with a board, breadboard, switches and jumpers. These are planning estimates in US dollars. Integrated screens, keyboards, shipping and tools can take you well beyond them. Check whether the kit includes a data cable and whether the headers arrive soldered. A bare row of holes makes a poor connection when you simply push a wire through it.

Reserve the first hour on Saturday for identifying the board, getting a port and changing the greeting. Allow another hour or two for the switch and logs. On Sunday, budget a couple of hours for the dashboard, bracket and disconnection test if Home Assistant is already running. Leave a first controller installation for a separate session. The [ESP32 build planner](/esp32-build-planner) can help you list what each stage needs.

If the hardware is still in transit, use the [ESP32 simulator](/tools/esp32-simulator) to rehearse the input logic where supported. Predict the value of an open switch and a grounded switch before you run it. Keep a separate list of questions for the bench, including whether the cable carries data, whether the plug fits the case and whether the board resets when Wi-Fi starts.

## flash | How do I check the ESP32 pinout and flash the board?

First, connect the bare board with a known data cable. If it has two USB sockets, look for the one the board guide assigns to programming. Next, mark ground, power and the planned signal on a copy of the header diagram. Check the [GPIO restrictions](@gpio) for pins used by flash memory and for strapping pins. The chip samples those pins during reset to choose startup settings. A button can work normally all afternoon and prevent startup the next morning if someone holds it down while applying power.

Choose a flashing method based on the file you have. For a ready-made image from a trusted project, check the [browser flashing guide](/flash). ESP Launchpad and tools built with esptool-js can write firmware through a compatible browser’s serial connection. Close other monitors, connect, select the port you just identified and verify the chip family. Use the project’s supplied flash layout. A merged image and a collection of separate bootloader, partition and application files require different instructions. Save any configuration you need before replacing firmware.

For an Arduino sketch, install Espressif’s board support in Arduino IDE, select the matching board and port, and upload the example. For a PlatformIO repository, open the folder containing platformio.ini and check the selected environment against your board before building. For the greeting below, ESP-IDF lets you follow Espressif’s example directly. Pick one route for the first upload so you know which program produced the output.

## hello | How do I tell whether the ESP32 is running my code?

Change the words in a known example. A power LED tells you very little about your firmware. A message you chose, printed again after a deliberate reset, identifies the code actually on the board.

For the V4, use the Micro-USB data connection as the only power source. Espressif describes USB and the two header supply methods as mutually exclusive. Leave other wires off for now. Watch which serial port appears when the board connects and disappears when it disconnects. A spare cable that you know carries data is a useful control if nothing changes.

Follow [Espressif’s setup guide](@start) for your operating system. Copy [hello_world](@hello) into a working directory. The following commands follow the [Linux and macOS walkthrough](@espcli) in a configured ESP-IDF shell. Run them inside the copy. Replace PORT with the actual serial device. Selecting the target resets existing build configuration, so leave unrelated projects alone.

~~~
idf.py set-target esp32
idf.py build
idf.py -p PORT flash monitor
~~~

Look for the greeting and the restart countdown. This particular example restarts on purpose. A beginner seeing those lines repeat could spend a long time trying to repair a perfectly good power supply. Exit the monitor with Ctrl+] and find the greeting in main/hello_world_main.c. Replace it with a distinctive word, save and repeat the flash and monitor step.

Press EN to reset the board. Did your word come back? Save the command, board identity and a short log excerpt in a project note. You have a known starting point to restore if a later experiment leaves you with a silent board.

If the build fails before an upload starts, put the cable down and read the first compiler error. If the build completes but the uploader cannot open the device, close any other serial monitor and check the port again. If flashing succeeds and you still see the old greeting, compare the project directory in the terminal with the file open in your editor.

## switch | How do I wire an ESP32 button without an external resistor?

Use a documented input that supports an internal pull-up. For the specified V4 example, disconnect USB and connect a normally open pushbutton between IO27 and a header marked GND. Check the switch terminals against its drawing. A four-legged tactile switch can have two pins permanently joined. Use a continuity meter on the loose, unpowered switch to find the pair that closes only when pressed.

The internal pull-up biases the open input high. Pressing the switch connects the input to ground and reads low. Invert that electrical reading once so the software word “on” means pressed. Keep supply pins out of this exercise. If you cannot identify ground and IO27 confidently, leave the cable disconnected.

For this and the next project, switch to [ESPHome](/projects/esphome--esphome). That replaces the greeting firmware. Save the greeting project first. Follow the [ESPHome device setup](@esphome) to create a complete configuration for your actual board with logging enabled. Merge this fragment into it, keeping only one binary_sensor section. It follows the [GPIO binary sensor documentation](@button).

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

Validate the configuration before installing. Reconnect power with the button released and open the [device logs](@logger). Write down the state at rest, during a sustained press and after release. The expected sequence is off, on, off. Hold the button through several log messages. You should not see it flipping back and forth while your finger stays still.

The [binary sensor reference](@binary) suggests 20 milliseconds as a starting debounce interval for tactile switches. The delay rejects brief changes. A long delay can hide a real short press. If you see random events with no hand near the board, inspect the wire and pull-up before adjusting timing. A filter is a poor repair for a loose jumper.

## buses | How do I add a sensor or display without losing the button?

Keep the working button connected and draw a little map of every signal already in use. Disconnect power before adding a module. Check both its supply requirement and the voltage on its signal pins. Treat ESP32 inputs as 3.3 V logic. A breakout that accepts 5 V power may still pull its data lines up to 5 V. Check its schematic and use a suitable level converter if needed. The [electronics fundamentals guide](/guides/electronics-fundamentals-and-calculators) explains voltage, resistance and how to use a meter.

| Interface | First wiring check | First useful result |
| I2C | Match SDA for data and SCL for clock, with a shared ground and appropriate pull-ups to 3.3 V | A bus scan finds the address listed for the sensor. |
| SPI | Match clock, data direction and chip select, then check display reset and data/command pins | The screen draws a solid color and a border. |
| UART | Connect the transmitter on one side to the receiver on the other and share ground | A known message arrives at the documented baud rate. |

For a first I2C temperature sensor, choose a breakout with a published example. Assign the two free pins in your configuration, enable scanning and compare the detected address with the address selected by the module’s jumper. If the address appears but the driver reports an error, read the chip marking. Two modules that look identical can contain different sensors. An address tells you something answered, but the driver still has to understand its reply.

For an SPI screen, start with the vendor’s smallest drawing example. If the backlight comes on and the panel stays white, check the controller selection and chip select before changing fonts. Once the border fits, [LVGL](/software/lvgl--lvgl) can help you arrange labels and buttons. For a UART module, keep the programming console free for logs and use another supported serial port. Otherwise your debug messages can end up in the middle of a command to the module.

## status | How can I turn the button into a useful desk project?

Give it a modest job. A switch under a removable tray can tell you when the tray is seated. Start by pressing it manually. Then put a piece of card where the tray would contact the switch and test that the motion actually closes it. If the log is correct but the tray never presses far enough, you have a mechanical problem.

Use [Home Assistant’s ESPHome integration](@ha) to expose the named input. Verify that the entity follows the log while you operate the switch. Name the entity after what it measures, such as “tray contact.” Calling it “tools returned” would suggest the switch can see what is inside the tray.

Disconnect the node, watch the entity become unavailable and press the switch while the node is offline. Bring the board back and compare the reported state with reality. A sensor can tell you the current position without recording the history of every movement during an outage. Decide whether that distinction matters before you use the data.

Keep this first project informational. Switching a lamp wired to mains or moving a door changes the consequences of an unexpected reset. You can practice the same logic with a dashboard indication and a manually operated switch.

## power | Why does the board fail after I put it in a case?

Try the finished wiring on the desk before tightening any screws. If uploading stalls at “Connecting,” remove the peripherals and try again. On the example DevKit, hold BOOT, tap EN and release BOOT once the uploader connects. This puts the chip into its download mode manually. After flashing, release the buttons and tap EN to run the application. If automatic uploads only fail with the switch attached, revisit the strapping pins.

Watch the serial monitor from startup through the first Wi-Fi connection. Radio transmissions can draw short bursts of current. A long thin cable or weak supply can let the voltage sag enough to trigger the brownout detector. If the log reports a brownout, repeat with a short known-good cable and a suitable USB supply, then reconnect accessories one at a time. Leave the detector enabled. It warns you that the chip may be operating outside its reliable supply range.

Finally, close the lid with a little slack in the USB lead. Check that the lid cannot press either button, pinch a jumper or force the connector sideways. Leave the antenna end clear of metal. Start the board with the tray seated and again with it removed. A successful cold start in both positions is a much better reason to mount the bracket than a single good reading while the case was open.

## next | Which ESP32 project ideas use the same button circuit?

Try displaying a single word in another room. Look at the [Cheap Yellow Display project](/projects/witnessmenow--esp32-cheap-yellow-display) and its [community documentation](@screen) before choosing a board. The display, touch controller and backlight introduce separate checks. Draw a fixed label first. Only connect it to live data after the label is readable. If an assistant will read the button, decide [how it should report a stale observation](/blog/agent-native-hardware#time) before connecting it.

For a different route, try an [ESPHome Bluetooth proxy](/blog/esp32-home-assistant-projects). It changes the radio path without requiring a new display. Keep the original desk node intact while testing the proxy if you need it as a control.

When you browse the [ESP32 project library](/esp32-projects), choose a repository with an identifiable board and a way to reproduce one visible result. Read the setup instructions before the parts list. A smaller project with a clear test will usually teach you more on the first evening than a feature-rich build whose exact hardware you cannot identify.

## glossary | What do the labels in an ESP32 tutorial mean?

GPIO means general-purpose input or output. A header is the physical row of pins. A pull-up holds an otherwise unconnected input high. Firmware is the program stored on the board. Flash is the memory that keeps that program when power goes away. A serial monitor displays messages the program sends to your computer. Baud rate is a communication speed setting that must match at both ends of a typical serial link.

Once the basics work, the [ESP32 iPhone Agent guide](/guides/esp32-iphone-agent) shows a different ESP32 job: a XIAO ESP32S3 that mirrors an iPhone screen over AirPlay and acts as a mouse and keyboard so an AI agent can tap through apps.

## faq | Frequently asked questions

? What are some basic projects I can do with ESP32? | Start with a custom serial greeting. Read a pushbutton next, then expose its state in Home Assistant. Each step adds a single new place to look when something fails.
? What cool things can I do with an ESP32? | Make a desk indicator that shows whether a tool tray is seated. Put the display in another room and see whether it handles a disconnected sensor honestly.
? Can I use an ESP32 without Wi-Fi? | Yes. The serial greeting and the physical button readout can be checked locally. The Home Assistant exercise needs a working connection to the controller.
? Why does my ESP32 light up but never appear as a port? | Check the USB cable for data support, then identify the USB interface on your board and follow its driver instructions. A power light only confirms that the indicator receives power.
? Is GPIO27 the same as pin 27? | GPIO27 is a signal name. On the specified DevKitC V4 it appears at J2 position 11. Always use the header drawing for your board.
? Do I need to learn C before using ESPHome? | The button example uses YAML configuration. Reading logs and understanding the electrical states matter more for this exercise than writing a custom C component.`

