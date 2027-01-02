export default `To design your first PCB, draw the connections in a schematic, pick footprints that match the real parts and route the tracks. This KiCad exercise uses an unpowered adapter with two crossed pins, to show what the software catches and what you must test.

! The [KiCad 9 command reference](@cli) documents separate schematic ERC and PCB DRC commands. With the violations flag, exit status 5 means violations were found.
! The [JLCPCB capability table](@limits) lists 0.10 mm minimum width and spacing for standard 1- and 2-layer, 1 oz copper. This board stays well above that.

## brief | How do you design a PCB step by step?

Write the connections on paper. In [KiCad](@kicad), draw them as a schematic and give each symbol a footprint, the pad pattern for the real part. Then lay out, route, check and export the board. For a second check, [trace the saved nets with KiCad MCP](/blog/kicad-mcp).

The practice board has two connectors, J1 and J2, with four pins each. No power, no firmware. Number both from the component side and mark pin one.

It's a teaching design, not a tested board or real cable pinout. Keep it off live equipment.

| Net name | First contact | Only permitted partner |
| ALPHA | J1.1 | J2.1 |
| BRAVO | J1.2 | J2.3 |
| CHARLIE | J1.3 | J2.2 |
| DELTA | J1.4 | J2.4 |

The middle pair crosses on purpose. Straight-through wiring would let an assistant pass by guessing that equal numbers connect.

## prompt | How do I turn a wiring table into a useful prompt?

A [chat assistant such as ChatGPT](@chat) can draft the connection list. Keep your table where it can't edit it, like a test fixture.

> Draft a passive adapter using exactly the named contacts in my table. Return each net as a set of endpoints before drawing the schematic. Use the component-side view. Mark pin one on both connectors. Do not join any nets or add power. Leave footprint selection open until I provide a drawing. List anything that would prevent a release.

Ask for the endpoint list first. It's quick to check: every contact appears once, and each set holds only its pair.

If BRAVO comes back on J2.2 and CHARLIE on J2.3, ask for the smallest fix and reread the whole table. A fix can put one pad on both nets.

Background: the [prompt-to-PCB definition](/glossary/prompt-to-pcb) and the [prompt to PCB design guide](/guides/prompt-to-pcb).

## schematic | How do I check the schematic in KiCad?

Start a project with [KiCad's getting started tutorial](@kicad). Add two single-row, four-position connector symbols with passive pins, named J1 and J2. Check any assistant schematic's references and pin numbers first.

Label each net on both pins. Highlight a net and check its partner against your paper table, not the drawing.

Run ERC and read every finding. Investigate supply warnings; don't add symbols to hide them. See the [ERC and DRC reference](/glossary/erc-drc). ERC can't know you meant to cross the middle pair.

## footprints | Which footprint belongs to each connector?

A symbol says what connects. A footprint says where pads and holes go. On screen, a library footprint marked provisional is fine. For a build, get the connector's drawing and record its [manufacturer part number](/glossary/mpn).

Check which view the drawing shows: mating face, underside or board layout. Print at actual scale and measure a known length.

Check hole spacing, body outline and drill size separately. A pin can fit while the body hits its neighbor. If the drawing leaves a question open, block the release. A drill size from a chat reply is a guess.

## layout | How do I route crossed connections on two layers?

Update the PCB and draw one closed outline on Edge.Cuts. Place the connectors at opposite ends, both on the component face, with room for probes. Recheck pin one after any rotation.

Route the outside pairs, then one middle path on front copper and the other on the back. Tracks on different layers don't connect where they cross.

View each copper layer alone and follow each net end to end, including any vias. Set the Board Setup rules for your process and screen width and gap with the [fab estimator](/tools/fab-estimator). Check holes and edge clearance by hand, then rerun DRC and read the unconnected items.

## fault | Can a completely routed board fail the original test?

Yes. Save a revision with the middle pair wired straight through, then route it to match. This negative control is a known bad input that shows whether your checks catch it.

For a project named adapter, the [KiCad 9 CLI](@cli) writes these reports. Keep each report with its revision, and check the help on other releases.

~~~
kicad-cli sch erc --exit-code-violations --output electrical.rpt adapter.kicad_sch
kicad-cli pcb drc --exit-code-violations --output layout.rpt adapter.kicad_pcb
~~~

Read both reports even on success. Compare connectivity with your endpoint sets: the bad revision should fail BRAVO and CHARLIE. If it passes, fix your process. Keep it out of manufacturing folders.

## handoff | How do I know the files describe the board I reviewed?

Export the good revision's [Gerber layers](/glossary/gerbers) and drill files to an empty folder ([KiCad's PCB editor manual](@board) covers this). In a viewer, check holes against both copper layers, the outline, orientation marks and size.

With a bare board, first touch the meter probes together in continuity mode. Test each J1 pin against all four J2 pins: 16 tests, one hit per row. Then check for shorts within each connector.

Hand off the map, reports, footprint evidence and negative-control result in one folder. If [an agent drafts a revision](/blog/ai-agents-for-hardware-design#authority), give it a read-only map. Label a provisional connector as practice.

## faq | Frequently asked questions

? How difficult is it to design a PCB? | A passive adapter keeps it manageable. The hard part is mapping the connector drawing to pin numbers; power adds electrical and thermal questions.
? Can ChatGPT make a PCB design? | It can draft a connection list and state assumptions. It won't verify footprints or produce fab files, so check it in a PCB editor.
? Can I learn PCB design without ordering a board? | Yes. You can draw, route, export and test a bad revision on screen. Fit and continuity need a real board.
? Should my first PCB include an ESP32? | Start passive, since it's easier to debug. Add a development board later as its own exercise, with power and boot needs written down.
? Why did DRC miss the swapped pins? | The layout can match a wrong schematic. Compare both to your separate endpoint map.
? How do I design a PCB step by step? | Start with a connection list. Draw the schematic, assign footprints, place parts, route, run ERC and DRC and check the exports against your plan.`
