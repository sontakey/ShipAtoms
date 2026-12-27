export default `The best 3D printed replacement parts solve a common, recognizable failure with dimensions you can recover and consequences you can live with. Start with the object the broken piece fits into. Rule out unsafe repairs and unresolved rights before spending time on a scan or a sales listing.

! [Prusa’s modeling guide](@pfit) explains why parts drawn to the same size can be difficult to fit together and why print orientation matters.
! [Protolabs Network’s snap-fit guide](@snap) identifies repeated bending, geometry, material and the service environment as factors in the life of a clip.
! The US [Consumer Product Safety Commission](@cpsc) publishes recalls and product safety warnings. Search the host product before proposing a repair.

## shortlist | What happens if the new knob slips?

Imagine two requests for a replacement knob. One controls volume, the other a stove burner. Both may slide onto a shaft with one flat side. On the stove, a pointer that slips can leave someone thinking a burner is off. You can work that out before measuring the shaft.

[Greg Isenberg’s argument for reviving unavailable spares](@greg) starts with the value of the machine a small part could save. For a repair business, add a second question. What else could this little piece do if it failed? If it can conceal a dangerous state, release a load, expose wiring or defeat a guard, take it out of a casual printing workflow. Use the manufacturer’s remedy or seek qualified engineering review.

For a lower-risk example, imagine a cracked label frame on a parts drawer. The clear window survived. The owner wants to keep the paper labels. Check that the drawer still opens and closes normally without the frame.

Look for the exact model in [iFixit’s repair guides](@ifixit) before copying an unfamiliar part. A disassembly photo can reveal that a decorative strip also holds a spring in place. If you can’t tell what the piece does, pause the repair.

## score | A shortlist you can use at a repair counter

Score the evidence you have today. Zero means there is a question large enough to stop work on a commercial batch. Keep the reason for the score beside the number so you know what to ask the next person who brings one in.

| Question | 0 points | 1 point | 2 points |
| Demand | An anonymous request | One identified buyer at a stated price | Independent buyers want the same revision at that price |
| Dimensions | Missing mating part | One worn sample and the original device | Intact sample and several matching devices |
| Load and heat | Unknown or consequential exposure | Known conditions, trial pending | Low-risk use with documented checks |
| Rights and safety | Unresolved rights or hazardous failure | Review incomplete | Intended use cleared and failure is a nuisance |

Use the last row as a veto. Require two points there before offering a part for sale. Hold any other zero for investigation. Among the remaining candidates, work on the highest total first. The numbers rank where to spend an afternoon. They have no statistical relationship to the chance of failure.

Suppose two shops want the same label frame, one can send a cracked example with its drawer, and the part lives indoors away from heat. With a trial still pending and rights and safety cleared for this example, that’s 2 + 1 + 1 + 2, or 6 out of 8. Borrowing an intact frame from the drawer below would teach you more than collecting another request.

Now give the stove knob full marks on demand and geometry. It still fails the last row. A long waiting list can’t make that repair safe.

## dimensions | What survived the break?

Pull out the paper label. Its width and thickness tell you the smallest useful opening. Measure the lip on the drawer, the space under it and how far the frame travels before hitting the end stop. Sketch a section through those surfaces. Mark the ones that locate the frame and the ones that only hide the cut edge of paper.

The cracked frame may have spread. Measure its two ends separately and compare them with the lip. An average would erase the best clue you have about where it bent. Look at neighboring drawers for wear marks that show how far the frame used to slide. Ask whether the owner has ever swapped a drawer between cabinets. A cabinet model number may identify the furniture while telling you very little about the loose drawer.

A straight lip is a good job for calipers. For a curved face you want to match, [Polycam](@polycam) can turn overlapping photos into a 3D model. Inspect the mesh, a surface made of small triangles, in [MeshLab](@meshlab). If the inside of the groove is missing, leave it marked as unknown. Filling a hole on screen won’t tell you how deep the original cut was.

[Backflip](@scans) offers to turn a scan into an editable model. If the frame is simple, you may find it quicker to sketch the section in [FreeCAD](@freecad) or describe it in code with [CadQuery](@cqrepo). Either way, use the intact drawer lip to set the groove dimensions. Our [scan example](/blog/text-to-cad#scan) and the [cq-enclosure project](@mould) show why it helps to keep the parts that fit together editable.

## clearance | How can a part fit once and fail on the next drawer?

Suppose the drawing calls for a 2.4 mm groove and a 2.0 mm drawer lip. In this hypothetical example, the printer can make the groove 0.2 mm too small and the lip can be 0.15 mm thicker than expected. In that combination the available gap is 2.20 minus 2.15, just 0.05 mm total. A centered drawing with a generous-looking gap on either side can hide a very tight fit.

Check the loose end too. If the groove runs 0.2 mm large and the lip 0.15 mm thin, the gap reaches 0.75 mm. The frame might fall off as the drawer shuts. Decide how much movement is acceptable and how you will check retention. Substitute measurements from your process for these invented limits. The [print tolerance chart](/charts/3d-print-tolerance-chart) can help plan a first trial.

Here’s the Bits → Atoms handoff for this repair. The Bits are your editable sketch and the measurements behind it. At the design for manufacturing gate, check that the print file still leaves room for the thickest lip. For the first physical test, print just a short section of groove in the intended orientation and [measure it after cooling](/blog/3d-printing-for-beginners#measure). Keep that sample with its revision number.

If the frame flexes into place, inspect the point where the clip joins the frame. Our [enclosure guide](/blog/3d-printed-enclosure#closure) compares a removable catch with a screw.

## trial | Test the cheap failure and the expensive one

Write two rejection criteria before trying the sample. Reject a frame that loses the paper during ordinary use. Also reject one that grips so tightly that removing it damages the original drawer. The second failure costs much more than replacing a frame.

Try the complete part with the thickest supported label, on the tightest and loosest drawers you can identify. Have someone follow the proposed installation instructions without coaching. Observe repeated opening, closing and label changes. Set the cycle count and exposure period from the actual use you intend to support. Record the first sign of damage, the number of cycles completed and anything you didn’t test.

If every original broke at the same corner, ask what hits that corner. A neighboring handle may catch the frame each time the drawer opens. Rounding the corner to clear the handle may do more good than a stronger material. Repeat the retention check after the change.

## listing | Can a stranger order the right one?

Photograph the drawer lip beside a scale. Show the easiest way to tell compatible and incompatible versions apart. Include one photo of a near match you exclude. Give the buyer a way to say “mine looks like neither” before payment. That is the most useful input to a [made-to-order production system](/blog/print-on-demand-3d-printing).

Check who made the file and what they allow you to do with it. For example, the [Creative Commons BY-NC 4.0 deed](@cc) restricts commercial use of the licensed material. Crediting the designer alone doesn’t lift that restriction. A design you draw yourself can still raise patent, design or branding questions. Get advice where ownership or permitted use is unclear.

For the [business behind the part](/blog/ai-hardware-startup-after-cheap-design), keep a list of rejected orders with the reason. Five buyers with the same unfamiliar lip suggest which drawer to borrow next. Five buyers with five different lips may tell you to offer a measuring service and leave the store listing alone.

## faq | Frequently asked questions

? Do I need a 3D scanner to reproduce a broken part? | Often a sketch, calipers and an intact mating surface answer the functional questions. A scan helps when the missing part follows a complex contour.
? Which plastic should I choose for a replacement clip? | Establish the required flex, temperature, exposure time and failure consequences first. Review material data for that process and test the finished geometry in its intended orientation.
? Can I sell a print made from a free download? | Check the license and the rights it covers. A zero download price says nothing about commercial permission. Ask the rights holder or a qualified adviser when in doubt.
? What if the product is under recall? | Follow the official remedy for the affected model. Keep the product out of a routine replacement workflow while you check the notice.`
