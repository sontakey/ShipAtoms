export default `Start a 3D printed Raspberry Pi case with the screw centers and the largest cable plug. Print a thin base and one port wall first. If the board seats flat and every plug latches, carry those dimensions into the lid.

! Pi 4 Model B and Pi 5 share a mounting pattern but have different connector positions.
! The [Zero 2 W](/products/raspberry-pi-zero-2-w) uses a smaller rectangle.
! Keep a removable path for the microSD card and the cooler cable.

## datum | Lay out the four mounting centers

Use the [Raspberry Pi mechanical drawings](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#mechanical-drawings) for your exact revision. These dimensions are in millimeters. The outline excludes connector overhang. Set the first hole as the local origin with X along the long edge.

|Board|Nominal outline|X spacing|Y spacing|Fastener|
|Pi 4 Model B|85 x 56|58|49|M2.5|
|Pi 5|85 x 56|58|49|M2.5|
|Zero 2 W|65 x 30|58|23|M2.5|

For Pi 5 the four local points are (0,0), (58,0), (0,49) and (58,49). Register that sketch to the board edges using the drawing. Centering the pattern on an 85 mm board shifts the ports. Measure the diagonals on a test base and try all four screws loosely before tightening any one.

## ports | Make a coupon for the connector wall

Measure the widest molded plug body and the depth from its shoulder to the metal tip. A thick wall can stop the shoulder before the tip seats. Recess the outside face or move the board closer. Print three openings with different side gaps in the final print orientation and record the smallest one that clears without levering the socket. Use the [unit converter](/tools/mm-to-mil-converter) for mixed drawings.

|Board|Check together|Common obstruction|
|Pi 4|USB-C and both micro-HDMI plugs|Adjacent plug shoulders and audio jack|
|Pi 5|Ethernet, USB and power button|Reused Pi 4 end wall and blocked button travel|
|Zero 2 W|Mini HDMI and both micro USB plugs|Wide adapters and card removal|

Check ribbon bend space, GPIO header height and access to the antenna end. Plug in neighboring cables at once. Use the [cyberdeck guide](/blog/cyberdeck) to plan space for the keyboard and display before routing cables.

## bosses | Keep the board clear of inserts

Study the separate base and cover in [cq-enclosure](/projects/szymswiat--cq-enclosure). Put lid fasteners outside the board envelope where possible. Size the insert bore from the insert maker's drawing for that exact knurl and material. The M2.5 thread describes the screw, not the bore.

Boss outside diameter equals bore diameter plus twice the radial wall. For example, a 4 mm test bore with 2 mm of material each side makes an 8 mm boss. Check that radius against solder joints and nearby components. Print a sacrificial boss, seat the insert squarely with a controlled tip and let it cool before testing torque. Leave depth for displaced plastic and check that the screw cannot bottom out against the PCB.

## cooling | Test the lid under sustained load

Leave an unobstructed intake near the fan and a separate exhaust downstream of the heatsink. Keep ribs out of the fan swept volume. For a passive enclosure, provide low and high openings in its installed orientation. Check the cooler drawing with the lid fitted and keep loose wiring away from blades.

PLA often begins to lose stiffness near its glass transition around 55 to 65 C. PETG grades often transition around 75 to 85 C. These ranges are not working-temperature ratings. Screw preload can cause creep sooner. Check the filament's heat deflection data and measure the loaded boss or lid directly. The processor temperature is a different measurement.

Run the same sustained workload with the lid off and on at the same ambient temperature. Log vcgencmd measure_temp and vcgencmd get_throttled from a fresh boot for each trial. Compare stabilized temperatures, throttling flags and fan noise. If the closed run throttles, repeat with a larger exhaust before changing filament. See [Raspberry Pi thermal management](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#frequency-management-and-thermal-control).

## faq | Frequently asked questions

? Can I reuse my Pi 4 case for Pi 5? | Keep the screw sketch, then redraw the port walls, button access and cooling volume. Test with the actual board before fastening it.
? How much clearance should I add? | Measure the printed coupon. If a 12 mm CAD opening prints at 11.7 mm, compensate for 0.3 mm of total undersize before adding the desired free gap on both sides.`;
