export default `PCB design for manufacturing (DFM) starts with the factory process you plan to buy. A board can pass every check with a connector backwards or no drill file.

! Run [electrical and layout checks](/glossary/erc-drc) on the editable project.
! Inspect plotted layers and drills in a separate viewer.
! Review [manufacturing and assembly risks](/glossary/dfm-dfa) with the shop on the real order settings.

## setup | Pick a process before setting the rules

In the [prompt-to-hardware workflow](/guides/prompt-to-hardware-prototype), freeze the outline and record layers, copper weight, thickness, finish and drills. Copy the [factory limits](@limits) into the board rules; a clearance that works on thin copper can fail on heavier copper.

Convert units with the [mm to mil converter](/tools/mm-to-mil-converter). Size power paths and pad necks with the [trace width calculator](/tools/pcb-trace-width-calculator) so they don’t run hot.

## checks | PCB DFM checklist by file

| Check | Inspect | Stop the release when |
| ERC on schematic | Power drivers, pin types, junctions, unused pins | A supply has no source or an input floats |
| DRC on layout | Copper spacing, trace width, annular rings, drill-to-copper, edge clearance | A hole clips a plane or a pad loses its ring |
| DFM on plots | Outline, slots, mask slivers, paste openings, silkscreen on pads | Mask webs vanish or ink covers a contact |
| DFA on assembly | Courtyards, part height, polarity marks, fiducials | A nozzle can’t reach a part or the preview flips pin one |

In [KiCad](@kicad), find each power warning’s real source before adding a power flag. A no-connect marker is not a pull-up. Refill zones before the final DRC and chase unconnected nets separately.

## thermal | Why a resistor can stand on end

If one pad of a small resistor sits on a big copper pour and the other on a thin trace, one end wets first in reflow and the part stands up. That is tombstoning. Balance both ends, ask the assembler about thermal relief and inspect the first article under magnification.

## automation | Which automated DFM checks belong in CI?

| Tool | Best input | What to review |
| [KiCad CLI](@cli) and [KiBot](@kibot) | Versioned schematic and PCB | ERC and DRC reports, fabrication outputs |
| [JLCDFM](/software/jlcdfm) | Supported board or fab files | JLCPCB process issues for the chosen service |
| [NextPCB HQDFM](https://www.nextpcb.com/free-online-gerber-viewer.html) | Gerber archive | Layer mapping and reported fabrication risks |
| [Sierra Circuits Better DFM](https://www.protoexpress.com/tools/pcb-dfm-tool/) | Fabrication files | Feature violations and process assumptions |
| [atopile](https://docs.atopile.io/) and [tscircuit](https://docs.tscircuit.com/) | Circuit source | Build errors, constraints, connectivity tests |

In GitHub Actions, pin KiCad and KiBot versions, include the project libraries and make ERC and DRC fail on violations. Save reports even on failure.

Build release files from the passing commit and diff the manifest against the last release. Log who accepted each exception and why. Keep proprietary files out of public artifacts, and get approval before uploading them to a web checker.

## plots | Read the order as the factory will

Open only the [Gerber package](@gerber) and drills in a fresh viewer. Show only the outline and holes to check size, slots and mounting holes. Then add layers one at a time and compare the bottom with a labeled drawing. No Gerber checker knows which way a cable should face.

Match the [approved BOM](/guides/electronics-bom-and-component-sourcing) to the [placement file](@place) and explain every missing reference. Check pin one on the supplier preview and fiducials with the panel owner, again after each factory edit. Archive the accepted preview with the [manufacturing package](/guides/prototype-to-manufacturing) and note the [validation stage](/guides/evt-dvt-pvt).

## faq | Frequently asked questions

? Can AI DFM approve a board? | No. An agent can group warnings and compare reports, but an engineer decides whether a fix keeps the circuit working and fits the process.
? Does a clean DRC guarantee assembly? | No. A wrong footprint can pass every spacing rule and still not fit the part.
? When should I repeat the checks? | After any layout, stackup, footprint, variant or supplier change, and once more on the final exports before you order.`
