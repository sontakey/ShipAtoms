export default `The best 3D printing projects for beginners fix a small problem you can measure: a cable comb that frees one lead at a time, a bin that sits flat, a bracket that survives tightening and a case you can reopen.

! Start with a 0.4 mm nozzle and the filament maker’s profile. Change one setting per sample.
! Use [Gridfinity Rebuilt](@grid) to generate a single test bin before filling a drawer.
! Keep a [clearance coupon](/charts/3d-print-tolerance-chart) beside the printer. Mark the material and orientation on it.

## settings | Six useful 3D prints, easiest first

These settings assume a tuned filament printer. Clearance is the gap per side between rigid surfaces. Test clips and insert bores separately.

| Project | Filament | Layer | Wall loops | Infill | First test |
| Cable comb | PLA | 0.20 mm | 3 | 15% | One slot |
| Gridfinity bin | PLA | 0.24 mm | 3 | 12% | One base |
| Sensor mount | PETG | 0.20 mm | 4 | 25% | Angle and cable exit |
| Insert bracket | PETG | 0.20 mm | 5 | 30% | One boss |
| Raspberry Pi case | PLA for fit trial | 0.20 mm | 3 | 20% | Port wall |
| Electronics enclosure | PETG | 0.16 mm | 4 | 20% | Lid corner |

## comb | Start with three cable slots

For a 4 mm cable, print U-shaped slots 4.3, 4.5 and 4.7 mm wide: 0.15, 0.25 and 0.35 mm per side. Round the entry and leave finger room.

Print it flat, slots up. Slide the cable in and out ten times. If only the bottom edge binds, fix the flared first layer or add a chamfer.

## bins | Make a drawer close over a full bin

Gridfinity uses a 42 mm grid, so a 260 mm drawer fits six across with 8 mm to spare. Measure at the narrowest point near the slides. Compare [generator options](/projects/kennetek--gridfinity-rebuilt-openscad) with the [layout tool](/projects/andymai--gridfinity-layout-tool).

Print one base and a shallow bin. Try them in each corner with your tallest bit loaded and close the drawer slowly. A gap under every bin points to the base. A corner that lifts after cooling is warping.

## mount | Keep a sensor pointed in the right direction

Give a desk sensor a wide foot and two ribs. Mark the sensing axis on the model. Route the lead toward the foot so a tug can't turn it. A sensor next to a regulator measures the regulator.

PLA is stiff and fine for indoor trials. PETG flexes more and often handles heat better, but check the data sheet before leaving either in a hot car. For a cantilever, see the [snap-fit guide](/guides/snap-fit-3d-printing).

## insert | Tighten a screw without splitting the boss

Two M3 inserts can differ in size, so pick yours first. Use the maker’s bore drawing and the [heat-set insert dimensions](/charts/heat-set-insert-dimensions). Print three bosses: the recommended bore and 0.1 mm either way.

Use a temperature-controlled tip and a fixture. Press straight, leave room below for displaced plastic and let it cool. Cut a spare coupon in half to check the knurl is filled and the wall is intact. If the screw bottoms out, shorten it or deepen the pocket.

## case | Fit a Raspberry Pi without printing the entire box

Ports move between boards, as the [Pi Zero 2 W](/products/raspberry-pi-zero-2-w) and [Pi 4](/products/raspberry-pi-pi-4-model-b) show. Measure every hole from one mounting hole, and allow for plug shells and cable overmolds.

Print a 5 mm band through the ports and plug in every cable. Check you can reach the memory card. Then add the lid, run a real workload and compare temperatures with the open board. Keep vents clear and wires away from fans.

Adapt the [CadQuery enclosure project](/projects/szymswiat--cq-enclosure) or the [Python box and lid example](/guides/build123d). For the next fixture, browse [additive manufacturing projects](/additive-manufacturing).

## faq | Frequently asked questions

? Should I increase infill when a bracket cracks? | Look at the break first. If it follows layer lines, rotate the part. If it starts at a sharp corner, add a radius and continuous walls around the joint.
? How much wider should a sliding lid be? | Start with the channel 0.5 mm wider in total, which gives 0.25 mm per side. Test a short length first.
? Which print should I repeat in PETG? | Reprint the smallest part that flexes in use. Compare insertion force, permanent bend and size after cooling with your PLA sample.`
