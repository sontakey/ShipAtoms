export default `Design a 3D printed electronics enclosure around the board and its largest plug. Print a thin slice through the hardest port first, test it with the real cable, then build the rest of the case. Do the lid last.

! For its M3 × 5.7 insert, [CNC Kitchen’s dimension sheet](@insert) lists a 4.0 mm bore and a minimum wall of 1.6 mm. A different insert needs its own drawing.
! [Prusa’s design guide](@pfit) suggests at least 0.3 mm as a starting clearance for moving parts. Test your print orientation before using that number for a joint.

## measure | Which measurements matter in PCB enclosure design?

Find the connector in [Electronic Parts 3D](/software/electronic-parts-3d). A downloaded case or your own 3D printed PCB enclosure must match your exact board revision.

Push the plug fully in and slide a card along the board edge until it hits the plug’s plastic shoulder. That shoulder, not the metal socket, sets where the case wall can sit.

Measure every hole from the near left corner, port facing you. If the caliper can’t reach a hole center, measure to the rim and add half the diameter.

Measure heights from the board’s underside, including pins below it. A board can clear the lid and still rock on a pin.

On an [ESP32-DevKitC V4](@esp), mark where you reach Boot and EN, and place the service opening now.

## model | What belongs in the CAD model besides the PCB?

Model the board as a slab, add only the parts that touch the case and draw the space each moving object sweeps. Name each volume after its purpose.

| Envelope | How to draw it | What to try on the bench |
| Board support | Pads at permitted contact points | Press each corner and check for rocking |
| Plug travel | Sweep the largest plug straight out of the port | Insert and remove it without tilting the board |
| Button access | Trace the fingertip or tool path | Operate it with the lid seated |
| Driver access | Cylinder along the screw axis | Turn the actual driver past the wall |
| Lid travel | Space occupied as the lid tips or slides free | Open it with the cable still routed |

Subtract the plug travel volume from the wall, then hide the plug. If the slot hits a lid rail, move the parting line or the rail. Widening the whole case rarely fixes it.

For a parametric example, see [cq-enclosure](@mould) and its [ShipAtoms project record](/projects/szymswiat--cq-enclosure). With [AI CAD and prompt to CAD](/blog/text-to-cad), ask for the case and board as separate objects.

## gap | How much clearance should you leave around a board?

In a centered pocket, inside width is board width plus twice the side gap. If the board sits against stops, place the port from that fixed edge.

Subtract the widest board from the smallest likely printed pocket. A positive result means there is room, but a locating post can still push the board too far from the plug.

[Protolabs Network](@fit) and our [3D print tolerance chart](/charts/3d-print-tolerance-chart) give accuracy figures, but only a test print shows how a cover fits.

Print a short wall with the real floor and supports, in final orientation and material. With power off, seat the tightest cable. If the board lifts, fix the floor height, not the hole.

## diagnose | Why does the USB plug fit with the lid off?

Mark the plug at the socket when fully seated on the bare board. Repeat in the base, then with the lid on. The step where the mark moves is the problem.

If it’s the lid, check the rib over the port and any tall part that could tip the board. Seat the lid without screws and look for a gap. Don’t use screw torque to pull it flat.

Try a second cable. Photograph the plug that fits beside a ruler for your build notes.

## closure | Are snap fits or screws better for an electronics enclosure?

If you’ll open the case while writing firmware, use screws. A ledge locates the cover and the screw holds it.

Use a snap fit when you need access without a driver. A cantilever clip is a small spring that needs room to bend and a way to release. [Protolabs Network’s snap joint guide](@snap) recommends a rounded root and a good print direction.

Print a sample clip, cycle it as often as you’ll open the case and check for cracks. Before copying a broken catch, [check what caused it to fail](/blog/3d-printed-replacement-parts#trial).

The [ESPHome touch display mount](@mount) can sit on a desk or a wall. Read the [mount project record](/projects/akuehlewind--esphome-touch-display-mount) and check how you’d free a hidden latch without prying near the screen.

## inserts | How do you size a screw boss for a heat-set insert?

A boss is the raised cylinder that holds the thread. Size it from the insert part number, not the screw name, since the outside diameter varies. Read [what a heat-set insert does](/glossary/heat-set-insert) first.

From the [CNC Kitchen drawing](@insert), an M3 × 5.7 with a 4.0 mm pocket and 1.6 mm walls needs a boss at least 7.2 mm across. Pocket depth is insert length plus 1 mm, so 6.7 mm, with material left below.

Check the [insert dimensions chart](/charts/heat-set-insert-dimensions) and the [heat-set insert calculator](/tools/heat-set-insert-calculator). Make sure the screw can’t bottom out or touch the board.

## release | What should you save before sharing the enclosure?

If others will print your 3D printed enclosure, package it. The offline kit from [open3dbuilds](/software/open3dbuilds--open3dbuilds) bundles STL parts, a 3MF plate, a STEP assembly, a full-size paper template and an offline viewer.

Save the board sketch, editable source, tested orientation and each unit’s parameters. The [print-on-demand handoff](/blog/print-on-demand-3d-printing#release) ties them to the inspected part.

This fit test covers enclosures for electronics projects on a desk. A 3D printed electrical enclosure for a powered installation needs separate review for ingress protection, heat and mains wiring. You’re done when you can unplug, open the case and lift the board out without force.

## faq | Frequently asked questions

? Can I use any ESP32 enclosure STL? | Compare the exact board outline, connector positions and pin heights first. A board family name doesn’t define a case.
? Should I scale the whole case if the port is tight? | No. Adjust the feature that binds, since scaling also moves screw centers and changes the lid fit.
? How do I test a case without printing the whole box? | Print a cross-section with the port wall, floor and nearest supports. Seat the real board and plug before adding the other walls.
? Does an insert drawing specify screw length? | No. Size the screw against the assembled lid and the available thread depth, because pocket depth can’t tell you how far the screw travels.`
