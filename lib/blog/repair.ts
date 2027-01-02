export default `Good 3D printed replacement parts fix a common failure, have dimensions you can recover and fail safely. Start with the object the broken piece fits into. Rule out unsafe repairs and unclear rights before you scan or list anything.

! [Prusa’s modeling guide](@pfit) explains why parts drawn to the same size can be hard to fit together and why print orientation matters.
! [Protolabs Network’s snap-fit guide](@snap) names repeated bending, geometry, material and the service environment as factors in the life of a clip.
! The US [Consumer Product Safety Commission](@cpsc) publishes recalls and product safety warnings. Search the host product before proposing a repair.

## shortlist | What happens if the new knob slips?

A volume knob and a stove knob may fit the same D-shaped shaft. But a slipped stove pointer can make someone think a burner is off.

[Greg Isenberg’s argument for reviving unavailable spares](@greg) starts with the value of the machine a small part saves. Also ask what a failure could do. If it could hide a dangerous state, release a load, expose wiring or defeat a guard, use the manufacturer’s remedy or get engineering review.

A safer example: a cracked label frame on a parts drawer. Check that the drawer still works without it. Look up unfamiliar parts in [iFixit’s repair guides](@ifixit), since a trim strip may also hold a spring. If you can’t tell what a piece does, stop.

## score | A shortlist you can use at a repair counter

Score the evidence you have today, and note the reason beside each score.

| Question | 0 points | 1 point | 2 points |
| Demand | An anonymous request | One identified buyer at a stated price | Independent buyers want the same revision at that price |
| Dimensions | Missing mating part | One worn sample and the original device | Intact sample and several matching devices |
| Load and heat | Unknown or consequential exposure | Known conditions, trial pending | Low-risk use with documented checks |
| Rights and safety | Unresolved rights or hazardous failure | Review incomplete | Intended use cleared and failure is a nuisance |

The last row is a veto: it needs two points before you sell. Investigate any other zero, then work on the highest total first. The score ranks your time. It doesn’t predict failure.

Two shops want the label frame, you have a cracked sample with its drawer, and it lives indoors. With the trial pending, that scores 2 + 1 + 1 + 2, or 6 out of 8. The stove knob fails the last row however many people ask.

## dimensions | What survived the break?

The label’s width and thickness set the smallest opening. Measure the drawer lip, the space under it and how far the frame slides. Measure each end of the cracked frame separately, because an average hides where it bent.

Calipers handle a straight lip. For a curved face, [Polycam](@polycam) builds a 3D model from photos. Inspect the mesh in [MeshLab](@meshlab) and mark missing areas unknown rather than filling them.

[Backflip](@scans) turns a scan into an editable model. For a simple frame, [FreeCAD](@freecad) or [CadQuery](@cqrepo) may be faster. Size the groove from the intact lip. Our [scan example](/blog/text-to-cad#scan) and the [cq-enclosure project](@mould) show why mating parts should stay editable.

## clearance | How can a part fit once and fail on the next drawer?

Say you draw a 2.4 mm groove for a 2.0 mm lip. In this made-up case the groove prints 0.2 mm small and the lip is 0.15 mm thick. The gap is 2.20 minus 2.15: just 0.05 mm.

Flip both errors and the gap reaches 0.75 mm, so the frame may fall off. Use your own process limits and the [print tolerance chart](/charts/3d-print-tolerance-chart) to plan a first trial.

That is the Bits → Atoms handoff. Check that the file clears the thickest lip. Print a short groove section in the final orientation, [measure it after cooling](/blog/3d-printing-for-beginners#measure) and label it with its revision. For a flexing clip, our [enclosure guide](/blog/3d-printed-enclosure#closure) compares a catch with a screw.

## trial | Test the cheap failure and the expensive one

Reject a frame that drops the label. Also reject one that grips so hard it damages the drawer on removal, which costs far more.

Test with the thickest label on the tightest and loosest drawers. Have someone install it from your instructions alone. Cycle it as often as real use would, and record the first damage. If every original broke at one corner, find what hits it.

## listing | Can a stranger order the right one?

Photograph the lip next to a scale, with one near match you exclude. Let buyers say “mine looks like neither” before paying. That feeds a [made-to-order production system](/blog/print-on-demand-3d-printing).

Check the file’s license. The [Creative Commons BY-NC 4.0 deed](@cc) restricts commercial use, and crediting the designer doesn’t change that. Your own design can still raise patent or branding questions.

For the [business behind the part](/blog/ai-hardware-startup-after-cheap-design), log rejected orders. Five buyers with the same lip tell you which drawer to borrow. Five different lips suggest a measuring service instead.

## faq | Frequently asked questions

? Do I need a 3D scanner to reproduce a broken part? | Often calipers, a sketch and an intact mating surface are enough. A scan helps when the missing part follows a complex curve.
? Which plastic should I choose for a replacement clip? | First pin down the flex, temperature, exposure time and failure consequences. Then check material data for your process and test the finished part in its print orientation.
? Can I sell a print made from a free download? | Check the license. A free download says nothing about commercial permission, so ask the rights holder or an adviser when unsure.
? What if the product is under recall? | Follow the official remedy for that model. Keep it out of routine replacement work while you check the notice.`
