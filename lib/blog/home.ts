export default `Most ESP32 Home Assistant projects start with one gap: a sensor that drops out, a switch you want to read or a value you want on a screen. An ESPHome Bluetooth proxy fixes the first. It is an ESP32 that hears nearby Bluetooth Low Energy (BLE) devices and forwards them to Home Assistant over your local network.

ESPHome builds firmware from a text file, and Home Assistant talks to it locally with no cloud account. Some devices still need a vendor service.

! The [ESPHome Bluetooth proxy reference](@ble) lists 3 active connection slots by default on ESP32. Broadcast advertisements do not each consume an active connection.
! The [native API reference](@api) gives a default reboot timeout of 15 minutes without a client connection. Include a longer outage in testing if you keep that setting.

## choose | Which ESP32 Home Assistant project fits my room?

Open the entity in Home Assistant and read its history. Long gaps mean a reception problem, so build a proxy. Steady values mean reception is fine, and a screen or button is the next step.

| Missing behavior | First experiment | Pass condition |
| Reception in another room | Move a Bluetooth proxy near the device | New observations reach the existing integration |
| Physical confirmation | Read a low-voltage contact on the bench | A deliberate press changes the right entity |
| Glanceable status | Show one imported state on a screen | Disconnecting the source makes the uncertainty visible |

Work down the table in order. Keep the source, the controller and the screen separate until you find the last place the data was correct.

## compare | Should I use ESPHome, Tasmota, MQTT or Matter over Thread?

For a Home Assistant ESP32 build, decide where the rules live. A light that must answer a wall button with the router unplugged needs a rule on the device. A dashboard can depend on the controller.

| Option | Configuration | Local operation | Wireless updates | Bluetooth proxy and voice support |
| ESPHome | Write YAML and install the resulting firmware. | Device rules can run offline. The API needs a network path to Home Assistant. | Include the OTA component. | Dedicated components support a BLE proxy or voice satellite on suitable boards. |
| Tasmota | Use the web interface, console and rules. | Local rules run on the board. Home Assistant typically uses MQTT. | Use the firmware upgrade page. | Some builds read BLE sensors. Check specific support before planning a proxy or voice endpoint. |
| MQTT | Set up a broker and clients that exchange messages on named topics. | A local broker can work without internet. Clients depend on that broker for delivery. | Device firmware handles updates. | Messaging alone supplies neither a scanner nor a voice satellite. |
| Matter over Thread | Pair a compatible device with a Matter controller using its setup code. | A border router connects the Thread network to the home network. | Support depends on the device and update provider. | Pairing an accessory does not make it a Bluetooth proxy or voice satellite. |

You can mix these. ESPHome can also speak MQTT, and Matter runs over Wi-Fi and Ethernet as well as Thread. A proxy needs no broker: the [native API](@api) carries its traffic.

## budget | How much does an ESP32 smart home node cost?

Plan on $5 to $35 per room node if you already have a controller and network. A bare proxy board is the low end. A sensor, vented case and mounts push it up. CO2, Ethernet, audio or a large screen can cost more.

Allow an hour to flash and an hour to test placement. A display or voice build takes a weekend. Browse the [smart home collection](/collections/ai-smart-home) with one room in mind.

## proxy | How does an ESPHome Bluetooth proxy work?

A proxy relays Bluetooth traffic from where it sits to Home Assistant. The [Bluetooth integration](@hab) explains how remote adapters extend coverage. Each device still needs an integration that decodes it. Hearing a radio does not create an entity.

Broadcast sensors need no slot. Devices that need an active connection share a few. If some time out, find which ones hold a connection open, and check the [proxy configuration limits](@ble) before raising the allocation.

Pick a supported [ESP32 variant](@estart) with BLE. Get a working device from the [ESPHome setup guide](@esphome) and the [ESPHome integration](@ha) before adding Bluetooth. Never post your encryption key or credentials in a public issue.

For a dedicated ESP32 Bluetooth proxy, add these lines and keep the network and API sections. If a tracker or proxy section already exists, edit it instead.

~~~
esp32_ble_tracker:

bluetooth_proxy:
  active: true
~~~

The active setting lets the proxy connect for supported integrations. Turn it off if you only need advertisements. Keep the default scan settings.

## install | How do I flash an ESPHome Bluetooth proxy from a browser?

Use a bare original ESP32 with a USB port, not an ESP32-S2, which has no Bluetooth. Check the module marking and the [board pinout](/tools/esp32-pinout). No wiring is needed.

Step 1. In ESPHome Device Builder, create a device with a unique name such as garage-proxy. Pick the board, enter 2.4 GHz Wi-Fi details and keep a private backup of the YAML.

Step 2. Paste the proxy lines at the left margin, since YAML groups by indentation. A duplicate key error means a section already exists. Build and choose the first install over USB.

Step 3. Use a USB data cable and desktop Chrome or Edge. If Device Builder runs on another machine, download the factory image and flash it with ESPHome Web. The [flashing guide](/flash) shows how to find the port. Keep power on until writing finishes.

Step 4. Wait for a network address in the log. If it reboots in a loop, save the first lines after reset. Test one wireless update before you mount it.

## connect | How do I connect an ESP32 to Home Assistant?

Follow the [ESPHome integration instructions](@ha). The node should appear under Devices & services. If not, add it by host name or address with its encryption key, not the Wi-Fi password.

Change one input and watch. A change in the local log but not in Home Assistant points to the API or entity setup. No change in either means check the device. Once a signal works, the [display and smart home collection](/esp32-projects/eink-displays-smarthome) has ideas for showing it.

## placement | Where should I put the proxy?

Start with a shelf outside any metal cabinet, with good Wi-Fi and a short path to the device. Use a temporary power lead. A finished case makes it tempting to leave it in the wrong spot.

Watch the controller over several report cycles, not the status light. Then try a second spot, moving only the proxy.

If the proxy appears but the device doesn't, check the device's integration docs. If the proxy drops off, check its network and [logs](@logger). That is a network fault, not a Bluetooth one.

## range | Will a proxy help a Bluetooth lock or a distant sensor?

Look up the exact model and hardware generation. A lock may advertise often but need an authenticated connection to report its state. The proxy can carry that if the integration supports it. It can't supply missing credentials.

Test a read-only status check while someone is home, and keep the normal key working. If the lock is seen but status fails, check active connection support, free slots and authentication.

On a typical ESP32, Wi-Fi and BLE share radio time. A scan window that fills the whole scan interval starves Wi-Fi. If logs cut out after a change, restore the defaults.

## network | When is Ethernet worth running to a room?

Use Wi-Fi where the signal is good. If the best Bluetooth spot is a Wi-Fi dead zone, use a board built for Power over Ethernet (PoE) with a compatible switch or injector. Check ESPHome supports its Ethernet chip before buying.

Never wire the cable's power pairs straight to a development board.

For a new battery door sensor, use Zigbee with a coordinator or Thread with a border router. Neither extends a BLE thermometer's range. For an external antenna, confirm the module uses its connector and follow the maker's steps. Keep the antenna outside metal cabinets and away from power converters.

## presence | How can a room tell that someone is sitting still?

A passive infrared sensor can miss someone reading. A millimeter-wave (mmWave) radar module sees small movements, including ones you'd rather ignore. Pick one with a documented ESPHome driver. Check its supply voltage, serial logic level and baud rate. A 5 V module still needs a compatible signal voltage at the ESP32 pin.

Aim it at the chair from a movable stand. Test someone sitting still, an empty room with a fan on, and a walk down the hallway. If the hallway triggers it, change the angle or range rather than adding delay.

Show it on a dashboard for an evening before it controls lights, and keep a manual override.

## air | Where should a temperature, humidity or CO2 sensor go?

Mount the sensor in room air, away from sun, vents and the ESP32's warm regulator. Start with an I2C breakout and confirm its address in the logs. Compare readings with the lid off and on.

If it reads warm with the lid on, move the sensor out on a short cable and vent it. Heat skews humidity too, and a software offset won't hold.

For CO2, pick a module that measures it directly, not one that estimates it from other gases. Read its warm-up and calibration rules before enabling automatic baseline correction in a room that rarely gets fresh air. An open-window test shows trends, not accuracy.

## contact | Can an ESP32 report a physical switch directly?

Yes. A switch on a supported input becomes an ESPHome binary sensor. The [beginner button project](/blog/esp32-projects-for-beginners) walks through a normally open contact. Test it on the desk first. Never treat terminals on an existing appliance as a safe input for a development board.

Test the mount as well as the switch. If a "bin seated" contact closes while the bin sits crooked, the firmware is right and the bracket is wrong. Name entities for what they measure. A position switch can't tell you "bin full."

## display | How do I display a Home Assistant value on an ESP32?

Start with a test pattern on your exact screen. Find its controller and driver in the [display component guide](@display). Draw a border to reveal clipping and a word near each edge to reveal a flipped mount.

Then import an entity with the [Home Assistant text sensor](@textstate). This assumes a working native API connection. Use a real entity ID from your controller and check the value in the logs before drawing it.

~~~
text_sensor:
  - platform: homeassistant
    id: bin_state
    entity_id: binary_sensor.bin_seated
~~~

Plan what shows before the first value and after contact is lost. Unknown is not negative, so a blank must never read "bin missing." Show when the value was last confirmed.

For e-paper, check the [Waveshare driver's refresh options](@lcd). Partial and full refreshes differ. Print the time on the image so a stale screen warns you itself.

The [ESP32 e-paper weather display](/projects/g6ejd--esp32-e-paper-weather-display) has good layouts, but don't assume its firmware accepts an ESPHome configuration. For mounting, see the [touch display mount](/projects/akuehlewind--esphome-touch-display-mount) and measure your cable before printing.

## voice | What does a local voice satellite need?

A voice satellite is the room's microphone and speaker. Follow the [local voice setup](@localvoice) with a microphone you already have. If "Is the bin seated?" fails as typed text in Assist, fix the entity name or Assist access first.

Wyoming links Home Assistant to local speech services. Xiaozhi projects may use a different server. Before adapting one of the [voice assistant projects](/collections/voice-assistants), find where the recordings go, and test with the internet off.

## lighting | How do I add WLED lighting?

Install WLED on its own controller and add it with the WLED integration. On a short strip, set the LED type and pixel count. Swapped colors mean the wrong color order. No light means the data wire is on the wrong end.

Match the supply voltage to the strip. Size the supply, fuse and wiring for the load from the strip specs, using the [electronics fundamentals guide](/guides/electronics-fundamentals-and-calculators) for current and voltage drop. Use a logic level shifter when required and a common ground. Never power the strip from a GPIO pin or the board's USB connector.

## case | How do I mount a room node safely?

Use a reliable regulated 5 V USB adapter and a short cable. If readings jump when a light turns on, try a known-good supply. Leave mains wiring inside approved equipment.

Print a trial piece around the USB opening with the [3D printing primer](/blog/3d-printing-for-beginners) and [enclosure walkthrough](/blog/3d-printed-enclosure). Check the plug seats and reset is reachable. Rerun the reception and temperature checks with the cover on.

## outage | What should happen when Wi-Fi fails?

Test an outage on the bench. Cut only the test node's network, then reconnect and check that a change made meanwhile comes through.

Check the [Wi-Fi recovery settings](@ewifi) and [native API timeout behavior](@api). A device can stay on Wi-Fi while the controller is down. Note the reset reason and uptime before blaming power for a reboot.

Keep physical controls working offline and give each output a safe default after restart. If an assistant gets access, try the [lost reply test](/blog/agent-native-hardware#outage) on a harmless light first. A garage lock or heater needs its own safety review.

Reserve the node's address in your router's DHCP settings, or pick a static IP outside the automatic range.

## glossary | What do the setup terms mean?

An advertisement is a short Bluetooth broadcast. A slot holds one active connection. An entity is something Home Assistant tracks. OTA means an update over the network.

## faq | Frequently asked questions

? Does every Bluetooth sensor need a dedicated ESP32? | No. Broadcast devices can share one proxy, but active connections use limited slots and each device needs Home Assistant support.
? Do I need MQTT to use ESPHome with Home Assistant? | No. Home Assistant connects through the ESPHome native API. Set that up before adding a broker.
? Can a Bluetooth proxy also run a display? | Check the memory and radio needs of your configuration. Start with a dedicated proxy, then retest after adding the display.
? Where can I find examples of e-paper dashboards? | Browse the ShipAtoms display collection for layouts, and check each repository's controller model and firmware before copying wiring.
? Can a proxy work without internet? | Yes, if the target integration also works locally.
? Does a proxy extend my phone’s Bluetooth range? | No. It forwards traffic to Home Assistant. Direct phone connections still require proximity.
? Can I run a proxy on batteries? | Continuous scanning makes steady USB power preferable to a small battery.`
