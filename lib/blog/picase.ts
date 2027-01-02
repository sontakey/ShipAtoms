export default `Design a 3D printed Raspberry Pi case around the screw centers and the largest cable plug. Print a thin base and one port wall first. Build the lid once the board sits flat and every plug latches.

! Pi 4 Model B and Pi 5 share a mounting pattern but not connector positions.
! The [Zero 2 W](/products/raspberry-pi-zero-2-w) uses a smaller rectangle.
! Leave room to remove the microSD card and the cooler cable.

## datum | Lay out the four mounting centers

Use the [Raspberry Pi mechanical drawings](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#mechanical-drawings) for your revision. Sizes are in millimeters and exclude connector overhang. Put the first hole at the origin, X along the long edge.

|Board|Nominal outline|X spacing|Y spacing|Fastener|
|Pi 4 Model B|85 x 56|58|49|M2.5|
|Pi 5|85 x 56|58|49|M2.5|
|Zero 2 W|65 x 30|58|23|M2.5|

Pi 5 holes sit at (0,0), (58,0), (0,49) and (58,49). Place them from the board edges, not centered on the 85 mm board, or the ports shift. On a test base, check the diagonals and start all four screws before tightening any.

## ports | Make a coupon for the connector wall

Measure the widest plug body and its shoulder-to-tip depth. If the wall stops the shoulder before the tip seats, recess the face or move the board closer.

Print three openings with different side gaps in the final orientation. Keep the smallest that clears without levering the socket. The [unit converter](/tools/mm-to-mil-converter) handles mixed drawings.

|Board|Check together|Common obstruction|
|Pi 4|USB-C and both micro-HDMI plugs|Adjacent plug shoulders and audio jack|
|Pi 5|Ethernet, USB and power button|Reused Pi 4 end wall and blocked button travel|
|Zero 2 W|Mini HDMI and both micro USB plugs|Wide adapters and card removal|

Also check ribbon bends, GPIO header height and the antenna end. For a keyboard and display, plan space with the [cyberdeck guide](/blog/cyberdeck).

## bosses | Keep the board clear of inserts

[cq-enclosure](/projects/szymswiat--cq-enclosure) shows a separate base and cover. Keep lid screws outside the board outline where you can. Size the insert bore from the maker's drawing for that knurl and material, not from the M2.5 screw size.

Boss diameter is the bore plus twice the wall, so a 4 mm bore with 2 mm walls makes an 8 mm boss. Keep it clear of solder joints and parts.

On a test boss, seat the insert squarely with a controlled tip and let it cool before testing torque. Leave depth for displaced plastic so the screw can't bottom out on the PCB.

## cooling | Test the lid under sustained load

Give the fan a clear intake and an exhaust past the heatsink, with ribs and wires out of the blades. A passive case needs low and high openings as installed. Check the cooler drawing with the lid on.

PLA often softens near 55 to 65 C and PETG near 75 to 85 C, their glass transitions. These are not working ratings, and screw preload causes creep sooner. Check the filament's heat deflection data and measure the loaded boss, not the processor.

Run the same sustained load with the lid off and on, at the same room temperature. From a fresh boot, log vcgencmd measure_temp and vcgencmd get_throttled, then compare temperatures, throttle flags and fan noise.

If the closed run throttles, enlarge the exhaust before changing filament. See [Raspberry Pi thermal management](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#frequency-management-and-thermal-control).

## faq | Frequently asked questions

? Can I reuse my Pi 4 case for Pi 5? | Keep the screw sketch, then redraw the port walls, button access and cooling space. Test with the real board.
? How much clearance should I add? | Measure the printed coupon. If a 12 mm CAD opening prints at 11.7 mm, add back the 0.3 mm total undersize, then your free gap on both sides.`;
