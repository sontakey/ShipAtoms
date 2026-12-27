export default `The most useful ESP32 Home Assistant projects solve a specific gap in a room. Put an ESPHome Bluetooth proxy near a sensor the controller cannot hear, add a contact input where you need a physical signal, or build a display that makes an unavailable reading obvious.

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

## connect | How do I connect an ESP32 to Home Assistant?

Start with the [ESPHome integration instructions](@ha). Once the node is on your network, look for it under Devices & services. If discovery fails, add the ESPHome integration and supply the node’s host name or address. Use the encryption key from that device’s configuration if asked. Keep it separate from the Wi-Fi password.

Check one entity with a known change. If the device appears but its reading never moves, watch the local log while you operate the input. A change in the log and no change in Home Assistant narrows the search to the API connection or entity selection. If neither changes, return to the device. Save the display for later. The [display and smart home collection](/esp32-projects/eink-displays-smarthome) is easier to search once you know what signal you want to show.

## placement | Where should I put the proxy?

Find a spot with reliable network access and a short radio path to the device. A shelf outside a metal cabinet is a sensible first trial. Keep the proxy on a temporary power lead while you compare locations. Making a polished case before this test creates an incentive to leave it in the wrong place.

Record the sensor model, room, location of the proxy and a time window long enough to include several expected reports. Change the sensor’s input in a harmless way if its manual allows it. Observe the controller rather than just watching the proxy’s status light. A steady reading can be a perfectly good measurement, so a lack of numerical change alone proves little.

Repeat from a second location with the same device. Leave the controller and the source where they were. If you also changed the scanner settings, return to the original settings before interpreting the result. A useful log identifies what changed between trials.

If the proxy appears in Home Assistant but no device appears, check the target’s integration documentation. If the proxy itself disappears, inspect its network connection and [logs](@logger) first. A persistent failure to join the network belongs to a different investigation from a Bluetooth decoding problem.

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

## outage | What should happen when Wi-Fi fails?

Write an outage test while the setup is still on the bench. Interrupt only the test node’s connection. Observe what the dashboard shows and what somebody looking at the physical device would conclude. Restore the connection and verify the next observation, including a change made during the outage.

Check both [Wi-Fi recovery settings](@ewifi) and [native API timeout behavior](@api). A device can remain connected to the access point while the controller is down. Record the reset reason and uptime before diagnosing an unexplained reboot as a power problem.

If you later give an assistant access, expose what can be read and when it was measured. Keep physical control available without the network. Decide on a safe local default for each output and test restart behavior independently. Use a harmless indicator for experiments. Try the [lost reply test](/blog/agent-native-hardware#outage) to see whether a retry lights it a second time. A garage lock or heater deserves an entirely separate safety review.

## faq | Frequently asked questions

? Does every Bluetooth sensor need a dedicated ESP32? | No. Broadcast devices can share reception. Simultaneous active connections use limited slots, and the device still needs support in Home Assistant.
? Do I need MQTT to use ESPHome with Home Assistant? | No. Home Assistant can connect through the ESPHome native API. Configure that connection before adding a separate message broker.
? Can a Bluetooth proxy also run a display? | Check the memory and radio requirements of your exact configuration. Start with a dedicated proxy so you can isolate reception problems, then retest after adding the display.
? Where can I find examples of e-paper dashboards? | Browse the ShipAtoms display collection for layouts. Check the controller model and firmware requirements in each repository before copying a wiring diagram.`

