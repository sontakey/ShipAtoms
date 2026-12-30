export default `Good ESP32 projects for beginners give you a result you can see without guessing what the board is doing. Start with a serial greeting, read a pushbutton and turn that input into a desk status indicator. Keep the same board throughout so each new failure has a short list of causes.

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

## status | How can I turn the button into a useful desk project?

Give it a modest job. A switch under a removable tray can tell you when the tray is seated. Start by pressing it manually. Then put a piece of card where the tray would contact the switch and test that the motion actually closes it. If the log is correct but the tray never presses far enough, you have a mechanical problem.

Use [Home Assistant’s ESPHome integration](@ha) to expose the named input. Verify that the entity follows the log while you operate the switch. Name the entity after what it measures, such as “tray contact.” Calling it “tools returned” would suggest the switch can see what is inside the tray.

Disconnect the node, watch the entity become unavailable and press the switch while the node is offline. Bring the board back and compare the reported state with reality. A sensor can tell you the current position without recording the history of every movement during an outage. Decide whether that distinction matters before you use the data.

Keep this first project informational. Switching a lamp wired to mains or moving a door changes the consequences of an unexpected reset. You can practice the same logic with a dashboard indication and a manually operated switch.

## next | Which ESP32 project ideas use the same button circuit?

Try displaying a single word in another room. Look at the [Cheap Yellow Display project](/projects/witnessmenow--esp32-cheap-yellow-display) and its [community documentation](@screen) before choosing a board. The display, touch controller and backlight introduce separate checks. Draw a fixed label first. Only connect it to live data after the label is readable. If an assistant will read the button, decide [how it should report a stale observation](/blog/agent-native-hardware#time) before connecting it.

For a different route, try an [ESPHome Bluetooth proxy](/blog/esp32-home-assistant-projects). It changes the radio path without requiring a new display. Keep the original desk node intact while testing the proxy if you need it as a control.

When you browse the [ESP32 project library](/esp32-projects), choose a repository with an identifiable board and a way to reproduce one visible result. Read the setup instructions before the parts list. A smaller project with a clear test will usually teach you more on the first evening than a feature-rich build whose exact hardware you cannot identify.

## faq | Frequently asked questions

? What are some basic projects I can do with ESP32? | Start with a custom serial greeting. Read a pushbutton next, then expose its state in Home Assistant. Each step adds a single new place to look when something fails.
? What cool things can I do with an ESP32? | Make a desk indicator that shows whether a tool tray is seated. Put the display in another room and see whether it handles a disconnected sensor honestly.
? Can I use an ESP32 without Wi-Fi? | Yes. The serial greeting and the physical button readout can be checked locally. The Home Assistant exercise needs a working connection to the controller.
? Why does my ESP32 light up but never appear as a port? | Check the USB cable for data support, then identify the USB interface on your board and follow its driver instructions. A power light only confirms that the indicator receives power.
? Is GPIO27 the same as pin 27? | GPIO27 is a signal name. On the specified DevKitC V4 it appears at J2 position 11. Always use the header drawing for your board.
? Do I need to learn C before using ESPHome? | The button example uses YAML configuration. Reading logs and understanding the electrical states matter more for this exercise than writing a custom C component.`

