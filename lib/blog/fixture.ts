export default `To design your first PCB, draw the connections in a schematic, choose footprints that match the physical parts and route the tracks in a board editor. This KiCad exercise uses an unpowered adapter. Swap two pins deliberately to learn which mistakes the software can catch and which require your own test.

! The [KiCad 9 command reference](@cli) documents separate schematic ERC and PCB DRC commands. With the violations flag, exit status 5 means violations were found.
! The [JLCPCB capability table](@limits) lists 0.10 mm minimum width and spacing for standard 1- and 2-layer, 1 oz copper. This exercise does not need to approach that limit.

## brief | How do you design a PCB step by step?

Start with the connections on paper. In [KiCad](@kicad), create a project and draw those connections as a schematic. Assign each symbol a footprint, the pattern of pads that holds the real part. Update the PCB from the schematic, draw the board outline and place the parts. For a second check, [trace the saved nets with KiCad MCP](/blog/kicad-mcp). Route the tracks between pads, run the checks and inspect the exported layers.

Try a cable identification exercise. Imagine a small board with two rows of accessible contacts. A lead on one side should reach a particular contact on the other. All you need to establish is which contacts share copper. The exercise has no power source, no firmware and no reason to connect to a running device.

Call the rows J1 and J2. For the example, give each four numbered positions. Arrange them so you can label both ends clearly. Use the same numbering convention for both rows when looking down on the component side. Mark pin one in the drawing before deciding where any route goes.

This is a proposed teaching design, not a fabricated or tested board. The numbers below define the exercise. They are not a pinout for a commercial cable. Keep the board isolated from actual equipment. You can finish the whole review digitally and stop before buying parts.

| Net name | First contact | Only permitted partner |
| ALPHA | J1.1 | J2.1 |
| BRAVO | J1.2 | J2.3 |
| CHARLIE | J1.3 | J2.2 |
| DELTA | J1.4 | J2.4 |

The middle pair crosses deliberately. That small complication gives the review a purpose. If both rows were simply straight through, a very plausible assistant could accidentally pass the test by assuming that equally numbered pins always connect.

## prompt | How do I turn a wiring table into a useful prompt?

A [conversational assistant such as ChatGPT](@chat) can help draft a written connection list. You can also draw this adapter directly in KiCad. If you use an assistant, give it the table and a short contract. Keep your original copy somewhere the tool cannot change. The table acts like a test fixture in a software project. An assistant that can rewrite the expected results can also hide its own mistake.

> Draft a passive adapter using exactly the named contacts in my table. Return each net as a set of endpoints before drawing the schematic. Use the component-side view. Mark pin one on both connectors. Do not join any nets or add power. Leave footprint selection open until I provide a drawing. List anything that would prevent a release.

Ask for the endpoint list first even if the editor can generate a complete board. A list is cheap to inspect. You can compare it to your contract without zooming or tracing a wire through another symbol. Check that every contact appears exactly once and that each set contains only its intended pair.

Suppose the tool answers with BRAVO connected to J2.2 and CHARLIE connected to J2.3. Ask for the smallest change that corrects those nets. Then reread the entire table. A model can repair one endpoint while accidentally assigning the same pad to both nets.

If you want more background on the general process, the [prompt-to-PCB definition](/glossary/prompt-to-pcb) explains the stages. The [prompt to PCB design guide](/guides/prompt-to-pcb) covers broader decisions that a passive exercise can leave out.

## schematic | How do I check the schematic in KiCad?

Create a clean project following [KiCad’s getting started tutorial](@kicad). Add two generic single-row, four-position connector symbols with passive pins. Give them the references from the table. If an assistant has supplied an editable schematic, open a copy and verify the references and pin numbers before making changes.

Draw short wires from the pins and put matching net labels on the intended partners. Keep a visible gap between unrelated wires. Read the named net from one pin and highlight its connected items. Point to the partner with the other hand on your original table. It is surprisingly easy to check against the picture you just drew instead.

Run the electrical rules checker. Review the text of each finding. A passive practice board has no power rails to satisfy, so investigate unexpected supply warnings rather than inserting symbols just to silence them. Check whether your selected symbol actually represents a passive connector.

The [ERC and DRC reference](/glossary/erc-drc) is useful here. ERC can flag classes of electrical inconsistency defined by the editor. It has no independent copy of your intention to cross the middle pair. That remains your job.

## footprints | Which footprint belongs to each connector?

A symbol says what connects. A footprint says where the physical pads and holes go. For a digital-only rehearsal, select a library footprint explicitly marked as provisional. For a build, stop until you have a particular connector and its manufacturer drawing. Record the [manufacturer part number](/glossary/mpn) alongside the footprint.

Identify the view in the drawing. Is it the mating face, the underside or the recommended board layout? Print a paper outline at actual scale with a known reference length. Check the reference with a ruler before putting a real connector on the page. A print dialog that quietly shrinks the page can make a good footprint look wrong.

Compare the hole centers and the body outline separately. A pin can fit through a hole while a plastic shoulder blocks the adjacent connector. Check the drill requirement against the drawing, including the pin shape. If the drawing leaves a question unanswered, mark the release blocked. A plausible drill diameter from a chat response is still a guess.

## layout | How do I route crossed connections on two layers?

Update the PCB from the schematic. Draw one closed outline on Edge.Cuts. Put the two footprints on opposite sides of the workspace inside the outline, both on the component face. Leave space for fingers or probes. Recheck the pin-one marks after rotating either footprint.

Route the outside pairs first. Inspect the remaining connection lines for the crossed middle pair. Keep one middle path on the front copper. For a practice design with plated through-hole connector pads on both layers, try routing the other path on the back between its pads. Crossing in a top-down view need not make a junction when the conductors occupy different layers.

Toggle the copper layers separately. Follow one highlighted connection all the way through before moving to the next. Inspect any layer changes, including automatically added vias. You should be able to explain where the current path would go without relying on trace color alone.

Open Board Setup and review the rules for the intended process. Use the [fab estimator](/tools/fab-estimator) to screen width and gap on its stated stack. Hole sizes, distances to the board edge and the connector’s actual drawing still require separate review. Run DRC again and inspect the unconnected items report.

## fault | Can a completely routed board fail the original test?

Yes. Save a separate revision and deliberately make the middle connections straight through in the schematic. Update the board and route to match that wrong schematic. Run the same checks in both versions. This is a negative control, a deliberately bad input that shows whether your review detects a known problem.

In a project named adapter, the [KiCad 9 CLI](@cli) supports the following report commands. Run them in the directory containing the design files. Keep the results with the matching revision. If you use a different KiCad release, check its own help before scripting the flags.

~~~
kicad-cli sch erc --exit-code-violations --output electrical.rpt adapter.kicad_sch
kicad-cli pcb drc --exit-code-violations --output layout.rpt adapter.kicad_pcb
~~~

Read both reports even if the commands return success. Now compare the exported connectivity with the original endpoint sets. The wrong revision should fail BRAVO and CHARLIE. If your procedure accepts it, improve that procedure before trying a more ambitious circuit. Keep the bad revision away from any manufacturing folder.

## handoff | How do I know the files describe the board I reviewed?

Export the correct revision’s [Gerber layers](/glossary/gerbers) and drill files to an empty directory. [KiCad’s PCB editor manual](@board) covers plotting and drill generation. Reopen the exports in a viewer. Compare the connector holes against both copper layers, inspect the outline and find both orientation marks. Recheck the board dimensions.

If you eventually obtain an unpowered bare board, use a meter in continuity mode according to its instructions. First check that touching the probes together gives the expected response. For each J1 contact, test every J2 contact, including the ones that should be isolated. The proposed map gives four rows of four tests, with one expected connection per row. Also check for shorts within each row of contacts.

A good handoff is a folder another person can review without your chat history. Include the original map, the reports, the footprint evidence and the result of the negative control. When [an agent drafts a revision](/blog/ai-agents-for-hardware-design#authority), give it a read-only copy of the map so a patch cannot change both sides of the comparison. If the connector is still provisional, label it a practice project. That is a successful end to a first board exercise.

## faq | Frequently asked questions

? How difficult is it to design a PCB? | A passive connector adapter keeps the first exercise manageable. The hard part is translating the view of the real connector into the correct pin numbers on the drawing. A powered board adds separate electrical and thermal questions.
? Can ChatGPT make a PCB design? | Ask it to draft the connection list and explain assumptions. A chat response alone does not give you verified footprints or a manufacturing package. Check the editable circuit in a PCB editor before relying on it.
? Can I learn PCB design without ordering a board? | Yes. You can draw a schematic, route the board, inspect exports and run a deliberately wrong revision locally. Physical fit and connectivity still need a real unit to confirm.
? Should my first PCB include an ESP32? | A passive board is easier to diagnose. Once you can verify a pin map, add a development board as a separate design exercise with its power and boot requirements documented.
? Why did DRC miss the swapped pins? | The revised layout may agree with a mistaken schematic. Compare both to the independently written endpoint map.
? How do I design a PCB step by step? | Start with a connection list. Draw the schematic, assign footprints and place the parts inside an outline. Route copper, run ERC and DRC and check the exported layers against your original plan.`

