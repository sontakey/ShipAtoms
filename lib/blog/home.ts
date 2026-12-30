export default `An ESPHome Bluetooth proxy is an ESP32 board that listens for nearby Bluetooth Low Energy (BLE) devices and forwards their messages to Home Assistant over your local network. If a garage thermometer drops out whenever you close the door, you can move the receiver closer without moving the controller. ESPHome turns a text configuration into firmware, and Home Assistant talks to it directly over Wi-Fi or Ethernet. That connection works without a cloud account. Check the thermometer’s own integration separately, since some devices still require a vendor service.

! The [ESPHome Bluetooth proxy reference](@ble) lists 3 active connection slots by default on ESP32. Broadcast advertisements do not each consume an active connection.
! The [native API reference](@api) gives a default reboot timeout of 15 minutes without a client connection. Include a longer outage in testing if you keep that setting.

## choose | Which ESP32 Home Assistant project fits my room?

Start at the place where you would act on the information. Perhaps you want to know whether the freezer thermometer in the garage still reports. Perhaps the temperature is already in Home Assistant, but you want to see it from the workbench without finding your phone. Those problems may sound similar when you are browsing development boards. They call for different builds.

Open the entity in Home Assistant. Look at the history and the integration that owns it. If the controller consistently receives the value, working on Bluetooth reception is unlikely to improve the screen. If the controller has long gaps, a better display will just present old information more elegantly.

| Missing behavior | First experiment | Pass condition |
| Reception in another room | Move a Bluetooth proxy near the device | New observations reach the existing integration |
| Physical confirmation | Read a low-voltage contact on the bench | A deliberate press changes the right entity |
| Glanceable status | Show one imported state on a screen | Disconnecting the source makes the uncertainty visible |

The table is a troubleshooting order. A contact or Bluetooth device supplies information. The controller interprets it. A screen presents it. Keep the pieces separate until you can point to the last place where the information was correct.

## compare | Should I use ESPHome, Tasmota, MQTT or Matter over Thread?

For a Home Assistant ESP32 build, decide where you want the instructions to live. A light that should respond to a wall button whenever the router is unplugged needs a rule on the device or a physical control path. A dashboard that summarizes several rooms can reasonably depend on the controller. This choice determines what still works when part of the network goes down.

| Option | Configuration | Local operation | Wireless updates | Bluetooth proxy and voice support |
| ESPHome | Write YAML and install the resulting firmware. | Device rules can run offline. The API needs a network path to Home Assistant. | Include the OTA component. | Dedicated components support a BLE proxy or voice satellite on suitable boards. |
| Tasmota | Use the web interface, console and rules. | Local rules run on the board. Home Assistant typically uses MQTT. | Use the firmware upgrade page. | Some builds read BLE sensors. Check specific support before planning a proxy or voice endpoint. |
| MQTT | Set up a broker and clients that exchange messages on named topics. | A local broker can work without internet. Clients depend on that broker for delivery. | Device firmware handles updates. | Messaging alone supplies neither a scanner nor a voice satellite. |
| Matter over Thread | Pair a compatible device with a Matter controller using its setup code. | A border router connects the Thread network to the home network. | Support depends on the device and update provider. | Pairing an accessory does not make it a Bluetooth proxy or voice satellite. |

These options can coexist. MQTT is a way to exchange messages, so an ESPHome device can use it too. Matter describes how devices interact, while Thread provides a low-power mesh network. Matter also works over Wi-Fi or Ethernet. For the garage experiment the [native API](@api) already carries the proxy traffic, so there is no broker to configure.

## budget | How much does an ESP32 smart home node cost?

Budget about $5 to $35 per basic room node if you already have a controller and network. At the low end, reuse a cable and USB adapter for a bare proxy board. A sensor breakout, ventilated case and mounting hardware can take a room monitor toward the upper end. These are planning estimates. A dedicated carbon dioxide sensor, Ethernet hardware, audio components or a large screen can exceed the entire allowance.

Set aside an hour for the first USB installation and another hour to compare two locations. Let a slow-reporting device run overnight before drawing conclusions. Allow a weekend for a wall display or voice build, including a temporary installation where it will actually be used. Browse the [smart home collection](/collections/ai-smart-home) with a room and a specific missing behavior in mind.

## proxy | How does an ESPHome Bluetooth proxy work?

A proxy puts a Bluetooth receiver in a different location and relays supported traffic to Home Assistant over the network. The [Bluetooth integration](@hab) describes how remote adapters extend coverage. The target device still needs a compatible integration that knows what its messages mean. Detecting a radio nearby does not automatically produce a temperature entity.

Distinguish a sensor that broadcasts its measurements from a peripheral that must be contacted to retrieve them. Think of the first as a sign you can read in passing. The second requires a conversation. ESPHome calls the latter an active connection, and a proxy has a limited number of simultaneous connections.

The default ESP32 slot count is therefore a poor way to estimate how many broadcast sensors you can hear. If some active devices connect and others time out, find out which devices keep a connection open and which release it between readings. Check the [proxy configuration limits](@ble) before increasing any allocation.

Choose a supported [ESP32 variant](@estart) with Bluetooth Low Energy. Follow the [ESPHome setup guide](@esphome) to generate a working device configuration. Verify it appears in the controller via the [ESPHome integration](@ha) before adding Bluetooth. Keep the generated encryption key private. Do not put a complete configuration with credentials in a public issue.

For a dedicated ESP32 proxy, these are the additions to review in the generated configuration. Keep the existing network and API sections. If the file already includes a tracker or proxy, edit that section instead of declaring it twice.

~~~
esp32_ble_tracker:

bluetooth_proxy:
  active: true
~~~

Validate and install the configuration using the ESPHome tools. The active setting allows the proxy to connect on behalf of supported integrations. If the task only involves advertisements, consider explicitly disabling active connections. Scan settings and connection permissions are different controls. Begin with the documented scan defaults.

## install | How do I flash an ESPHome Bluetooth proxy from a browser?

Start with a bare board beside your computer. An original ESP32 with a USB programming interface is a straightforward choice. The ESP32-S2 lacks Bluetooth, even though it can join Wi-Fi. Check the module marking and the [board pinout](/tools/esp32-pinout) before connecting anything. A basic proxy needs no external sensor wiring.

Step 1. Open ESPHome Device Builder and create a device with a unique name such as garage-proxy. Select the board that matches the hardware. Enter the credentials for a compatible 2.4 GHz Wi-Fi network. Review the generated YAML for the board, logger, Wi-Fi, encrypted API and over-the-air update settings. Keep a private backup so a computer replacement will not force you to recreate the node.

Step 2. Add the tracker and proxy lines above at the left margin. YAML uses indentation to show which settings belong together. If validation complains about a duplicate key, search the existing file and any included packages before adding more lines. Build the firmware and choose the option for an initial installation on the computer connected to the board.

Step 3. Connect a USB data cable and use a browser with Web Serial support, such as desktop Chrome or Edge. If Device Builder runs on another machine, download the factory image for the first USB install and use ESPHome Web on the computer holding the cable. The [flashing guide](/flash) explains how to identify the port. Close any serial console using it, choose the port and keep power connected until writing finishes.

Step 4. Open the serial logs and wait for a network address. If the board keeps restarting, save the first lines after reset. If it joins successfully, record the address and move on to pairing. Before mounting the proxy, try a small wireless update while you can still reach the USB socket. Changing the friendly name lets you check the whole update process.

## connect | How do I connect an ESP32 to Home Assistant?

Start with the [ESPHome integration instructions](@ha). Once the node is on your network, look for it under Devices & services. If discovery fails, add the ESPHome integration and supply the node’s host name or address. Use the encryption key from that device’s configuration if asked. Keep it separate from the Wi-Fi password.

Check one entity with a known change. If the device appears but its reading never moves, watch the local log while you operate the input. A change in the log and no change in Home Assistant narrows the search to the API connection or entity selection. If neither changes, return to the device. Save the display for later. The [display and smart home collection](/esp32-projects/eink-displays-smarthome) is easier to search once you know what signal you want to show.

## placement | Where should I put the proxy?

Find a spot with reliable network access and a short radio path to the device. A shelf outside a metal cabinet is a sensible first trial. Keep the proxy on a temporary power lead while you compare locations. Making a polished case before this test creates an incentive to leave it in the wrong place.

Record the sensor model, room, location of the proxy and a time window long enough to include several expected reports. Change the sensor’s input in a harmless way if its manual allows it. Observe the controller rather than just watching the proxy’s status light. A steady reading can be a perfectly good measurement, so a lack of numerical change alone proves little.

Repeat from a second location with the same device. Leave the controller and the source where they were. If you also changed the scanner settings, return to the original settings before interpreting the result. A useful log identifies what changed between trials.

If the proxy appears in Home Assistant but no device appears, check the target’s integration documentation. If the proxy itself disappears, inspect its network connection and [logs](@logger) first. A persistent failure to join the network belongs to a different investigation from a Bluetooth decoding problem.

## range | Will a proxy help a Bluetooth lock or a distant sensor?

Look up the exact model and hardware generation first. A lock might advertise its presence regularly but require an authenticated connection to read its state. The proxy can carry that conversation when the integration supports it. It cannot supply missing credentials. Start with a read-only status check while someone is present and keep the normal key or manual entry method available.

Compare the last successful status refresh with the times the lock was merely detected nearby. If detection continues while status requests fail, check active connection support, available slots and the integration’s authentication requirements. For a thermometer that only broadcasts, concentrate instead on the arrival of fresh advertisements over several reporting cycles.

Wi-Fi and BLE share radio time on a typical ESP32. The scan interval determines how often a listening period starts, and the window determines how long it lasts. Stretching the window to fill every interval can leave too little time for a reliable Wi-Fi connection. If you changed those settings and the logs now cut out, restore the defaults before evaluating range.

## network | When is Ethernet worth running to a room?

Use Wi-Fi for a shelf with good signal and a nearby USB outlet. If the best Bluetooth location is also a Wi-Fi dead spot, consider a board specifically designed for Power over Ethernet (PoE) with a compatible switch or injector. One cable carries both network traffic and power. Check Ethernet support in ESPHome before buying, and never connect the cable’s power pairs directly to a development board.

For a new battery door sensor, consider a supported Zigbee device with a coordinator or a Thread device with the appropriate controller and border router. Neither network extends an existing BLE thermometer’s range. For an external antenna, verify that the module actually uses its antenna connector and follow the manufacturer’s selection instructions. Place the antenna outside metal cabinets and away from power converters.

## presence | How can a room tell that someone is sitting still?

A passive infrared motion sensor can miss someone quietly reading. A millimeter-wave (mmWave) radar module can detect small movements, including movements you would prefer to ignore. Choose a model with a documented ESPHome driver. Check its supply voltage, serial logic levels and required baud rate separately. A module powered from 5 V still needs a compatible signal voltage at the ESP32 input.

Start with the module on a movable stand facing the chair. Watch the presence entity while someone enters, sits quietly and leaves. Repeat with the room empty and a fan running, then have someone walk down the adjacent hallway. If the hallway triggers the sensor, change the angle or reduce the monitored distance where supported. A long delay before clearing occupancy will only hide how often the hallway is triggering it.

Use a dashboard indicator for the first evening. Once you can explain the false detections, try a lighting rule with a manual override. Record how long the sensor itself holds the occupied state before adding a second delay in Home Assistant.

## air | Where should a temperature, humidity or CO2 sensor go?

Put the sensing board where room air can reach it, away from direct sun, supply vents and the warm regulator on the ESP32. For a first temperature and humidity build, choose an I2C breakout, confirm its address in the logs and check the units in Home Assistant. Leave the assembly running long enough to warm up. Then fit the lid and repeat in the same spot.

If the indicated temperature climbs every time the lid goes on, try separating the sensor from the processor with a short cable and ventilating the sensor compartment. Warmer air around the sensor can also change the relative humidity reading. A fixed software offset may look convincing until network activity or room airflow changes.

For carbon dioxide, check that the module measures CO2 directly. Some air-quality modules estimate an equivalent value from other gases. Read the manufacturer’s warm-up and calibration requirements before enabling automatic baseline correction, especially in a room that rarely gets fresh outdoor air. Plot a normal occupied period and a period with the windows open. That comparison can reveal useful trends, but it cannot establish instrument accuracy.

## contact | Can an ESP32 report a physical switch directly?

Yes. A switch wired to a supported input can become an ESPHome binary sensor. The [beginner button project](/blog/esp32-projects-for-beginners) walks through a particular board and a normally open contact. Verify it on the desk before fitting a bracket. Never assume the terminals on an existing appliance are a safe input for a development board.

Suppose the contact sits under a removable parts bin. In your dashboard, label the entity “bin seated.” Then deliberately put the bin down at an angle. If the switch closes while a corner is still raised, the firmware may be reporting the input correctly while the mounting arrangement fails the actual test.

You can learn a lot by comparing the raw contact state with the label a household member would read. “Bin full” would be a claim about weight or contents. A position switch supplies neither. Keep the raw observation available even if you later derive a friendlier status.

## display | How do I display a Home Assistant value on an ESP32?

Start with a fixed test pattern on the exact screen you own. Read the [display component guide](@display), identify the controller and find the model-specific driver. Use a border and a word near each edge. The border reveals clipping. Text makes an upside-down or mirrored mounting easy to notice.

Once the screen works, import an existing entity with the [Home Assistant text sensor](@textstate). This fragment assumes an existing native API connection. Replace the example entity ID with a real one from your own controller. Check the imported text in the logs before changing the drawing routine.

~~~
text_sensor:
  - platform: homeassistant
    id: bin_state
    entity_id: binary_sensor.bin_seated
~~~

Decide what the display should show before the first value arrives, after a valid update and when contact is lost. Treat an unknown state separately from a negative one. A blank string should not quietly turn into “bin missing.” Where timing matters, show when the observation was last confirmed and define a maximum age appropriate to the source.

For e-paper, review the [Waveshare driver’s refresh options](@lcd) for your panel model. A partial update and a full redraw behave differently. Include the observation time in the image itself so an old screen carries its own warning even when the controller cannot draw a new one.

Study the [ESP32 e-paper weather display](/projects/g6ejd--esp32-e-paper-weather-display) for layout ideas. Its upstream project has its own data path. Borrow the visual hierarchy without assuming its firmware accepts an ESPHome configuration. For the physical installation, inspect the [touch display mount](/projects/akuehlewind--esphome-touch-display-mount) and measure your cable before printing.

## voice | What does a local voice satellite need?

A voice satellite is the microphone and speaker in the room. Follow the [local voice setup](@localvoice) and try a request from an existing microphone first. If “Is the bin seated?” fails as typed text in Assist, check the entity name and whether Assist can access it before spending time on microphone placement.

Home Assistant Voice hardware provides a dedicated endpoint. Wyoming connects Home Assistant to compatible services such as local speech recognition and speech synthesis. Xiaozhi projects may use a different server and audio protocol. Before adapting one of the [voice assistant projects](/collections/voice-assistants), trace where the recording goes and whether the firmware supports your chosen services. Try push-to-talk with the fan running, then repeat with internet disconnected and the local network up.

## lighting | How do I add WLED lighting?

Install WLED on a separate controller and add it through Home Assistant’s WLED integration. Start with a short addressable strip, set the LED type and pixel count, and test red, green and blue separately. If the colors are swapped consistently, check the color order. If nothing lights, check that the data wire goes to the input end.

Match the supply voltage to the strip and size the supply, fuse and wiring for the intended load using the strip specifications. The [electronics fundamentals guide](/guides/electronics-fundamentals-and-calculators) explains current and voltage drop. Use a logic level shifter when required and a common ground for single-ended data. Power the strip through rated wiring, never through a GPIO pin or the board’s USB connector.

## case | How do I mount a room node safely?

Use a reliable regulated 5 V USB adapter and short cable for a USB board. If readings become erratic when a light turns on, compare with a known-good supply away from the lighting controller. Leave mains wiring inside approved equipment.

Use the [3D printing primer](/blog/3d-printing-for-beginners) and [enclosure walkthrough](/blog/3d-printed-enclosure) to print a trial piece around the USB opening. Check that the plug seats fully and that you can reach reset. Repeat the reception and temperature checks with the cover installed.

## outage | What should happen when Wi-Fi fails?

Write an outage test while the setup is still on the bench. Interrupt only the test node’s connection. Observe what the dashboard shows and what somebody looking at the physical device would conclude. Restore the connection and verify the next observation, including a change made during the outage.

Check both [Wi-Fi recovery settings](@ewifi) and [native API timeout behavior](@api). A device can remain connected to the access point while the controller is down. Record the reset reason and uptime before diagnosing an unexplained reboot as a power problem.

If you later give an assistant access, expose what can be read and when it was measured. Keep physical control available without the network. Decide on a safe local default for each output and test restart behavior independently. Use a harmless indicator for experiments. Try the [lost reply test](/blog/agent-native-hardware#outage) to see whether a retry lights it a second time. A garage lock or heater deserves an entirely separate safety review.

Reserve an address in your router’s DHCP settings for a predictable destination. If using a static IP instead, choose an unused address outside the automatic allocation range. A watchdog reset means monitored software failed to make progress in time. Distinguish that log message from an intentional API timeout before changing recovery settings.

## glossary | What do the setup terms mean?

An advertisement is a short Bluetooth broadcast. A slot accommodates an active connection. An entity represents something Home Assistant tracks. OTA means an update travels over the network.

## faq | Frequently asked questions

? Does every Bluetooth sensor need a dedicated ESP32? | No. Broadcast devices can share reception. Simultaneous active connections use limited slots, and the device still needs support in Home Assistant.
? Do I need MQTT to use ESPHome with Home Assistant? | No. Home Assistant can connect through the ESPHome native API. Configure that connection before adding a separate message broker.
? Can a Bluetooth proxy also run a display? | Check the memory and radio requirements of your exact configuration. Start with a dedicated proxy so you can isolate reception problems, then retest after adding the display.
? Where can I find examples of e-paper dashboards? | Browse the ShipAtoms display collection for layouts. Check the controller model and firmware requirements in each repository before copying a wiring diagram.
? Can a proxy work without internet? | Yes, if the target integration also works locally.
? Does a proxy extend my phone’s Bluetooth range? | No. It forwards traffic to Home Assistant. Direct phone connections still require proximity.
? Can I run a proxy on batteries? | Continuous scanning makes steady USB power preferable to a small battery.`
