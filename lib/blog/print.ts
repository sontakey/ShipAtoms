export default `For a first electronics enclosure, start with a filament printer and a small roll of PLA. Filament printing, often called FDM, builds a part from strands of melted plastic. Resin printing uses light to harden liquid resin in thin layers. Either can make a case, but a filament printer lets you try a new connector opening without washing and curing a resin part.

! [Prusa’s first-print guide for PrusaSlicer 2.9](@slicer) suggests 0.15 or 0.2 mm layers to start. Use a compatible profile for your actual machine and nozzle.
! The [Protolabs Network guide](@fit) lists desktop FDM prototyping accuracy as ±0.5% with a ±0.5 mm lower limit. This is a process reference, not a guarantee for your part.

## choose | 3D printing for beginners with FDM or resin

Imagine a box for a temperature sensor. The circuit board must sit level, the cable needs to click into its socket and you want to remove the lid next month. The most valuable feature of a printer for this job is how easily you can change one dimension and try the part again. With FDM, you can cut a strip out of the digital model, print just that wall and try the cable while the rest of the design is still unfinished.

Resin becomes attractive when the details you care about are tiny, such as the raised markings on a scale model of a control panel. Budget space for handling uncured material, washing, post-curing and waste. Read the resin safety data sheet and equipment instructions for protective equipment and ventilation. Keep contaminated tools separate and never pour leftover resin or wash liquid down a drain. A service can make an occasional detailed part if your workspace cannot support that process.

For filament printing, measure your largest planned part before comparing machines. The [Bambu Lab A1 mini](https://bambulab.com/en/a1-mini/tech-specs) has a nominal 180 × 180 × 180 mm build volume. The [Original Prusa MK4S](https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer-5/) offers 250 × 210 × 220 mm. Both have open frames. A 200 mm front panel fits along the longer axis of the MK4S. On the smaller bed, try rotating the panel diagonally in the slicer, including its full width and any extra border needed for adhesion.

Check the space around the machine too. Allow for the bed to travel, the cable to bend and the spool to turn freely. A shelf deep enough for the feet can still pinch a cable against the wall. Choose a stable work surface with ventilation appropriate to the material and keep children and pets clear of hot and moving parts.

## cost | How much does it cost to start 3D printing?

For a home budget, allow roughly $200 to $400 for an entry filament printer, $20 to $30 for a kilogram of ordinary PLA and $20 to $40 for basic measuring and cleanup tools if you need them. These are planning figures in US dollars. Check what comes in the box, especially whether the sample filament is enough for your project.

At $24 per kilogram, an 80 g box costs $1.92 in plastic. If a test wall takes 8 g and you print the lid twice at 25 g each, the total rises to 138 g, or $3.31. Use the slicer’s figure including supports. Electricity, replacement nozzles, build sheets and your time all belong in a longer-term budget.

Allow an evening for setup and a first sample on a mostly assembled machine. A small test strip might take 15 to 40 minutes and a two-piece case several hours. Slice your actual model before making plans. A tall, thin wall can take surprisingly long because each layer needs time to cool before the nozzle returns.

For one finished box, request a [print-on-demand quote](/blog/print-on-demand-3d-printing) with material, delivery and finishing included. If a delivered part costs $25 and each home copy costs $5 to produce, a $300 machine takes 15 successful copies to recover its price at that difference. A local workshop makes particular sense during design, when a cable test in the morning might change the file you print that afternoon.

## setup | How do you set up a filament printer and choose a material?

Follow the unpacking guide for your model before switching it on. Remove any shipping restraints identified in the manual, install the build plate in its intended position and check that the spool unwinds into the feed path without crossing a frame member. Run the supplied self-test and calibration. Use the printer’s loading routine and wait for a steady strand of the new color before confirming the change.

Start with ordinary PLA for a desk tray. For a working enclosure, ask where it will spend the hottest hour of its life. A sunny car, a sheltered outdoor wall and a desk next to a window pose different problems. The [Prusa material guide](https://help.prusa3d.com/materials) compares printing temperatures, surfaces and enclosure requirements. The following are example bed settings for planning equipment capacity. Use the specific filament and plate profile for the actual print.

| Material | Example bed temperature | Typical setup and use |
| PLA | 60 °C | An open printer works well for indoor fit checks and rigid trays. |
| PETG | 85 °C | An open printer usually works for tougher brackets. Check plate compatibility because PETG can bond very strongly. |
| ABS | 100 °C | An enclosure helps prevent corners lifting on larger housings. Plan for emissions control. |
| ASA | 105 °C | An enclosure and suitable ventilation help with outdoor parts that need sunlight resistance. |
| TPU | 50 °C | A short, well-supported feed path helps flexible filament reach the nozzle for feet and bumpers. |

The bed heats the bottom of the part. The nozzle has a separate, much hotter setting for melting the filament. An enclosure limits drafts and helps retain heat, but it does not by itself remove airborne emissions. If your printer cannot maintain the recommended conditions, change the material or have the part made elsewhere.

A 0.4 mm nozzle is a useful starting point for cases. A 0.2 mm nozzle can resolve finer lettering, while a 0.6 mm nozzle can lay wider lines across a large panel. Change the nozzle profile as well as the hardware. Check the preview again because narrow ribs that printed with one nozzle may disappear with another.

## start | How do I 3D print my first part?

Print something small that gives you information even if it fails. A shallow open tray for spare screws is a good candidate. It has a flat bottom you can inspect, walls you can count in the preview and corners that make distortion easy to see. If one edge lifts, you can still examine the rest of the shape.

Choose a simple tray with no moving parts, steep unsupported roof or decorative lettering on the bottom. You can use a model supplied by the printer maker or sketch one yourself. If you download a file from a repository, read the license and the printing notes alongside it. Save the original and work on a copy.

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

## workflow | How does an FDM printer turn a CAD drawing into a finished part?

1. In a computer-aided design program such as [FreeCAD](@freecad), draw a rectangle, give it height and hollow it from the top. Save the editable design so you can move a wall later.

2. Export an STL or 3MF file. STL stores triangles without a standard unit declaration. A 3MF can carry units and multiple objects, and a slicer may also use it to save an entire project. Check which settings came with a downloaded project.

3. Import the geometry into your slicer. PrusaSlicer is convenient for following the illustrated Prusa examples. [Bambu Studio](@bambu) includes plate management for organizing a case and its lid on separate plates. [OrcaSlicer](https://github.com/OrcaSlicer/OrcaSlicer) includes calibration models for investigating issues such as filament flow. Start with the tool that supports your exact printer.

4. Slice the part, inspect the paths and export the machine’s supported G-code format. Transfer it using the printer’s supported storage or network method. Confirm the filename and selected plate at the machine.

5. Watch the nozzle draw the first outline and fill the floor. Stop a loose print before plastic collects around the hot end. Once the floor is complete, check that the walls begin where the preview showed them.

6. Let the plate cool, release the part as directed and remove supports with eye protection. Trim stray plastic away from your hands. Try the part before sanding so you can distinguish a design error from material removed during cleanup.

If you want to make your own model in a browser, open a built-in example in [open3dbuilds](/software/open3dbuilds--open3dbuilds). Change one slider, choose your printer under Build it, and export 3MF or STL. This works without an AI key. Treat its printer check as an early warning and still inspect the layers in your slicer.

## profile | How do you choose a nozzle profile and layer height?

At a shared workshop, start with the operator’s checked profile. Verify the installed nozzle and spool, especially on a borrowed machine. Choose a supported layer-height preset. Layer height controls the vertical step between successive slices. It does not tell you the smallest possible horizontal gap between parts. If you are trying to solve a tight sliding fit by choosing a finer layer height, measure the feature first and identify which direction is actually wrong.

The [modeling guide from Prusa](@pfit) gives a useful illustration. Its example for an MK3S uses a 0.4 mm nozzle with a 0.45 mm extrusion width in PrusaSlicer. Those are different quantities. Do not multiply a nominal nozzle diameter by a wall count and assume your own slicer laid down exactly that much material.

For the tray, start with the open side facing up and the flat bottom on the virtual bed. Rotate the view below the part. If the base is hovering or balanced on a corner, correct its orientation before adding adhesion aids. The model should make sense in the preview without a forest of support material.

## preview | What should I look for in the layer preview?

Drag the preview slider down to the first layer. Find the entire outline of the tray. A small isolated patch where you expected a continuous floor suggests an orientation or model problem. Check the underside of the original model for a logo or small protrusion that reached the bed first.

Move upward until the floor ends. The center should open into the tray cavity. Look at a straight wall and count the visible paths. Follow a corner through several layers. If a wall disappears in the preview, investigate its thickness and the active profile. Adjusting bed temperature will not create a path absent from the file.

Keep going to the top rim. A lip that grows outward gradually has a different support problem from a sudden horizontal shelf. [Prusa’s orientation guidance](@pfit) discusses overhangs and designing around supports. Ask whether a small change to the model would remove the need to tear supports out of a narrow corner.

## layer | Why is my first layer rough or coming loose?

Look at the deposited lines before deciding what to adjust. In [Prusa’s i3 calibration examples](@print), widely separated rounded lines indicate too much distance from the bed. Excessive squashing and ridges indicate too little. The desired test patch has joined lines without raised furrows.

Those pictures are diagnostic references for the documented machines. Use the calibration procedure for your printer. A machine that probes automatically may have a different workflow from an older model with manual adjustment. Do not copy a numeric offset from another printer.

If the problem appears only in one corner, record where the tray sits on the bed. Follow the maker’s instructions for checking surface preparation and leveling. If the print detaches, stop it using the printer controls and inspect it after the machine is safe to approach. Avoid changing the model, material and calibration together. If you try [AI print monitoring tools](/collections/ai-3d-printing), stay with the printer and compare alerts with what you see on the bed.

A useful comparison is a known sample supplied with the machine. If that sample also fails at the same bed location, concentrate on setup first. If the sample succeeds and the tray fails exactly where the preview showed a narrow contact, investigate the design. This is a way to choose the next test, not a conclusive diagnosis.

## measure | How accurate should my first 3D print be?

Let the part cool and remove it according to the printer instructions. Check whether it rocks on a flat surface. Compare the width at the base and the rim, then rotate the part and repeat along the other axis. Note where you took each measurement. A single number labeled “width” will be hard to interpret later.

Use the [3D printing tolerance chart](/charts/3d-print-tolerance-chart) to understand the difference between a percentage and a minimum allowance. Under the cited desktop FDM example, a hypothetical 40 mm feature gives 0.2 mm when multiplied by 0.5%. The published lower limit is larger, so the reference band is ±0.5 mm. That arithmetic does not predict which direction your particular hole will shift.

If the tray has to slide into a shelf, print the mating edge as a short sample. Keep the orientation and wall settings consistent with the final design. Mark the revision directly on a bag or label. Try the actual shelf rather than treating a nominal drawing as proof of a sliding fit. With [a replacement part](/blog/3d-printed-replacement-parts#clearance), also try the loosest mating edge you intend to support.

## case | How do you design a Raspberry Pi enclosure that fits?

Use the tray as the lower half of a [3D-printed electronics enclosure](/blog/3d-printed-enclosure). Lay the unpowered board on paper, mark one corner as your origin and measure every hole center from the same two edges. This avoids adding the error from each short measurement to the next one. Compare your sketch with the correct board drawing in [Raspberry Pi’s mechanical documentation](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#mechanical-drawings).

Add short mounting posts under the fixing holes. Measure the tallest solder joint or component underneath and leave room below it. Above the board, include any cooler, header plug and the space needed to turn a cable. In a [Raspberry Pi case](/blog/3d-printed-raspberry-pi-case), the memory card may slide out in a different direction from every cable. Draw it halfway out as a second rectangle so the wall cannot accidentally trap it.

Make a strip with three openings for the same plug. If the widest part of its molded body measures 12.0 mm, try these widths. Keep the opening height generous for this test so you can tell which dimension limits insertion.

~~~
Plug body width       12.0 mm
Opening A             12.4 mm   0.2 mm per side
Opening B             12.8 mm   0.4 mm per side
Opening C             13.2 mm   0.6 mm per side
~~~

Print the strip upright if that is how the final wall will print. Include the actual wall thickness and distance from the socket. A thick wall can stop a tapered plug before the metal tip seats, even when the plug passes through a loose strip. Try a second cable with a larger grip. Record the smallest opening that lets both seat fully without pushing the board sideways.

> If a cable works only while you hold it at an angle, remove the board from the case and try it again. A millimeter of plastic around a recessed socket can look remarkably like an intermittent electrical fault.

For the lid, choose how you will open it. A [snap-fit latch](/guides/snap-fit-3d-printing) is handy for a cover you remove by hand. A long, thin arm bends more easily than a short, thick one of the same material and width. Round the root where the arm joins the wall and leave room to release the hook. Study the [snap-fit design examples](@snap), then print one latch and its mating ledge. Cycle them several times and inspect the root for whitening or cracks.

For frequent servicing, a [heat-set insert](/glossary/heat-set-insert) gives a machine screw a metal thread. Match the [insert dimensions](/charts/heat-set-insert-dimensions) to the actual part using the [supplier drawing](@insert). M3 identifies the screw thread. Inserts with that thread can have different outside diameters and lengths. Print a spare mounting post and practice installing the insert squarely with a suitable heated tip before bringing electronics near it.

Let the post cool fully. Check that the screw clamps the lid before it reaches the bottom of the hole. If the post splits, inspect the pilot diameter and surrounding wall thickness before trying more force. Assemble the empty case first, then fit the board and check cable access. With the lid on, run the intended workload and compare temperatures with the open case using the same room conditions. Revisit airflow if the board slows down or reports a thermal warning.

## fixes | How do you fix common 3D printing mistakes?

| What you see | What to check on the next print |
| The lid catches only at the bottom edge. | Measure the flared first layers. Try a small bevel on the bed-facing edge after checking calibration. |
| Fine strings cross the port openings. | Check the spool’s drying instructions and the selected material profile before changing retraction. |
| The roof of a socket opening sags. | Preview the unsupported span. Try sloping the top corners inward to shorten the bridge. |
| A screw post breaks away from the floor. | Inspect the joint in preview and add a rounded transition or a reinforcing rib at its base. |
| A large lid curls while a small sample stays flat. | Check for drafts and uneven surface contact across the full footprint. A narrow border called a brim can help hold the edges. |

## terms | What do common 3D printing terms mean?

Perimeters are the paths around each layer’s boundaries. Infill is the pattern inside those walls. A narrow screw post may consist almost entirely of perimeters, so increasing the infill percentage can leave the weak area unchanged.

A bridge is a strand stretched between two supported ends. An overhang projects beyond the layer below. Supports are temporary structures the slicer can build underneath. A seam is where successive perimeter loops start or finish. Move it away from a sliding edge if a small raised line interferes with the fit.

## next | Which beginner 3D printing projects build on these skills?

The [beginner project collection](/blog/3d-printing-projects-for-beginners) includes ideas for practicing individual features. Change the most annoying thing about the first tray. A finger scoop may be more useful than a bigger tray. Keep the base fixed while you change the scoop and compare both parts with the same handful of screws. A repeatable little improvement is a good introduction to [parametric design](/blog/text-to-cad). If you offer [custom trays on demand](/blog/print-on-demand-3d-printing), check how many compartments still fit at the smallest width.

If you are planning a [cyberdeck](/blog/cyberdeck), use the [hardware prototyping guide](/guides/prompt-to-hardware-prototype) to plan a keyboard mockup before printing a whole shell. For a more demanding project, browse the [additive manufacturing library](/additive-manufacturing). The [BoxTurtle repository](/projects/armoredturtle--boxturtle) shows how printed parts become components of a larger mechanism. Read its assembly material before choosing an individual part to study. You can practice interpreting the files without committing to an entire machine.

## faq | Frequently asked questions

? Is 3D printing easy for beginners? | A small flat part and a known printer profile make it easier to isolate mistakes. Check the first layer before committing to a long job. Moving joints and tightly fitted parts take more testing.
? What equipment do I need to start 3D printing? | For filament printing, arrange access to a set-up printer, compatible material, a model and a slicer with the right profile. Follow the maker’s safety and ventilation instructions for that machine and material.
? Do I need a 3D printer to learn slicing? | No. Install a slicer, select the intended machine and inspect the layer preview. A physical print is still necessary to confirm fit and finish.
? Is a smaller layer height always better? | No. It changes the vertical sampling of the model. It cannot restore a missing feature or correct an incompatible machine profile.
? Should I use supports on every print? | Inspect the unsupported regions first. A different orientation or a small redesign may avoid supports on a surface that needs to fit.
? What filament should I use for an electronics case? | PLA is convenient for checking fit on a desk. For a working case, measure the temperature near the hottest mounting point and compare it with the filament maker’s heat resistance data before choosing a material.
? Can I print somebody else’s G-code? | Generate instructions from the original model for your own machine and material. Do not run unfamiliar machine instructions solely because the model looks suitable.`
