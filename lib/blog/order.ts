export default `To place a JLCPCB order, export Gerbers and drill files from one reviewed revision. Check the quote preview against your outline. For assembly, match each fitted part in the parts list to its position and rotation in the placement file before you pay.

! For [standard 1 oz copper on one or two layers](@limits), JLCPCB lists a minimum track width and spacing of 0.10 mm each. Other setups differ.
! [JLCPCB’s placement specification](@place) uses millimeters for center coordinates and degrees for rotation. Positive rotation is counterclockwise.

## scope | Should my JLCPCB order include assembly?

[JLCPCB’s official ordering guide](@buy) covers checkout. A bare board arrives empty and you fit the parts. An assembly order has the factory fit them, so it needs enough detail to buy and place each one.

A bare board shows whether the mounting holes match the case, not whether a cable clears a tall connector. Use the real part for that.

[JLCPCB’s assembly overview](@jprod) covers supplier sourcing and consigned parts. A sourcing option doesn't promise stock for a given manufacturer code, so confirm each part.

| Deliverable | Bare board | Factory assembly |
| Copper, mask, legend and outline plots | Check all intended layers | Same board revision |
| Drilling data | Check hole positions and plating | Same board revision |
| Bill of materials | Keep for your own build | Match every fitted part to a purchase |
| Component placement list | Keep for reference | Verify position, side and rotation |

## release | How do I prepare Gerber files for JLCPCB?

Follow [JLCPCB’s Gerber preparation guide](@gerber) and run your layout checks with the fab's rules. If an assistant changed the board, [check its KiCad MCP edits yourself](/blog/kicad-mcp#checks).

In KiCad, use the [plot and drill instructions](@kicad). Export copper, outline, mask and legend layers into an empty folder, then drill files from the same board. A [Gerber file](/glossary/gerbers) is an image of one layer, so archive the full project and send only the clean package.

Per [JLCPCB’s ordering instructions](@instructions), if a ZIP holds both native PCB files and Gerbers, JLCPCB follows the Gerbers and may ignore attached notes. Fix the data and use order options for special handling. For [agent-prepared files](/blog/ai-agents-for-hardware-design#handoff), approve the exact archive the reviewer opened.

Open the package in a separate viewer. Check the outline and cutouts, then the drills. Add copper one layer at a time, checking the smallest pads and connector mask openings.

Measure overall width and the gap between two mounting holes, and compare both with the drawing. Looking right doesn't prove scale.

## quote | Which options matter on the JLCPCB quote page?

The [current ordering guide](@buy) starts at the quote page: Instant Quote, Add your Gerber file and Gerber Viewer. Get permission before uploading client or employer files.

JLCPCB detects board size and layers. If a small adapter shows as a big rectangle, fix the stray outline in the export, not the order fields.

Check thickness, copper weight and finish. Thickness affects fit in a printed case, and copper weight sets the rules. The [fab capabilities matrix](/charts/pcb-fab-capabilities-matrix) and [local estimator](/tools/fab-estimator) check your narrowest trace and gap, not your files.

For a panelized design, write down how many finished boards you want, confirm how JLCPCB counts them, and check its panel rules.

## bom | What belongs in the bill of materials?

Use the [vendor BOM specification](@bom) as a checklist: Comment, Designator and Footprint. Add the exact [manufacturer part number](/glossary/mpn) where the design needs a specific part.

Two capacitors can match in value and package but differ in voltage rating. Group parts only when one purchase covers every designator. Record substitutes and why.

JLCPCB converts designators to uppercase, so r1 and R1 collide. Check for duplicates after fixing case and spaces, then fix them in the source and regenerate.

## cpl | Why does the placement file disagree with my BOM?

A [component placement list](/glossary/cpl-pick-and-place) says where parts go. The [JLCPCB file guide](@place) needs designator, center coordinates, side and rotation. A BOM can group resistors on one line, but the placement file lists each.

Say the BOM groups R1, R2 and R3, and the placement file lists R1, R3 and R4. A count check passes. A set comparison catches R2 and R4.

Expand groups, remove duplicates, then compare sets. Drop unfitted parts from both lists and note a reason for each exception.

Check the [assembly preview](@jprod) against the part drawings, starting with small polarized parts. Match each orientation mark to its pad, and view bottom-side parts from below.

## release-check | What should I check before payment?

Reopen the saved line item and compare revision, options and quantity with your release note. Check substitutions and unavailable parts. If you change a footprint, regenerate everything.

Compare the full delivered cost with shipping. Build time and transit are separate. If a printed case ships separately, check [who inspects the printed order](/blog/print-on-demand-3d-printing#supplier) before promising a date. See the [JLCPCB and PCBWay comparison](/compare/jlcpcb-vs-pcbway) if process matters more than price.

Compare quotes with the same revision, parts list, quantity and address. A bare-board quote looks cheap until you add parts and fitting time.

Save a dated record and the package ID, and have the design owner approve those files. Stop if a preview looks wrong or a substitution has no owner. A quote can wait; a wrong connector means rework.

## faq | Frequently asked questions

? How long does it take for JLCPCB to deliver? | Check build time and shipping to your address separately. Build time alone is not a delivery date.
? Is JLCPCB cheaper than PCBWay? | It depends on the job. Compare the same files, quantity, parts and address, with shipping.
? Can I order a bare PCB without a BOM? | Yes. Add a BOM and placement file only when you want parts fitted.
? Does JLCPCB accept a CSV placement file? | JLCPCB recommends CSV, XLS or XLSX. Check the columns and units too.
? What if the preview shows the wrong board size? | Compare the outline and units in your own viewer with the drawing, then regenerate.
? How much is a PCB from JLCPCB? | Get a current quote for your options, quantity and address. Assembly, parts and shipping change the total.`
