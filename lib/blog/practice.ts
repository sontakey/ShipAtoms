export default `The best 3D printing projects for beginners solve a small problem you can measure. Print a cable comb that releases a lead without pulling its neighbor loose. Then make a bin that sits flat, a bracket that survives tightening and a case you can reopen without damaging the board.

! Start with a 0.4 mm nozzle and the filament maker’s profile. Change one setting per sample.
! Use [Gridfinity Rebuilt](@grid) to generate a single test bin before filling a drawer.
! Keep a [clearance coupon](/charts/3d-print-tolerance-chart) beside the printer. Mark the material and orientation on it.

## settings | Six useful prints in increasing order of difficulty

These starting points assume a tuned filament printer. Clearance is the gap on each side between rigid surfaces. Flexible clips and insert bores need separate tests. Check wall paths in the slicer before comparing infill percentages.

| Project | Filament | Layer | Wall loops | Infill | First test |
| Cable comb | PLA | 0.20 mm | 3 | 15% | One slot |
| Gridfinity bin | PLA | 0.24 mm | 3 | 12% | One base |
| Sensor mount | PETG | 0.20 mm | 4 | 25% | Angle and cable exit |
| Insert bracket | PETG | 0.20 mm | 5 | 30% | One boss |
| Raspberry Pi case | PLA for fit trial | 0.20 mm | 3 | 20% | Port wall |
| Electronics enclosure | PETG | 0.16 mm | 4 | 20% | Lid corner |

## comb | Start with three cable slots

Measure the jacket at several points without squeezing it. For a 4 mm cable, try open U-shaped slots 4.3, 4.5 and 4.7 mm wide. These give nominal gaps of 0.15, 0.25 and 0.35 mm per side. Round the entry and leave room for a finger between plugs.

Print the comb flat with the U shapes visible from above. Slide the cable in and out ten times. Look for marks on the insulation. If only the bottom edge binds, measure the first layer against the top. Correct a flared first layer or add a small bottom chamfer before widening the entire channel.

## bins | Make a drawer close over a full bin

The common Gridfinity pitch is 42 mm. A drawer 260 mm wide can fit six pitches across with 8 mm left in total before allowing for the frame. Measure again at the narrowest point near the slides. Compare [generator options](/projects/kennetek--gridfinity-rebuilt-openscad) with the [layout tool](/projects/andymai--gridfinity-layout-tool).

Print a single base and a shallow bin. Set them at each corner of the drawer. Load the tallest screwdriver bit and slide the drawer closed slowly. A stackable rim, a label tab or a tilted tool can consume the last few millimeters. A uniform gap under one corner of every bin suggests a base problem. A corner that lifts only after cooling suggests warping.

## mount | Keep a sensor pointed in the right direction

For a desk sensor, start with a wide foot and two triangular ribs. Mark the sensing axis on the model. Route the lead toward the foot so a gentle pull does not rotate the sensor. Check the field of view with the cover installed. A temperature sensor tucked against a regulator may faithfully measure the heat of the regulator.

PLA is stiff and usually easy to print for indoor fit trials. PETG can tolerate more flex and often handles warmer conditions better. Check the actual filament data sheet before leaving either in a hot car. For a cantilever, use the [snap-fit guide](/guides/snap-fit-3d-printing) to orient the beam and test its return.

## insert | Tighten a screw without splitting the boss

Choose the exact insert first. Two M3 inserts can have different outside diameters and lengths. Start with the maker’s bore drawing and the [heat-set insert dimensions](/charts/heat-set-insert-dimensions). Print three bosses with the recommended bore and variations of 0.1 mm in each direction.

Use a temperature-controlled tip and hold the coupon in a fixture. Press straight, leave space below the insert for displaced plastic and let the joint cool before threading. Cut a sacrificial coupon through the center. Look for plastic around the knurl and an intact wall. If the screw bottoms out before the bracket clamps, shorten the screw or deepen the pocket.

## case | Fit a Raspberry Pi without printing the entire box

Pick the exact board revision. Compare the [Pi Zero 2 W](/products/raspberry-pi-zero-2-w) with the [Pi 4](/products/raspberry-pi-pi-4-model-b) to see why a generic port pattern fails. Set the origin at one mounting hole and measure the others from that same point. Include the metal connector shell, cable overmold and the space a plug needs on its way in.

Print a 5 mm tall band through the ports. Install every cable at once and test memory card access. Then add the lid, run a representative workload and compare temperatures with the open board. Keep vents clear of the desk and route loose wires away from fans.

Adapt the [CadQuery enclosure project](/projects/szymswiat--cq-enclosure) or try the [Python box and lid example](/guides/build123d). Save a drawing with the measured dimensions beside the model. Browse [additive manufacturing projects](/additive-manufacturing) when the next job needs a different fixture.

## faq | Frequently asked questions

? Should I increase infill when a bracket cracks? | Inspect the fracture first. If it follows layer lines, rotate the part. If it starts at a sharp corner, add a radius and continuous walls around the joint.
? How much wider should a sliding lid be? | For a lid sliding inside a channel, start with the channel 0.5 mm wider in total for 0.25 mm clearance per side. Test a short length first.
? Which print should I repeat in PETG? | Repeat the smallest part that flexes during use. Compare insertion force, permanent bend and dimensions after cooling with your PLA sample.`
