export default `Print-on-demand 3D printing means making a part when an order arrives. For custom 3D printing, decide which measurements a buyer can change, which interfaces stay fixed and which combinations you have tested. Send the printer only orders you can inspect, reproduce and replace.

! [OpenSCAD’s language reference](@scad) includes assertions, so the model can reject a combination of inputs before you export it.
! [Slant 3D’s quoting tool](@slant) lists prices for 1, 100 and 1,000 units of an uploaded part. A hundred different files call for a separate conversation about pricing.

## envelope | What counts as a valid order?

Suppose you sell a pencil tray with removable dividers. A customer measures a desk drawer and chooses how many compartments to put across it. You’d like the checkout page to show exactly what will arrive. The awkward order is the narrowest drawer with the most compartments. Each answer looks reasonable on its own.

[Greg Isenberg’s example of a shelf made to order](@greg) raises a good question for anyone selling a customizable file. Where does a routine purchase turn into a new design job? Your valid order envelope is the set of sizes, materials and printing methods you’ve tested together. Offer a quote for anything outside it.

Look at the [Gridfinity bin generator](@grid) in OpenSCAD. A family of bins can share a mating base while the storage above it varies. For the hypothetical tray, give customers control over the outside fit and compartment count. Keep the divider foot and the groove it slides into under your control. Every spare divider relies on that decision.

[Shopify](@shopify) lets you sell combinations of options as product variants. If you’ve tested two tray widths in three colors, you can list those six choices. A buyer who enters a width of 217 mm is asking a different question. Can you make a new size that still holds all their pens? Answer that before taking payment.

## arithmetic | Why two acceptable answers can make a bad tray

Here’s a hypothetical calculation in millimeters. Offer drawers with inside widths from 180 to 300 and three to six equal compartments. Allow 2 mm total for the gap around the tray. Use two outside walls of 3 mm each and a 2 mm divider between neighboring compartments. Promise at least 35 mm of clear width in each compartment.

Six compartments need five dividers. In a 220 mm drawer, subtract 2 mm for the gap, 6 mm for the walls and 10 mm for the dividers. That leaves 202 mm to split six ways, or about 33.7 mm each. Allow extra room for differences between the drawing and the finished print.

| Drawer inside width | Compartments | Width on paper | Decision before tolerances |
| 220 mm | 5 | 40.8 mm | Candidate for fit review |
| 220 mm | 6 | 33.7 mm | Offer five compartments |
| 228 mm | 6 | 35.0 mm | No room for print variation |
| 240 mm | 6 | 37.0 mm | Candidate for fit review |

With six compartments the nominal minimum drawer width is 228 mm. If your measured worst case takes another 0.5 mm out of each compartment, budget 3 mm more across the tray. The threshold moves to 231 mm under that assumption. Separately check the largest outside tray against the narrowest actual drawer. Those checks protect different promises.

Show the consequence on the order page in the customer’s language. “Six spaces would each be about 34 mm wide. Choose five for about 41 mm each.” Let the buyer make that choice. Someone who needs six spaces may prefer a different tray altogether.

## measurements | What should the buyer measure?

Ask for the narrowest usable width along the path the tray takes into the drawer. Illustrate it with a ruler passing between the rails. Ask how deep the drawer is and how much space remains above the pens when it closes. A photo of the obstruction helps when a screw head sticks out halfway down. Provide a unit selector beside each measurement and echo the converted dimensions on the drawing.

Store the original entry alongside the conversion. If the buyer types 22 into a millimeter field, show the tiny tray in context and ask them to check the units. If the drawer is narrower at the back than the front, ask a person to review both measurements.

For the first version, make one divider and a short section of groove. Check insertion, removal and side play after cooling. Then print a complete tray at the widest setting and try it over the full depth of the drawer. The short sample tells you little about a long edge lifting. The [first print guide](/blog/3d-printing-for-beginners) explains how to read the slicer preview, and the [enclosure fit guide](/blog/3d-printed-enclosure) shows how to check an insertion path.

## supplier | Home printer, print farm or industrial service?

Choose a supplier by imagining the support email that arrives on Monday. “The divider won’t go in.” Who has the part, the machine settings and an hour to investigate?

| Production route | What you can ask for | Who handles a tight groove? |
| Your own printer | Keep the job file, sample and machine log | You measure the part and rerun the job |
| Print farm | Agree on an orientation, sample check and remake terms | The farm checks its process against the agreement. You check the design |
| Industrial service | Specify process, drawing limits and inspection evidence in the quote | Compare the delivered dimensions with the accepted drawing before assigning a remake |

On a home printer, inspect the groove layer by layer in [PrusaSlicer](@prrepo). If you use [Bambu Lab’s Bambu Studio](@bambu), check the settings for individual objects as well as the whole print. Two identical-looking dividers on one build plate can have different settings. Save the project that produced the sample you approved.

Before sending a batch to a farm such as [Slant 3D](@slant), ask how the packer will tell a 217 mm tray from a 220 mm tray once both are off the printer. Put the job number on the bag and agree on who checks it against the shipping label.

When comparing services, start with one process. [JLC3DP](@jlc3dp) lists nylon parts made by selective laser sintering, where a laser fuses powder into a solid. [PCBWay](@pcbprinting) and [Protolabs](@protolabs) also offer that process. Ask each shop to quote the same nylon grade, surface finish and groove measurement. A quote for a resin tray answers a different question.

Agree on how the shop will check the groove. If the part meets the drawing but the divider still sticks, who pays for the revised design and the second print? The buyer should have one place to ask for help.

## release | When can an order go straight to production?

Start with an approval queue. At the Bits stage, save the measurements, normalized units and version of the [editable model](/blog/text-to-cad). Generate the solid and a dimensioned view. At the design for manufacturing gate (DFM Gate), repeat the width calculation independently of the model. Reopen the export, count the compartments and measure the narrowest one. Flag a missing drawing, an unexpected file scale or any change to the divider interface.

Have a person review first orders at a boundary and every change of supplier, material or orientation. An [agent that prepares the job](/blog/ai-agents-for-hardware-design) can assemble the packet. Keep permission to share the file and spend money separate. The same distinction matters when [reviewing a board order](/blog/how-to-order-pcb-from-jlcpcb).

At the Atoms stage, send the approved file to the selected shop. Keep a copy of that file with the job number, material, print settings, inspection readings and packing record. Keep addresses out of the model filename. A [replacement divider](/blog/3d-printed-replacement-parts) should be easy to match from a job number alone.

## repeats | Try a reorder after changing the default

Run a rehearsal before you automate checkout. Save a tray with five compartments. Change the default wall thickness in a working copy. Now ask someone else to supply a spare divider and regenerate the old tray using just the order record. Compare the groove section and outside dimensions with the approved export. If the groove moved, find the setting that changed and save its original value with the order.

Keep two buttons for returning buyers. “Make this again” retrieves the approved version and checks that its process is still available. “Change my measurements” starts a fresh review. That small distinction is where [a first custom build](/blog/what-is-vibe-manufacturing) becomes [a product you can support](/blog/ai-hardware-startup-after-cheap-design).

## faq | Frequently asked questions

? Can I offer print-on-demand 3D printing without a printer? | Yes. Arrange sample approval, inspection and remake terms with a shop. Keep a representative part and a way to check the dimensions you promise.
? Can customers upload their own STL files? | Treat an unfamiliar file as a separate quoting job. Confirm rights, scale, intended use and the features that need inspection before accepting it.
? Should every order need manual approval? | Start there. Automate a repeat only when the inputs, geometry, process and inspection route match a qualified combination. Keep exceptions on hold.
? What if the buyer measures incorrectly? | Show a dimensioned preview before production and publish a correction policy. Keep the confirmed dimensions so support can distinguish a measurement mistake from a manufacturing error.`
