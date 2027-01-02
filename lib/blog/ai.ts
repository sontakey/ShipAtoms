export default `AI PCB design tools draft a circuit, place parts or route copper for you. Use Flux for a first draft from a brief, Quilter for AI PCB layout from a reviewed circuit, and KiCad for hands-on design and independent checks.

! In [PCBEditor’s vendor review](@pcb), 5 of 6 boards eventually routed with zero DRC errors. Only 1 was judged correct as first generated.
! [PrimePCB](@prime) reports 17.2% overall trial success across 16 systems on its placement and routing benchmark. The paper uses a different task and acceptance test from PCBEditor.

## jobs | Which part of the job can an AI PCB designer do?

Ask where the design starts. A tool given one sentence must guess the circuit. A layout tool given a reviewed connection list already knows it. Don’t rank them on speed.

Ask to see each step, from connection list to the [exported Gerber layers](/glossary/gerbers), and pick the tool that fits how you review.

| Starting point | Candidate and primary evidence | What to inspect before continuing |
| A design brief | [Flux.ai and its assistant](@flux) | Exact part options and the source for each pin assignment |
| A prompt for an editable circuit | [tscircuit generation guide](@ts) | Component definitions, footprints and named connections |
| Reusable electrical constraints | [atopile repository](@ato) | Module interfaces and assertions the compiler can check |
| A circuit ready for layout | [Quilter’s computer layout report](@quilt) | Placement, routing assumptions and mechanical limits |
| A native board to verify | [KiCad documentation](@kicad) | Electrical rules, board constraints and generated files |
| A question about an existing KiCad project | [KiCad MCP from Seeed Studio](@seeed) or [another server implementation](@mix) | Which files it reads, which edits it allows and what changed |
| A family of related boards | [JITX and other code-first tools](/guides/code-first-eda) | The Python generators and constraints you maintain per variant |
| Native Altium files | [Altium Designer and Altium Monkey](/compare/kicad-vs-altium-monkey) | Edit in Designer; check Monkey’s results against the native project |
| A hand-drawn schematic with supplier-linked parts | [EasyEDA and other PCB editors](/compare/pcb-design-software) | The catalog part, pad pattern and exports behind each library entry |

These are roles, not rankings. Product claims come from vendors, not ShipAtoms tests.

Still deciding which pins connect? Compare [AI schematic generators](/compare/ai-schematic-generators). An MCP (Model Context Protocol) server lets an assistant use editor tools, and two servers for one editor can do very different things. Start with a read-only question you can check.

## walkthrough | How do I go from a USB sensor prompt to fabrication files?

You’ll build a carrier board with sockets for an ESP32-DevKitC V4 and a three-pin analog light sensor. The dev board handles USB power, regulation and programming. Your board adds the sensor wiring and test points.

Pick a 3.3 V sensor module with an analog output and get its exact pin drawing. Modules that do the same job use different pin orders, and your cable must match both ends.

## brief | Step 1. Draw the blocks and write down what success means

Sketch both boards, with power, ground and the sensor signal between them. USB plugs into the dev board, so the carrier has no power inlet. Check header labels in the [Espressif board guide](@esp).

> Draft a two-layer carrier for an ESP32-DevKitC V4 with socket headers. Use USB on the development board as the only power source. Connect a remote 3.3 V analog light module to a keyed three-pin header. Assign pin 1 to ground, pin 2 to 3.3 V and pin 3 to GPIO34. Add labeled ground, supply and signal test pads. Return a pin table and a list of missing part drawings before placing anything.

Before any copper, wire it on the bench and print the reading. Cover and uncover the sensor and measure both extremes. Keep it inside the converter’s useful range, not just its safe range.

## schematic | Step 2. Check the schematic and save a reference netlist

A net is a group of pins joined electrically. The netlist lists them. This one fits on scrap paper.

| Net | Development board connection | Carrier header and test point |
| GND | A verified ground pin | J1 pin 1 and TP1 |
| 3V3 | Regulated 3V3 pin | J1 pin 2 and TP2 |
| LIGHT | IO34 on the specified board | J1 pin 3 and TP3 |

GPIO34 is input-only on the classic ESP32, fine for an analog input. See [Espressif’s GPIO reference](@gpio) before changing it. The socket pad number comes from the header drawing, not from "IO34".

Map each module signal to a numbered socket contact using the [KiCad tutorial](/blog/kicad-tutorial). Run ERC. Passive socket models may need a marker for where power enters, so confirm the real source first.

Compare the exported netlist with your paper copy by contacts, not names. A renamed net is fine; a missing test pad or merged nets is not. Repeat after every revision.

## components | Step 3. Match symbols, footprints and orderable parts

A footprint is a part’s pads and holes. The bill of materials (BOM) says what to buy. Choose sockets and header by part number, and check pitch, row spacing, hole size and height.

Print the layout at 1:1 and measure the scale bar. Lay the real dev board on it. A connector drawn from the mating face is mirrored when seen from the wire side.

With only through-hole connectors, hand assembly may beat an automated order. List any modules you fit yourself separately.

## layout | Step 4. Place the connectors and route the board

Draw a closed outline. Place and lock the two dev board sockets, with USB at the edge. Keep copper, parts and case away from the antenna per the module maker. Put J1 where you can reach its latch.

Take track, clearance and hole rules from the [fabricator’s capability table](@limits). Size power traces for current and copper thickness, not the factory minimum. The [electronics fundamentals and calculators guide](/guides/electronics-fundamentals-and-calculators) lists the inputs.

Route on top and keep a solid ground plane underneath. Refill zones, highlight ground and look for necks or islands under the signal.

If USB moves onto the carrier later, its data pair needs impedance control for your factory’s layer stack. Don’t copy trace widths from another board.

[KouRoute](/software/kouhei1970--kouroute) is a free MIT command-line autorouter for placed KiCad boards. It skips differential pairs and current, so draw those first and keep them with --keep-tracks.

## checks | Step 5. Run electrical, layout and mechanical checks

Update the PCB from the schematic and run DRC with schematic parity on. Fix every error, read every exclusion and save the reports. [KiCad’s command-line manual](@cli) shows how to automate it.

Export a STEP model and fit it into the case with the [AI CAD workflow](/blog/text-to-cad). Measure from the seated dev board to the lid.

## files | Step 6. Review the files the factory will actually receive

Export to a fresh folder, follow the factory’s [Gerber preparation instructions](@gerber) and open the files in a separate viewer. Check the outline alone, then zoom in on J1 pin 1 to check hole, pad, mask and orientation mark.

| File | What it conveys | Final check |
| Gerber layers | Copper, solder mask, printed legends and board profile | Both copper layers, exposed test pads and one board outline |
| Drill files | Hole centers and tool sizes | Plated socket holes and any non-plated mounting holes |
| [Assembly BOM](@bom) | Part numbers, quantities and reference labels | Every populated reference matches the approved part |
| [Component placement list (CPL)](@place) | Position, rotation and board side | Pin 1 in the assembler’s preview, and which through-hole parts it fits |

Check that the quote preview shows the right size and hole count. If it disagrees with your drawing, stop. The [prototype to manufacturing guide](/guides/prototype-to-manufacturing) covers the handoff.

## mistakes | Which AI schematic mistakes should I look for first?

TX goes to the other device’s RX, but some cable labels name the far end. Check both pin tables.

I2C breakouts often carry their own pull-ups. Several in parallel can drop the combined resistance too low.

For a bare chip, match each decoupling capacitor to a supply pin with a short path to ground. A capacitor across the board looks the same on a schematic.

## evidence | How can a board pass DRC and still be wrong?

DRC checks the layout against the schematic. If the schematic is wrong, DRC passes anyway. The [ERC and DRC guide](/glossary/erc-drc) explains each report.

In PCBEditor’s [six-board write-up](@pcb), a reset button on an ESP32-C3 design first went to GPIO4, so the team moved it to EN. The GPIO4 trace passed DRC but would not reset the board.

Trace each button to its pin and ask what that pin does before any code runs.

Read the numbers in order. Five boards routed cleanly after review and edits. One was right on the first pass. The sixth still counts. None of this predicts yield or field reliability.

## benchmark | What does the PrimePCB benchmark measure?

[PrimePCB’s authors](@prime) scrambled the placement of open hardware boards and removed the routing. A trial passes only if manufacturing checks, electrical simulation, enclosure fit and layout quality all pass together.

That tests layout, not circuit invention from a prompt. If a demo shows one good board, ask how many runs it took and whether anyone fixed it.

The paper reports that 44.1% of submissions that passed its two-dimensional manufacturing DRC still failed physical rules catastrophically, by the authors’ definition. That is a share of DRC-passing submissions only, not the odds for your board.

Use it to choose checks, such as real part heights and an enclosure.

## trial | How do I compare AI PCB tools on the same task?

Use a board you can check by hand, such as a passive header adapter from the [first-board walkthrough](/blog/prompt-to-pcb-design). Write the answer key first.

Give every tool the same connector drawing, reference edge and pin map. See whether it asks for missing facts or guesses. Asking is a good result.

Keep the first output and fix a copy, logging each error. Then move one connector and regenerate. If unrelated parts move or old mistakes return, the tool will be costly to maintain.

Set stop conditions before you start: an unreviewable pin map, a reversed connector or an unapproved upload ends the trial.

## assembly | What should I check in the assembled view?

View the board in its case with mating connectors, since a cable can hit the wall. The [PCB editor manual](@board) covers the 3D viewer. Check which models actually loaded.

Then check that the board slides onto its posts, the plug seats and you can reach the latch.

Follow [Seve’s note on assembly review](@sev): iterate on the assembled object. Without a mating model, draw a safe envelope and check it physically, as in the [enclosure workflow](/blog/3d-printed-enclosure). A [switch substitution](/blog/ai-agents-for-hardware-design#travel) can keep the copper and still miss the key.

## ownership | Which AI PCB design tools can I try for free?

[Flux’s pricing page](@free) lists a trial with limited AI usage. Check which plan follows it. For a second look at a layout, [KiCad’s own rule checks](@cli) are free. A KiCad AI integration can inspect a net, but DRC doesn’t need one. See the [KiCad MCP server comparison](/blog/kicad-mcp).

Open source is not free hosting. [atopile and tscircuit](/compare/atopile-vs-tscircuit) publish source, but hosted models and private projects have their own terms. Check them before you upload a client design.

Make sure someone can open your project without the chat, and test that in a clean folder.

Teams in code should start with the [code-first EDA guide](/guides/code-first-eda). Altium users should read [KiCad versus Altium Monkey](/compare/kicad-vs-altium-monkey). See how exports fit the [hardware prototype workflow](/guides/prompt-to-hardware-prototype), and run the same [pre-fab checks](/blog/automated-dfm-checks) on every board.

[fabPlane](/software/fabplane--fabdesk) is free, with Apache-2.0 source for its own code. Give it a description, sketch or KiCad project and review its changes. Check its approval mode first, and its bundled licenses before redistributing.

## costs | How much time and money should I budget?

KiCad, [atopile](@ato) and [tscircuit](@tsrepo) cost $0 to run locally. Compare [free PCB editors](/compare/free-pcb-design-software) before paying. A trial that ends before boards arrive can cost a month to fix a connector.

Plan one evening for the schematic and one for layout and files, plus production and shipping time.

Example: $5 for boards, $12 for shipping and $8 for connectors is a $25 spin before tax, modules or assembly. Two spins cost $50. Get a [live fabrication quote](@buy). The [PCB tools directory](/pcb-tools) and [prompt-to-PCB guide](/guides/prompt-to-pcb) help with the next revision.

## glossary | What do the terms in a board review mean?

A reference designator such as J1 names one part. A pad is the copper a lead solders to. A via is a plated hole between layers. A keepout is space where certain objects aren’t allowed. A respin is another board run after a change.

## faq | Frequently asked questions

? What is the best AI for PCB design? | For a written brief, test Flux against a hand-checked connection list. For layout from an existing circuit, try a placement and routing tool such as Quilter, and judge it by the errors you still have to fix.
? Is there a free AI PCB maker available? | Flux lists limited AI usage in a free trial, so check current terms before relying on it for repeat work. A public code library doesn’t include free hosted generation.
? Can AI design me a PCB? | Some products generate a schematic and layout from a brief. Insist on a reviewable connection list and check the exported board before you treat it as ready to manufacture.
? Does KiCad need an AI plugin to run DRC? | No. DRC is built into KiCad’s PCB editor and its command line.
? What should I compare if two tools both finish routing? | Compare the original pin map, placement against the enclosure and what changes after a small revision. Log every manual fix.
? Is an open-source PCB repository the same as a free hosted product? | No. The repository license and the service terms cover different things, so check both for your workflow.`
