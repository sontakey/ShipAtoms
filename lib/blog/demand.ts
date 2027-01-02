export default `Print-on-demand 3D printing means making a part when an order arrives. For custom 3D printing, decide which measurements a buyer can change, which interfaces stay fixed and which combinations you have tested. Print only orders you can inspect, reproduce and replace.

! [OpenSCAD’s language reference](@scad) includes assertions, so the model can reject a combination of inputs before you export it.
! [Slant 3D’s quoting tool](@slant) lists prices for 1, 100 and 1,000 units of an uploaded part. A hundred different files call for a separate conversation about pricing.

## envelope | What counts as a valid order?

Say you sell a pencil tray sized to the buyer’s drawer. The risky order is the narrowest drawer with the most compartments.

[Greg Isenberg’s example of a shelf made to order](@greg) raises the key question: when does a purchase become a design job? Sell only the sizes, materials and print methods you have tested together. Quote the rest.

The [Gridfinity bin generator](@grid) in OpenSCAD shows the pattern: a fixed mating base under varying storage. Let buyers set the tray width and compartment count. Keep the divider groove fixed so spares always fit.

[Shopify](@shopify) sells option combinations as variants, so two tested widths in three colors make six listings. A buyer who types 217 mm wants a new size. Check it before taking payment.

## arithmetic | Why two acceptable answers can make a bad tray

A made-up example in millimeters. Drawers run 180 to 300 wide, with three to six equal compartments. Allow a 2 mm total gap, two 3 mm outer walls and a 2 mm divider between compartments. Promise at least 35 mm of clear width per compartment.

Six compartments need five dividers. In a 220 mm drawer, subtract 2 mm of gap, 6 mm of walls and 10 mm of dividers. That leaves 202 mm, or about 33.7 mm per compartment, before print variation.

| Drawer inside width | Compartments | Width on paper | Decision before tolerances |
| 220 mm | 5 | 40.8 mm | Candidate for fit review |
| 220 mm | 6 | 33.7 mm | Offer five compartments |
| 228 mm | 6 | 35.0 mm | No room for print variation |
| 240 mm | 6 | 37.0 mm | Candidate for fit review |

Six compartments need 228 mm on paper. If prints lose 0.5 mm per compartment, add 3 mm and the minimum becomes 231 mm. Separately, check the largest outside tray against the narrowest drawer. Tell the buyer plainly: “Six spaces would each be about 34 mm wide. Choose five for about 41 mm each.”

## measurements | What should the buyer measure?

Ask for the narrowest width along the tray’s path, depth and clearance above the pens. Put a unit selector by each field and keep the raw entry. If someone types 22 into a millimeter field, show the tiny tray and ask them to check.

Test one divider in a short groove section after cooling, then a full tray at the widest setting to catch edge lifting. See the [first print guide](/blog/3d-printing-for-beginners) and the [enclosure fit guide](/blog/3d-printed-enclosure).

## supplier | Home printer, print farm or industrial service?

Pick a supplier by picturing Monday’s support email: “The divider won’t go in.” Who has the part, the settings and an hour to look?

| Production route | What you can ask for | Who handles a tight groove? |
| Your own printer | Keep the job file, sample and machine log | You measure the part and rerun the job |
| Print farm | Agree on an orientation, sample check and remake terms | The farm checks its process against the agreement. You check the design |
| Industrial service | Specify process, drawing limits and inspection evidence in the quote | Compare the delivered dimensions with the accepted drawing before assigning a remake |

At home, inspect the groove layer by layer in [PrusaSlicer](@prrepo), or check per-object settings in [Bambu Lab’s Bambu Studio](@bambu). Save the project behind your approved sample. At a farm like [Slant 3D](@slant), ask how the packer tells a 217 mm tray from a 220 mm one.

Compare services on one process. [JLC3DP](@jlc3dp), [PCBWay](@pcbprinting) and [Protolabs](@protolabs) all offer nylon by selective laser sintering, where a laser fuses powder into a solid. Quote the same grade and groove size everywhere. Agree who pays if a part meets the drawing but the divider still sticks.

## release | When can an order go straight to production?

Start with an approval queue. At the Bits stage, save the measurements, units and [editable model](/blog/text-to-cad) version. At the design for manufacturing gate (DFM Gate), redo the width math apart from the model, then measure the narrowest compartment in the export.

A person reviews boundary orders and any supplier or material change. An [agent that prepares the job](/blog/ai-agents-for-hardware-design) can build the packet, but sharing files and spending money stay separate permissions, as when [reviewing a board order](/blog/how-to-order-pcb-from-jlcpcb).

At the Atoms stage, send the approved file and keep it with the job number, settings and inspection readings. A [replacement divider](/blog/3d-printed-replacement-parts) should match from the job number alone.

## repeats | Try a reorder after changing the default

Before automating checkout, change a default wall thickness and regenerate an old order from its record. If the groove moved, save that setting with each order.

Give returning buyers two buttons: “Make this again” reuses the approved version, and “Change my measurements” starts a new review. That split is where [a first custom build](/blog/what-is-vibe-manufacturing) becomes [a product you can support](/blog/ai-hardware-startup-after-cheap-design).

## faq | Frequently asked questions

? Can I offer print-on-demand 3D printing without a printer? | Yes. Agree sample approval, inspection and remake terms with a shop, and keep a reference part to check the dimensions you promise.
? Can customers upload their own STL files? | Quote an unfamiliar file as a separate job. Confirm rights, scale, intended use and the features to inspect first.
? Should every order need manual approval? | Start there. Automate a repeat only when inputs, geometry, process and inspection match a tested combination, and hold exceptions.
? What if the buyer measures incorrectly? | Show a dimensioned preview before production and publish a correction policy. Keep the confirmed dimensions so support can tell a measuring mistake from a print error.`
