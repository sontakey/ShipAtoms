export default `For a JLCPCB order, prepare Gerber layers and drill files from one reviewed revision. Compare the quote preview with the original board outline. If you need assembly, reconcile each fitted component in the parts list with its position and orientation in the placement file before payment.

! For [standard 1 oz copper on one or two layers](@limits), JLCPCB lists minimum track width and spacing of 0.10 mm each. Other configurations have different limits.
! [JLCPCB’s placement specification](@place) uses millimeters for the center coordinates and degrees for rotation. Positive rotation is counterclockwise.

## scope | Should my JLCPCB order include assembly?

For the checkout steps, use [JLCPCB’s official ordering guide](@buy). Before opening a quote, decide what you want to find in the box. A bare board gives you the fabricated circuit board. You provide and fit the components. An assembly order asks the factory to fit selected parts as well. It needs enough information to buy or identify those parts and place them correctly.

If your immediate question is whether mounting holes line up with the case, an unpopulated board might answer it. If your question is whether a cable fits beside a tall connector, the bare outline alone misses the important detail. Mock up the connector body or include the physical part in your fit test.

[JLCPCB’s assembly overview](@jprod) describes supplier sourcing and consigned parts. Confirm the route for the specific components you intend to fit. A sourcing option in the interface does not guarantee stock for a particular manufacturer code. For a first exercise, work through the following checks locally. You can stop before leaving your computer.

| Deliverable | Bare board | Factory assembly |
| Copper, mask, legend and outline plots | Check all intended layers | Same board revision |
| Drilling data | Check hole positions and plating intent | Same board revision |
| Bill of materials | Keep for your own build | Match every fitted part to a purchasing decision |
| Component placement list | Keep if useful for reference | Verify position, side and rotation for the assembly scope |

## release | How do I prepare Gerber files for JLCPCB?

Check [JLCPCB’s Gerber preparation guide](@gerber). Save the board revision and run your layout checks with the intended fabrication rules. If an assistant changed the board, [check its KiCad MCP edits independently](/blog/kicad-mcp#checks). In KiCad, follow the [plot and drill instructions](@kicad). Create an empty directory for the release. Export each intended copper layer, the outline and the applicable mask and legend layers. Generate the drill files from the same board. If you use another editor, follow its exporter documentation for that version.

A [Gerber file](/glossary/gerbers) describes an image for a manufacturing layer. Your CAD project contains additional information that a plot may leave behind. Keep the original project in your archive. Give the manufacturer a deliberately assembled fabrication package, without earlier exports or unrelated drafts.

Read [JLCPCB’s ordering instructions](@instructions) before relying on a note in the ZIP. The company says that if both native PCB files and Gerbers appear in the archive it follows the Gerbers. It also warns that attached descriptions and other documents can be disregarded. Fix the manufacturing data itself and verify any special handling through the applicable ordering option. For [agent-prepared manufacturing files](/blog/ai-agents-for-hardware-design#handoff), tie approval to the exact archive the reviewer opened.

Open the exported package in a separate viewer. Hide the copper and inspect the outline first. Can you see the intended internal cutouts? Turn on the drill data. Do the mounting holes align with the outline? Add one copper layer at a time and inspect the smallest pads. Check the mask openings around connector pads. Finally read the legend from the side where it should appear.

Choose a couple of known distances on opposite ends of the design. The overall width and the spacing between two mounting holes make a better pair than two nearby pad widths. Compare each to the source drawing. Record the units next to the measurements. A recognizable picture does not prove scale.

## quote | Which options matter on the JLCPCB quote page?

The [current ordering guide](@buy) starts with an account and the quotation page. For an authorized design, the relevant controls are Instant Quote, Add your Gerber file and Gerber Viewer. An upload sends a copy outside your workspace. Get permission before uploading client or employer files, even for a price check.

JLCPCB reports that it analyzes the board dimensions and layers. Compare the detected values with your release note. If you expected a small adapter and the viewer shows a much larger rectangle, look for an extra outline or stray geometry. Correct the export instead of changing an order field just to make the numbers look familiar.

Read the selected thickness, copper weight and finish against your design requirements. A thickness change can affect the slot in a printed case. Copper weight affects which manufacturing rules apply. The [fab capabilities matrix](/charts/pcb-fab-capabilities-matrix) and [local estimator](/tools/fab-estimator) help you check the narrowest trace and gap. They cannot inspect your files or approve every feature.

Count boards in the submitted outline. If the design is already panelized, distinguish a panel from a finished board when comparing quantities. Write down the intended number of finished pieces and verify the interpretation before comparing totals. Check the vendor’s panel rules for your configuration rather than assuming a panel is interchangeable with a single design.

## bom | What belongs in the bill of materials?

For assembly, use the [vendor BOM specification](@bom) as a checklist. It calls for Comment, Designator and Footprint information. Give the reviewer enough detail to distinguish two parts with the same nominal value. Include the exact [manufacturer part number](/glossary/mpn) where the design depends on a particular component.

Imagine two capacitors with the same value and package but different voltage ratings. Grouping them by value alone can erase a deliberate engineering choice. Group parts only when a single approved purchasing decision applies to every listed designator. Keep any accepted substitute and its justification with the revision.

JLCPCB also warns that designators are converted to uppercase. A design that distinguishes r1 from R1 has a collision when those rows are normalized. Check for duplicates after normalizing case and trimming whitespace. Fix collisions at the source and regenerate the outputs so the board markings remain useful to a technician.

## cpl | Why does the placement file disagree with my BOM?

A [component placement list](/glossary/cpl-pick-and-place) describes where parts go. According to the [JLCPCB file guide](@place), each entry needs a designator, center coordinates, board side and rotation. A parts list may combine many identical resistors in a single line. The placement file still needs to distinguish their locations.

Try a paper reconciliation. Suppose your BOM groups R1, R2 and R3. The placement file lists R1, R3 and R4. Both counts are three. The difference is R2 on one side and R4 on the other. A count check passes while a set comparison catches both errors.

Expand grouped designators before comparing. Check for duplicates before turning the lists into sets. Remove deliberately unfitted parts consistently and record any hand-installed components separately. The goal is agreement within the work you assigned to the factory. Keep a reason beside every exception.

Inspect the [assembly preview](@jprod) with the original part drawings open. Start with components that look similar after rotation, such as a small polarized package. Find its physical orientation mark, then locate the corresponding pad on the original board. Check a bottom-side component from the appropriate view. A numeric rotation that looks familiar may still produce the wrong placement.

## release-check | What should I check before payment?

Open the saved line item again. Compare the file revision, selected options and quantity with the release note. For assembly, check component substitutions and parts marked unavailable. If you change a footprint, regenerate the entire package and repeat the comparison. Do not keep a convenient old placement file.

Compare the actual delivered cost for your destination, including the quoted shipping option and any charges you will bear. Keep fabrication time distinct from transit. If a custom case ships separately, check [who inspects the printed order](/blog/print-on-demand-3d-printing#supplier) before promising a date for the complete kit. The [JLCPCB and PCBWay comparison](/compare/jlcpcb-vs-pcbway) gives you a second set of questions if a different process matters more than the initial quote.

To compare offers, freeze the file revision and the assembly list. Copy the same order quantity and shipping destination into your comparison notes. Check whether either proposal covers bare boards only. A missing assembly line can look like a large saving until you include the parts and the time to fit them.

Save a dated copy of the reviewed choices and the package identifier. Ask the person responsible for the design to approve those exact files. Stop if a preview is unexplained or a substitution has no owner. A quote can wait while you fix a file. Once the wrong connector has been fitted, the repair is a physical job.

## faq | Frequently asked questions

? How long does it take for JLCPCB to deliver? | Check the build window and the shipping estimate for your destination separately. Allow for file review and any questions about parts. An advertised fabrication time alone is not a delivery date.
? Is JLCPCB cheaper than PCBWay? | There is no single winner for every job. Compare the same files, quantity, component list and delivery address, including shipping and any charges excluded from the board price.
? Can I order a bare PCB without a BOM? | A bare-board order uses fabrication data. Prepare a BOM and placement data when you want the factory to fit components.
? Does JLCPCB accept a CSV placement file? | JLCPCB lists CSV, XLS and XLSX as recommended formats. Check the column contents and units as well as the extension.
? What if the preview shows the wrong board size? | Compare the outline and units in your local viewer with the source drawing. Regenerate and review the package before proceeding.
? How much is a PCB from JLCPCB? | Get the current quote for the exact board options, quantity and destination. Assembly, components and shipping can change the total. There is no fixed price in this walkthrough.`

