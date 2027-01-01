export default `Design a 3D printed electronics enclosure around the board and its largest plug. Start with a thin slice through the hardest port, including the floor and nearby supports. Try the real cable, then build the rest of the case around the tested opening. Leave the lid until last.

! For its M3 × 5.7 insert, [CNC Kitchen’s dimension sheet](@insert) lists a 4.0 mm bore and a minimum wall of 1.6 mm. A different insert needs its own drawing.
! [Prusa’s design guide](@pfit) suggests at least 0.3 mm as a starting clearance for moving parts. Test your print orientation before using that number for a joint.

## measure | Which measurements matter in PCB enclosure design?

Search [Electronic Parts 3D](/software/electronic-parts-3d) for the exact connector. Use its model to locate the socket, then measure the plastic shoulder on your own cable.

Choosing between a downloaded model and your own 3D printed PCB enclosure starts with the same check. Compare the drawing for the exact board revision with the openings in the case. A mounting pattern that matches is only part of the decision. Look for a photo of the plug in place.

Set an unplugged board on the desk next to the cable you intend to use. Put a scrap of card against the connector edge. Push the plug in fully. Slide the card back toward the board until it touches the plastic shoulder of the plug. That shoulder often determines where the outer face of the case can sit. Measuring the metal receptacle alone leaves this question unanswered.

Draw the board as you see it from above, with the port facing you. Mark the near left corner as the origin. Use the near edge for one axis and the adjacent edge for the other. Measure each mounting hole from these same edges. If a caliper jaw cannot reach a hole center, take a reading to the near rim and add half the measured diameter. Repeat from the opposite edge as a check. Record which board revision you measured.

Choose a height reference too. The underside of the board is convenient because it rests on the supports. Record how far the solder joints and header pins extend below it. The distance to the tallest part on top sets a different limit. A board can clear the lid and still rock on a pin underneath.

For an [ESP32-DevKitC V4](@esp), mark where you need to reach Boot and EN. Decide whether pressing them with the lid off is acceptable. If this is a desk display, imagine trying to update it after routing the cable through the desk. Move the service opening while the drawing is still cheap to change.

## model | What belongs in the CAD model besides the PCB?

Make a deliberately plain assembly. Model the board as a slab, add the few components that touch the enclosure and draw the space each moving object passes through. Keep these volumes visible while cutting the shell. Give each a name that explains why it exists.

| Envelope | How to draw it | What to try on the bench |
| Board support | Pads at permitted contact points | Press each corner and check for rocking |
| Plug travel | Sweep the largest plug straight out of the port | Insert and remove it without tilting the board |
| Button access | Trace the fingertip or tool path | Operate it with the lid seated |
| Driver access | Cylinder along the screw axis | Turn the actual driver past the wall |
| Lid travel | Space occupied as the lid tips or slides free | Open it with the cable still routed |

A keep-out is simply space you intend to leave empty. Subtract the plug travel volume from the wall. Then hide the plug and look at what remains. A slot running into a lid rail is a useful warning. You can move the parting line, change the rail or accept a larger box. Increasing the width of the entire enclosure might leave the conflict exactly where it was.

For a parametric example, inspect [cq-enclosure](@mould) and its [ShipAtoms project record](/projects/szymswiat--cq-enclosure). Identify which inputs control the interior. Change a single dimension and see where the supports go. If you use [AI CAD and prompt to CAD](/blog/text-to-cad), ask for the enclosure and the reference board as separate objects. Keep the subtraction tools editable.

## gap | How much clearance should you leave around a board?

Write down whether a number describes the gap on one side or all the added space. In a centered, symmetric pocket, the inside width equals the board width plus twice the chosen side gap. Cut a window from a fixed reference if the board is pushed against stops on one side. The symmetric formula no longer tells you where the connector sits.

For a worst-case width check, take the smallest plausible printed pocket and subtract the widest board you expect to install. A positive difference means there is space across that axis. It says nothing about how that space is divided. A locating post may hold the board too far left for the plug even when there is daylight along both edges.

[Protolabs Network](@fit) publishes process accuracy figures. Our [3D print tolerance chart](/charts/3d-print-tolerance-chart) explains the difference between a percentage and a minimum allowance. Neither describes the actual fit of a particular sliding cover. Use a test piece for that decision.

Print a short section of wall with the intended floor and supports attached. Preserve the final orientation and material. Try the tightest cable first. With the power disconnected, look through the open top as you seat the plug. If the board rises, pause. Widening the hole may do nothing when the error is in the height of the floor.

## diagnose | Why does the USB plug fit with the lid off?

Put a removable mark on the plug where it meets the socket when fully seated outside the case. Reassemble the base and repeat. Add the lid and compare again. These three states isolate the first assembly step that changes insertion depth.

If the cable fits the base but the lid changes the mark, examine the rib over the port. A lid can also push on a tall part at the other end and tip the board. Remove the cable, seat the lid without screws and check for a gap along the seam. Avoid using screw torque to pull a stubborn cover flat.

Try the second cable you keep in a drawer. If that fails, decide whether the case is for one known installation or for anyone who buys a replacement lead. Record the accepted plug shape in your build notes. A photo beside a ruler gives a future maintainer a better starting point than the word “standard.”

## closure | Are snap fits or screws better for an electronics enclosure?

For a case you expect to open while developing firmware, start with a removable cover. A screw lets you separate the question of alignment from the question of retention. Design a ledge to position the cover and let the fastener hold it down. Try taking it apart with everything else on the desk still connected.

A snap fit earns its place when access without a driver matters. A cantilever clip acts like a small spring. It needs room to bend during insertion and a way to release afterward. [Protolabs Network’s snap joint guide](@snap) recommends rounding the root and choosing a favorable print direction. Print the hook and mating edge together as a sample. Write down how often the case needs opening and test that cycle on the sample. Watch for permanent bending and cracks at the root. Before copying a broken catch, [check what caused it to fail](/blog/3d-printed-replacement-parts#trial).

The [ESPHome touch display mount](@mount) is a useful comparison because the same electronics can sit on a desk or against a wall. Read the [mount project record](/projects/akuehlewind--esphome-touch-display-mount), then sketch how you would free a hidden latch once the back is inaccessible. If you have to pry beside the screen, reconsider the release direction.

## inserts | How do you size a screw boss for a heat-set insert?

A boss is the raised cylinder that holds the thread. Start with the actual insert part number. The screw name describes the thread inside the brass. The outside has its own diameter and knurl pattern. Read [what a heat-set insert does](/glossary/heat-set-insert) before choosing a pocket.

Using the [CNC Kitchen drawing](@insert) for the M3 × 5.7 example, a concentric round boss with a 4.0 mm pocket and 1.6 mm of material on each side needs at least 7.2 mm across by simple addition. The sheet calls for pocket depth equal to insert length plus 1 mm, or 6.7 mm here. That is pocket depth alone. Leave material beneath a blind hole.

Check those values in the [insert dimensions chart](/charts/heat-set-insert-dimensions) and use the [heat-set insert calculator](/tools/heat-set-insert-calculator) to record the CAD parameters. Cut a section through the thinnest side of the boss. A nearby plug slot can take away the very wall you just counted. Check the length of the assembled screw separately so it cannot bottom out or touch the board.

## release | What should you save before sharing the enclosure?

Save a packaged copy if someone else will print the enclosure. The offline kit from [open3dbuilds](/software/open3dbuilds--open3dbuilds) bundles individual STL parts, a 3MF plate, a STEP assembly, a full-size paper template and a viewer that opens without an internet connection.

Save the measured board sketch, editable source and the orientation that passed the fit test. Include a picture of the plug seated and another with the lid open. For a customizable case, save the exact parameter values with each unit. A later change to the default board offset should never erase the dimensions of a replacement lid someone already owns. The [print-on-demand handoff](/blog/print-on-demand-3d-printing#release) ties those settings to the inspected part.

A 3D printed electrical enclosure for a powered installation has requirements beyond this desktop fit exercise. Keep the claims narrow. A successful fit check on a desk says nothing about ingress protection, heat under sustained load or suitability for mains wiring. Leave those questions to a separate engineering review. For this exercise the finish line is straightforward. You can disconnect the cable, open the case and lift the board out without forcing a part.

## faq | Frequently asked questions

? Can I use any ESP32 enclosure STL? | Compare the exact board outline, connector positions and pin heights first. A board family name alone does not define a case.
? Should I scale the whole case if the port is tight? | Adjust the feature that binds. Uniform scaling also moves screw centers and changes the fit of the lid.
? How do I test a case without printing the whole box? | Print a cross-section with the port wall, floor and nearest board supports. Seat the real board and plug before adding the remaining walls.
? Does an insert drawing specify screw length? | Size the screw against the assembled lid and available thread depth. Pocket depth alone cannot tell you how far the screw will travel.`

