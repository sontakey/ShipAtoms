export default `PCB design for manufacturing (DFM) starts with the factory process you intend to buy. A schematic can pass its electrical checks while a connector faces the wrong way. A board can pass layout checks while its exported drill file is missing.

! Run [electrical and layout checks](/glossary/erc-drc) on the editable project.
! Inspect the plotted layers and drill files in an independent viewer.
! Review [manufacturing and assembly risks](/glossary/dfm-dfa) with the shop using the actual order settings.

## setup | Pick a process before setting the rules

In the [prompt-to-hardware workflow](/guides/prompt-to-hardware-prototype), freeze the mechanical outline first. Record layer count, copper weight, board thickness, finish and drill options. Copy the relevant [factory limits](@limits) into the board constraints. Keep the rule set beside the source. A clearance available on thin copper may disappear when you change the copper weight.

Use the [mm to mil converter](/tools/mm-to-mil-converter) when the shop and editor use different units. Size power paths with the [trace width calculator](/tools/pcb-trace-width-calculator) and check narrow necks at pads. A trace that can be etched may still run too hot.

## checks | PCB DFM checklist by file

| Check | Inspect | Stop the release when |
| ERC on schematic | Power drivers, pin types, junctions, unused pins | A supply lacks a source or an input floats without a defined bias |
| DRC on layout | Copper spacing, trace width, annular rings, drill-to-copper and board edge clearance | A hole clips a plane or a pad loses its required ring |
| DFM on plots | Outline, slots, mask slivers, paste openings and silkscreen on pads | Mask webs disappear or ink obscures an exposed contact |
| DFA on assembly | Courtyards, component height, polarity markers and fiducials | A nozzle cannot reach a part or the placement preview reverses pin one |

In [KiCad](@kicad), trace each power warning to the actual source before adding a power flag. A no-connect marker records intent. It cannot provide a pull-up. Refill copper zones before the final design rule check and investigate unconnected nets separately.

## thermal | Why a resistor can stand on end

Imagine one pad of a small resistor connected directly to a large copper pour and the other fed by a thin trace. During reflow one end can wet first and lift the opposite end. This is tombstoning. Compare pad geometry, paste and copper on both ends. Ask the assembler whether thermal relief would improve balance without compromising the current path. Inspect the first article under magnification.

## automation | Which automated checks belong in CI?

| Tool | Best input | What to review |
| [KiCad CLI](@cli) and [KiBot](@kibot) | Versioned schematic and PCB | ERC and DRC reports, fabrication outputs |
| [JLCDFM](/software/jlcdfm) | Supported board or manufacturing files | JLCPCB process issues against the chosen service |
| [NextPCB HQDFM](https://www.nextpcb.com/free-online-gerber-viewer.html) | Gerber archive | Layer mapping and reported fabrication risks |
| [Sierra Circuits Better DFM](https://www.protoexpress.com/tools/pcb-dfm-tool/) | Fabrication files | Feature violations and process assumptions |
| [atopile](https://docs.atopile.io/) and [tscircuit](https://docs.tscircuit.com/) | Circuit source | Build errors, constraints and project-specific connectivity tests |

In GitHub Actions, pin the KiCad and KiBot versions and include the project libraries. Configure ERC and DRC preflights to fail on violations. Save reports even on failure. Generate release files from the passing commit and compare their manifest with the previous release. Record the owner and reason for each accepted exception. Keep proprietary files out of public artifacts and get approval before uploading them to a web checker.

## plots | Read the order as the factory will

Open only the [Gerber package](@gerber) and drills in a fresh viewer. Hide all but the outline and holes. Confirm the board dimensions, connector slots and mounting holes. Add copper, mask and silkscreen one layer at a time. Check the bottom view against a labeled drawing. A Gerber file checker cannot infer which end of a cable should face out.

Match the [approved BOM](/guides/electronics-bom-and-component-sourcing) to the [placement file](@place). Explain each missing reference as a deliberate omission or separate operation. Check pin one on the supplier preview and verify fiducial placement with the panel owner. Repeat after any factory edit. Archive the accepted preview with the [manufacturing package](/guides/prototype-to-manufacturing). Record which [validation stage](/guides/evt-dvt-pvt) the revision supports.

## faq | Frequently asked questions

? Can AI DFM approve a board? | An agent can group warnings and compare reports. An engineer still has to decide whether the proposed fix preserves electrical behavior and fits the chosen process.
? Does a clean DRC guarantee assembly? | No. It checks configured rules. A wrong footprint can satisfy every spacing rule and still reject the physical part.
? When should I repeat the checks? | Repeat after any layout, stackup, footprint, variant or supplier change. Reopen the final exports before placing the order.`
