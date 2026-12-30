export default `For a first 3D print, use a known printer profile and a small part with a flat base. Preview the sliced layers before starting. Watch the first layer, let the part cool and compare it with the model. Change one setting at a time so the next print answers a question.

! [Prusa’s first-print guide for PrusaSlicer 2.9](@slicer) suggests 0.15 or 0.2 mm layers to start. Use a compatible profile for your actual machine and nozzle.
! The [Protolabs Network guide](@fit) lists desktop FDM prototyping accuracy as ±0.5% with a ±0.5 mm lower limit. This is a process reference, not a guarantee for your part.

## start | How do I 3D print my first part?

Print something small that gives you information even if it fails. A shallow open tray for spare screws is a good candidate. It has a flat bottom you can inspect, walls you can count in the preview and corners that make distortion easy to see. If one edge lifts, you can still examine the rest of the shape.

Choose a simple tray with no moving parts, steep unsupported roof or decorative lettering on the bottom. You can use a model supplied by the printer maker or sketch one yourself. If you download a file from a repository, read the license and the printing notes alongside it. Save the original and work on a copy.

For context, this walkthrough covers filament printing. An FDM printer places softened material along paths in successive layers. A resin printer has a different preparation and handling process. Use the machine maker’s instructions for materials, ventilation, setup and removal. Keep hands away from hot and moving parts.

Before opening the slicer, write down the job you want the tray to do. Does it sit flat? Can you pick up the smallest screw from a corner? Does it fit the shelf? Decide which question you will answer on this run. You can learn that the wall shape is inconvenient from a rough draft without spending time on a decorative finish.

## files | What is the difference between STL, a slicer project and G-code?

An STL describes a shape as a mesh. A slicer turns a model into toolpaths using a machine and material profile. The resulting G-code contains instructions intended for a particular setup. [PrusaSlicer’s first-print guide](@slicer) shows that sequence from import through export.

If a friend sends you a ready-to-print file, ask for the model and the settings too. Generate your own machine instructions using a matching profile. Treat unfamiliar machine instructions as something to inspect, especially when they include startup actions. A picture of an identical tray tells you little about the machine that generated its toolpaths.

| What you have | Where to inspect it | Question to answer |
| Original model | CAD editor or model viewer | Is the opening the intended size? |
| Slicer project | Printer, material and print settings | Does this describe the machine on the desk? |
| Layer preview | Travel and extrusion paths | Where will each wall and bridge start? |
| Cooled part | Flat surface and intended mating object | Did the physical result meet the original need? |

Check the imported dimensions before scaling. If the intended desktop tray occupies the entire virtual machine, compare the original units with the dimensions shown in the slicer. Avoid dragging a corner until the object looks about right. You will lose a useful reference for later measurements.

## profile | Which 3D printing software should a beginner use?

Use a slicer with a supported profile for your machine. For example, [Prusa’s walkthrough](@slicer) shows the steps in PrusaSlicer. You can learn the sequence with an existing tray model. You only need a modeling tool when you want to change the shape itself. If you are at a shared workshop, start with the profile the operator has already checked.

First choose the exact machine and installed nozzle. Select a supported material profile that matches the spool. Leave advanced settings alone for the first baseline. The defaults for a different nozzle can change how many paths fit in a wall, so verify the hardware physically if you inherited the machine.

Choose a supported layer-height preset. Layer height controls the vertical step between successive slices. It does not tell you the smallest possible horizontal gap between parts. If you are trying to solve a tight sliding fit by choosing a finer layer height, measure the feature first and identify which direction is actually wrong.

The [modeling guide from Prusa](@pfit) gives a useful illustration. Its example for an MK3S uses a 0.4 mm nozzle with a 0.45 mm extrusion width in PrusaSlicer. Those are different quantities. Do not multiply a nominal nozzle diameter by a wall count and assume your own slicer laid down exactly that much material.

For the tray, start with the open side facing up and the flat bottom on the virtual bed. Rotate the view below the part. If the base is hovering or balanced on a corner, correct its orientation before adding adhesion aids. The model should make sense in the preview without a forest of support material.

## preview | What should I look for in the layer preview?

Drag the preview slider down to the first layer. Find the entire outline of the tray. A small isolated patch where you expected a continuous floor suggests an orientation or model problem. Check the underside of the original model for a logo or small protrusion that reached the bed first.

Move upward until the floor ends. The center should open into the tray cavity. Look at a straight wall and count the visible paths. Follow a corner through several layers. If a wall disappears in the preview, investigate its thickness and the active profile. Adjusting bed temperature will not create a path absent from the file.

Keep going to the top rim. A lip that grows outward gradually has a different support problem from a sudden horizontal shelf. [Prusa’s orientation guidance](@pfit) discusses overhangs and designing around supports. Ask whether a small change to the model would remove the need to tear supports out of a narrow corner.

Save the slicer project and a screenshot of the questionable area. A second preview with a different orientation is a cheap experiment. Compare where the supports touch and which face will be visible in use. Choose the orientation that protects the functional surfaces, even when it moves a seam to a less elegant location.

## layer | Why is my first layer rough or coming loose?

Look at the deposited lines before deciding what to adjust. In [Prusa’s i3 calibration examples](@print), widely separated rounded lines indicate too much distance from the bed. Excessive squashing and ridges indicate too little. The desired test patch has joined lines without raised furrows.

Those pictures are diagnostic references for the documented machines. Use the calibration procedure for your printer. A machine that probes automatically may have a different workflow from an older model with manual adjustment. Do not copy a numeric offset from another printer.

If the problem appears only in one corner, record where the tray sits on the bed. Follow the maker’s instructions for checking surface preparation and leveling. If the print detaches, stop it using the printer controls and inspect it after the machine is safe to approach. Avoid changing the model, material and calibration together. If you try [AI print monitoring tools](/collections/ai-3d-printing), stay with the printer and compare alerts with what you see on the bed.

A useful comparison is a known sample supplied with the machine. If that sample also fails at the same bed location, concentrate on setup first. If the sample succeeds and the tray fails exactly where the preview showed a narrow contact, investigate the design. This is a way to choose the next test, not a conclusive diagnosis.

## measure | How accurate should my first 3D print be?

Let the part cool and remove it according to the printer instructions. Check whether it rocks on a flat surface. Compare the width at the base and the rim, then rotate the part and repeat along the other axis. Note where you took each measurement. A single number labeled “width” will be hard to interpret later.

Use the [3D printing tolerance chart](/charts/3d-print-tolerance-chart) to understand the difference between a percentage and a minimum allowance. Under the cited desktop FDM example, a hypothetical 40 mm feature gives 0.2 mm when multiplied by 0.5%. The published lower limit is larger, so the reference band is ±0.5 mm. That arithmetic does not predict which direction your particular hole will shift.

If the tray has to slide into a shelf, print the mating edge as a short sample. Keep the orientation and wall settings consistent with the final design. Mark the revision directly on a bag or label. Try the actual shelf rather than treating a nominal drawing as proof of a sliding fit. With [a replacement part](/blog/3d-printed-replacement-parts#clearance), also try the loosest mating edge you intend to support.

## next | What is a good second print?

Change the most annoying thing about the first tray. A finger scoop may be more useful than a bigger tray. Keep the base fixed while you change the scoop and compare both parts with the same handful of screws. A repeatable little improvement is a good introduction to [parametric design](/blog/text-to-cad). If you offer [custom trays on demand](/blog/print-on-demand-3d-printing), check how many compartments still fit at the smallest width.

For a more demanding project, browse the [additive manufacturing library](/additive-manufacturing). The [BoxTurtle repository](/projects/armoredturtle--boxturtle) shows how printed parts become components of a larger mechanism. Read its assembly material before choosing an individual part to study. You can practice interpreting the files without committing to an entire machine.

## faq | Frequently asked questions

? Is 3D printing easy for beginners? | A small flat part and a known printer profile make it easier to isolate mistakes. Check the first layer before committing to a long job. Moving joints and tightly fitted parts take more testing.
? What do you need to start 3D printing for beginners? | For filament printing, arrange access to a set-up printer, compatible material, a model and a slicer with the right profile. Follow the maker’s safety and ventilation instructions for that machine and material.
? Do I need a 3D printer to learn slicing? | No. Install a slicer, select the intended machine and inspect the layer preview. A physical print is still necessary to confirm fit and finish.
? Is a smaller layer height always better? | No. It changes the vertical sampling of the model. It cannot restore a missing feature or correct an incompatible machine profile.
? Should I use supports on every print? | Inspect the unsupported regions first. A different orientation or a small redesign may avoid supports on a surface that needs to fit.
? Can I print somebody else’s G-code? | Generate instructions from the original model for your own machine and material. Do not run unfamiliar machine instructions solely because the model looks suitable.`

