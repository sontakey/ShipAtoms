export default `For a first electronics enclosure, get a filament printer and a small roll of PLA. Filament printing (FDM) lays down melted plastic. Resin printing hardens liquid resin with light, and every part needs washing and curing. Here is how to 3D print that first case.

! [Prusa’s first-print guide for PrusaSlicer 2.9](@slicer) suggests 0.15 or 0.2 mm layers to start. Use a compatible profile for your actual machine and nozzle.
! The [Protolabs Network guide](@fit) lists desktop FDM prototyping accuracy as ±0.5% with a ±0.5 mm lower limit. This is a process reference, not a guarantee for your part.

## choose | 3D printing for beginners with FDM or resin

For a sensor box, what matters is how fast you can change one dimension and print again. With FDM you can print one wall as a strip and test the cable before the rest is designed.

Resin suits tiny details, like raised markings on a model control panel. It adds uncured material, washing, post-curing and waste. Read the resin safety data sheet for protective gear and ventilation. Keep contaminated tools separate and never pour resin or wash liquid down a drain. Otherwise, order detailed parts from a service.

Measure your largest part before comparing machines. The [Bambu Lab A1 mini](https://bambulab.com/en/a1-mini/tech-specs) builds 180 × 180 × 180 mm. The [Original Prusa MK4S](https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer-5/) builds 250 × 210 × 220 mm. Both are open frame. A 200 mm panel fits the MK4S long axis. On the smaller bed, try it diagonally, border included.

Leave room for the bed and spool to move. Use a stable surface with ventilation that suits the material. Keep children and pets away from hot and moving parts.

## cost | How much does it cost to start 3D printing?

Plan on $200 to $400 for an entry filament printer, $20 to $30 per kilogram of PLA and $20 to $40 for measuring and cleanup tools (US dollars, planning figures).

At $24 per kilogram, an 80 g box costs $1.92 in plastic. Add an 8 g test wall and two 25 g lids, and 138 g costs $3.31. Use the slicer's figure, supports included.

Setup and a first sample take an evening. A test strip takes 15 to 40 minutes, a two-piece case several hours.

For one finished box, get a [print-on-demand quote](/blog/print-on-demand-3d-printing). If a delivered part costs $25 and a home copy $5, a $300 printer pays off after 15 good copies. A home printer helps most while you are still changing the design.

## setup | How do you set up a filament printer and choose a material?

Follow the unpacking guide. Remove the shipping restraints, seat the build plate and check the spool feeds freely. Run the self-test and calibration. Load filament with the printer's routine and wait for a steady strand.

PLA is fine for a desk tray. For a working case, ask where it will spend its hottest hour, like a sunny car or an outdoor wall. The [Prusa material guide](https://help.prusa3d.com/materials) compares temperatures and enclosure needs. The bed settings below are examples. Use your filament's profile.

| Material | Example bed temperature | Typical setup and use |
| PLA | 60 °C | Open printer. Indoor fit checks and rigid trays. |
| PETG | 85 °C | Open printer, tougher brackets. Check the plate: PETG can bond very strongly. |
| ABS | 100 °C | Enclosure stops corners lifting on large housings. Plan for emissions control. |
| ASA | 105 °C | Enclosure and ventilation. Outdoor parts that need sunlight resistance. |
| TPU | 50 °C | Short, well-supported feed path. Flexible feet and bumpers. |

The nozzle has its own, much hotter setting. An enclosure blocks drafts but doesn't remove fumes. If your printer can't hold the conditions, pick another material or outsource the part.

Start with a 0.4 mm nozzle. A 0.2 mm nozzle prints finer lettering, and a 0.6 mm nozzle suits big panels. Change the nozzle profile too, then recheck the preview for vanished ribs.

## start | How do I 3D print my first part?

Print a shallow open tray for spare screws. Even a failed one shows you the flat bottom, the walls and any warped corners. Skip moving parts, steep roofs and lettering on the bottom.

For a downloaded model, read the license and notes, and work on a copy.

Decide what this print should answer, such as whether it fits the shelf.

## files | What is the difference between STL, a slicer project and G-code?

An STL is a mesh of the shape. The slicer is the 3D printing software that turns it into toolpaths for one machine and material. The G-code it exports suits that setup only. [PrusaSlicer’s first-print guide](@slicer) shows the steps.

If a friend sends a print file, ask for the model and slice it yourself. Inspect any G-code you didn't make, especially its startup actions.

| What you have | Where to inspect it | Question to answer |
| Original model | CAD editor or model viewer | Is the opening the right size? |
| Slicer project | Printer, material and print settings | Does it match your printer? |
| Layer preview | Travel and extrusion paths | Where does each wall and bridge start? |
| Cooled part | Flat surface and the mating part | Does it do the job? |

If a desk tray fills the whole virtual bed, the units are wrong. Fix them rather than dragging a corner until it looks right.

## workflow | How does an FDM printer turn a CAD drawing into a finished part?

1. In CAD such as [FreeCAD](@freecad), draw a rectangle, extrude it and hollow it. Keep the editable file.

2. Export STL or 3MF. STL has no standard unit. 3MF carries units and several objects, and can hold a whole slicer project, so check its settings.

3. Import into a slicer that supports your printer. PrusaSlicer matches the Prusa examples. [Bambu Studio](@bambu) puts a case and lid on separate plates. [OrcaSlicer](https://github.com/OrcaSlicer/OrcaSlicer) has calibration models for issues like flow.

4. Slice, inspect the paths and export G-code. Send it to the printer and confirm the filename and plate.

5. Watch the first outline and floor. Stop a loose print before plastic piles up around the hot end.

6. Let the plate cool. Wear eye protection to remove supports and cut away from your hands. Test the fit before sanding.

To model in a browser, open an example in [open3dbuilds](/software/open3dbuilds--open3dbuilds), pick your printer under Build it and export 3MF or STL. No AI key needed. Still check the layers in your slicer.

## profile | How do you choose a nozzle profile and layer height?

On a shared printer, use the operator's profile and confirm the nozzle and spool. Layer height is the vertical step between slices. Finer layers won't fix a tight horizontal fit, so measure which direction is off.

The [modeling guide from Prusa](@pfit) pairs a 0.4 mm nozzle with a 0.45 mm extrusion width on an MK3S in PrusaSlicer. Nozzle size times wall count is not your wall thickness.

Place the tray open side up. Check underneath that the base sits flat, not on a corner. It should need few or no supports.

## preview | What should I look for in the layer preview?

On the first layer, look for the full tray outline. A small patch means a bad orientation or a bump on the underside.

Move up until the cavity opens and count the wall paths. If a wall vanishes, check its thickness and profile. Bed temperature can't add a missing path.

At the rim, a gentle slope needs less support than a sudden shelf. [Prusa’s orientation guidance](@pfit) covers overhangs and designing around supports.

## layer | Why is my first layer rough or coming loose?

In [Prusa’s i3 calibration examples](@print), spaced round lines mean the nozzle is too high. Squashed, ridged lines mean too low. You want joined, flat lines. Use your own printer's calibration routine, and never copy another machine's offset.

If one corner fails, note where the tray sits and follow the maker's leveling steps. If a print comes loose, stop it from the controls and wait until it's safe. Change one thing at a time. With [AI print monitoring tools](/collections/ai-3d-printing), stay nearby and check alerts against the bed.

Print the sample file that came with the machine. If it fails in the same spot, fix setup. If it works, look at the design.

## measure | How accurate should my first 3D print be?

Let the part cool. Check it doesn't rock, then measure width at base and rim on both axes. Note where you measured.

The [3D printing tolerance chart](/charts/3d-print-tolerance-chart) explains the math. For a 40 mm feature, 0.5% is 0.2 mm, below the lower limit, so the band is ±0.5 mm. It won't say which way a hole shifts.

For a sliding fit, print just the mating edge with the final orientation and wall settings. Label the revision and test it on the real shelf. For [a replacement part](/blog/3d-printed-replacement-parts#clearance), also test the loosest edge you plan to support.

## case | How do you design a Raspberry Pi enclosure that fits?

Use the tray as the base of a [3D-printed electronics enclosure](/blog/3d-printed-enclosure). Measure every hole center on the unpowered board from the same two edges, so errors don't add up. Check it against [Raspberry Pi’s mechanical documentation](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#mechanical-drawings).

Add posts under the fixing holes, with room below the tallest solder joint. Above, allow for any cooler, header plug and cable bend. In a [Raspberry Pi case](/blog/3d-printed-raspberry-pi-case), draw the memory card half out so no wall traps it.

Print a test strip for the plug. For a 12.0 mm plug body, try these widths, with tall openings:

~~~
Plug body width       12.0 mm
Opening A             12.4 mm   0.2 mm per side
Opening B             12.8 mm   0.4 mm per side
Opening C             13.2 mm   0.6 mm per side
~~~

Print it in the final orientation and wall thickness, since a thick wall can stop a tapered plug. Test a second, bulkier cable. Keep the smallest opening where both seat fully.

> If a cable works only while you hold it at an angle, remove the board from the case and try it again. A millimeter of plastic around a recessed socket can look remarkably like an intermittent electrical fault.

A [snap-fit latch](/guides/snap-fit-3d-printing) suits a lid you open by hand. Long, thin arms bend more easily. Round the root and leave room to release the hook. Study the [snap-fit design examples](@snap), print one latch, cycle it and check for whitening or cracks.

For frequent opening, a [heat-set insert](/glossary/heat-set-insert) gives the screw a metal thread. Match the [insert dimensions](/charts/heat-set-insert-dimensions) to the [supplier drawing](@insert). M3 names the thread only, and sizes vary. Practice pressing one in square on a spare post, away from electronics.

Check the screw clamps the lid before bottoming out. If a post splits, fix the pilot hole or wall. Fit the board last. With the lid on, run the real workload and compare temperatures with the open case. Fix airflow if it throttles.

## fixes | How do you fix common 3D printing mistakes?

| What you see | What to check on the next print |
| The lid catches only at the bottom edge. | Measure the flared first layers. After checking calibration, bevel the bed-side edge. |
| Fine strings cross the port openings. | Check the spool's drying instructions and material profile before changing retraction. |
| The roof of a socket opening sags. | Preview the span. Slope the top corners inward to shorten the bridge. |
| A screw post breaks away from the floor. | Add a rounded transition or a rib at its base. |
| A large lid curls while a small sample stays flat. | Check for drafts and uneven contact. A brim (thin border) holds the edges. |

## terms | What do common 3D printing terms mean?

Perimeters trace each layer's edges. Infill fills the inside. A thin post is mostly perimeters, so more infill won't help it.

A bridge spans two supports. An overhang sticks out past the layer below. Supports are temporary props. A seam is where each loop starts. Move it off sliding edges.

## next | Which beginner 3D printing projects build on these skills?

Use the [beginner project collection](/blog/3d-printing-projects-for-beginners) to practice one feature at a time. Fix the most annoying thing about your tray, like adding a finger scoop. That leads into [parametric design](/blog/text-to-cad). If you sell [custom trays on demand](/blog/print-on-demand-3d-printing), check how many compartments fit at the smallest width.

For a [cyberdeck](/blog/cyberdeck), use the [hardware prototyping guide](/guides/prompt-to-hardware-prototype) to mock up the keyboard first. For bigger projects, see the [additive manufacturing library](/additive-manufacturing). The [BoxTurtle repository](/projects/armoredturtle--boxturtle) shows printed parts inside a larger mechanism.

## faq | Frequently asked questions

? Is 3D printing easy for beginners? | Yes, with a small flat part and a known profile. Check the first layer before a long job, and expect more testing for moving or tight parts.
? What equipment do I need to start 3D printing? | A set-up filament printer, compatible material, a model and a slicer with the right profile. Follow the maker's safety and ventilation instructions.
? Do I need a 3D printer to learn slicing? | No. Install a slicer and study the layer preview, but only a real print confirms fit.
? Is a smaller layer height always better? | No. It only changes the vertical steps and can't fix a missing feature or a wrong profile.
? Should I use supports on every print? | No. A new orientation or small redesign often removes them.
? What filament should I use for an electronics case? | PLA for desk fit checks. For a working case, compare the hottest mounting point's temperature with the filament's heat resistance data.
? Can I print somebody else’s G-code? | Slice the original model for your own printer and material instead. Don't run unfamiliar G-code just because the model looks right.`
