export default `AI PCB design uses software to propose a circuit, place components or route copper on a printed circuit board. Traditional electronic design automation (EDA) lets you draw and edit the board in a graphical interface. Code-first EDA describes the circuit in source files that a compiler can rebuild. Either workflow can use AI. Start with Flux for a draft, Quilter for layout from a reviewed circuit or KiCad for hands-on design and independent checks of compatible files.

! In [PCBEditor’s vendor review](@pcb), 5 of 6 boards eventually routed with zero DRC errors. Only 1 was judged correct as first generated.
! [PrimePCB](@prime) reports 17.2% overall trial success across 16 systems on its placement and routing benchmark. The paper uses a different task and acceptance test from PCBEditor.

## jobs | Which part of the job can an AI PCB designer do?

Ask where the design starts. An assistant that receives a sentence about a sensor has to infer what the circuit should do. A layout system given a reviewed connection list already knows which pins belong together. Giving both a stopwatch and calling the winner the best PCB designer would hide the most important difference.

A prompt to PCB workflow crosses both stages. If you ask for a USB sensor, the first decision is whether the connector supplies power, carries data or does both. That choice changes the circuit before anyone draws a trace.

When comparing products, insist on seeing an intermediate artifact. Ask to inspect the connection list before placement, the placement before routing and the [exported Gerber layers](/glossary/gerbers) before fabrication. A tool that fits your review habits may be more valuable than one that produces a polished result sooner.

| Starting point | Candidate and primary evidence | What to inspect before continuing |
| A design brief | [Flux.ai and its assistant](@flux) | Exact part options and the source for each pin assignment |
| A prompt for an editable circuit | [tscircuit generation guide](@ts) | Component definitions, footprints and named connections |
| Reusable electrical constraints | [atopile repository](@ato) | Module interfaces and assertions the compiler can check |
| A circuit ready for layout | [Quilter’s computer layout report](@quilt) | Placement, routing assumptions and mechanical restrictions |
| A native board to verify | [KiCad documentation](@kicad) | Electrical rules, board constraints and the generated files |
| A question about an existing KiCad project | [KiCad MCP from Seeed Studio](@seeed) or [another server implementation](@mix) | Which files the server reads, which edits it permits and the resulting project changes |
| A family of related boards | [JITX and other code-first tools](/guides/code-first-eda) | Which Python generators and constraints your team must maintain for each variant |
| Native Altium files | [Altium Designer and Altium Monkey](/compare/kicad-vs-altium-monkey) | Use Designer for editing and check the separate Monkey toolkit’s inspection results against the native project |
| A manually drawn schematic with supplier-linked parts | [EasyEDA and other PCB editors](/compare/pcb-design-software) | Confirm the exact catalog part, pad pattern and manufacturing exports before relying on the library entry |

These rows describe roles. KiCad is the inspection baseline here. A declarative language such as atopile can be useful even if you write all the source yourself. The product descriptions and case studies are first-party claims, not head-to-head tests run by ShipAtoms.

If you need help deciding which pins connect, compare [AI schematic generators](/compare/ai-schematic-generators). If you already have a working circuit, try opening it in the editor you plan to maintain. A Model Context Protocol (MCP) server gives an assistant access to selected tools. Two servers bearing the same editor’s name can expose very different operations. Start with a read-only question about a known connection and verify the answer in the editor.

## walkthrough | How do I go from a USB sensor prompt to fabrication files?

Build a carrier board for an ESP32-DevKitC V4 and a three-pin analog light sensor module. A carrier is a board with sockets and wiring for existing modules. The development board already handles USB power, voltage regulation and programming. The new PCB connects the sensor and adds accessible places to measure the signals. That leaves you with a circuit small enough to check every connection by hand.

Use a module documented for 3.3 V operation with an analog output suitable for the controller input. Obtain its exact pin drawing before starting. Modules with the same function can have different pin orders. The example assumes a detachable cable to the sensor, so the carrier header can have a pin order you specify. The cable must match both ends.

## brief | Step 1. Draw the blocks and write down what success means

Draw a box for the development board and another for the sensor. Draw power and ground between them, then an arrow from the sensor output back to the controller. The USB cable plugs into the development board. There is no separate power inlet on the carrier. Use the [Espressif board guide](@esp) to check the header labels and power options for this revision.

> Draft a two-layer carrier for an ESP32-DevKitC V4 with socket headers. Use USB on the development board as the only power source. Connect a remote 3.3 V analog light module to a keyed three-pin header. Assign pin 1 to ground, pin 2 to 3.3 V and pin 3 to GPIO34. Add labeled ground, supply and signal test pads. Return a pin table and a list of missing part drawings before placing anything.

Before laying out copper, wire the modules temporarily and run a small program that prints the sensor reading. Cover the sensor and uncover it. Record the direction of change and measure the output voltage at both extremes. Check the allowed input voltage and useful conversion range for your controller configuration. A signal can stay within safe limits while saturating the converter for much of its travel.

## schematic | Step 2. Check the schematic and save a reference netlist

A schematic shows the electrical connections without requiring parts to sit in their final positions. A net is a group of pins joined electrically. The netlist records those groups. For this carrier, your reference can fit on a scrap of paper.

| Net | Development board connection | Carrier header and test point |
| GND | A verified ground pin | J1 pin 1 and TP1 |
| 3V3 | Regulated 3V3 pin | J1 pin 2 and TP2 |
| LIGHT | IO34 on the specified board | J1 pin 3 and TP3 |

GPIO34 is an input-only pin on the classic ESP32. That suits this analog input. It would be a poor choice for driving an indicator. Consult [Espressif’s GPIO reference](@gpio) if you change the assignment. The number in IO34 identifies a controller signal. The physical socket pad has its own number, which you must obtain from the header drawing.

In the schematic editor, give the carrier sockets distinct reference labels and map each module signal to a numbered socket contact. Follow the [KiCad tutorial](/blog/kicad-tutorial) for the editor steps. Mark deliberately unused pins after checking them. Run ERC and investigate power warnings. If the sockets are modeled as passive connectors, the editor may need an explicit indication of where power enters. Confirm the actual source before adding that indication.

Export the connection list and replace the signal labels on your paper copy with the corresponding socket and pad numbers. Sort each group of contacts, then compare groups without relying on their names. A renamed net with identical contacts is easy to explain. A missing test pad or two groups suddenly joined together deserves a closer look. Save the approved list and repeat this comparison after every generated revision.

## components | Step 3. Match symbols, footprints and orderable parts

A symbol represents a part on the schematic. A footprint defines its physical pads and holes on the board. The bill of materials (BOM) specifies what to buy. Pick the socket strips and keyed header by manufacturer part number. Check the number of positions, pin pitch, spacing between socket rows, finished hole size and height above the carrier. A correct pitch along each strip tells you nothing about the distance between strips.

Print the layout on paper at actual size with a dimensioned scale bar. Measure that bar with a ruler before trusting the print. Lay the real development board over the socket positions. Check the USB end, then turn the cable drawing to the same viewing direction as the board. A mating-face drawing viewed from the wire side reverses left and right.

Keep modules you install yourself on a separate purchasing list if the assembler only fits the sockets. A test pad etched into copper requires no purchased component. For a first board with only through-hole connectors, hand assembly may be simpler than preparing an automated placement order.

## layout | Step 4. Place the connectors and route the board

Draw a closed board outline. Place the development board sockets as a pair and lock their relative positions. Keep the USB plug accessible at the edge and respect the module maker’s antenna clearance guidance. Check for copper, components and enclosure material around the antenna. Position J1 so the cable latch can be operated with the development board installed.

Set the track widths, clearances and hole rules from the [fabricator’s capability table](@limits) for the process you intend to order. Minimum producible width tells you what the factory can make. Choose power trace widths using the expected current and copper thickness. The [electronics fundamentals and calculators guide](/guides/electronics-fundamentals-and-calculators) explains which inputs you need.

On this simple two-layer design, try routing the supply and signal on top while keeping a continuous ground plane underneath the circuit, outside required keepouts. Refill the copper zones and highlight ground. Look for a narrow neck or an isolated patch under the signal. A cut across the plane can force returning current to take a long detour.

If you later move USB onto the carrier, revisit the layout rules. USB data lines form a differential pair. Their impedance depends on the copper geometry and the insulating layers in the factory’s board stack. Copying a pair of trace widths from an unrelated board gives no assurance that your stack produces the same result.

To try autorouting on a placed KiCad board, [KouRoute](/software/kouhei1970--kouroute) is a free MIT command-line router with a bundled demo. It does not route differential pairs or calculate current, so draw those tracks by hand first and keep them with its --keep-tracks option.

## checks | Step 5. Run electrical, layout and mechanical checks

Update the PCB from the reviewed schematic. Run DRC with schematic parity checking enabled where available. Resolve unconnected pads, clearance errors, overlapping holes and outline problems. Open the exclusions list and read every exception. Save the reports with the board revision. [KiCad’s command-line manual](@cli) covers repeatable checks when you are ready to automate them.

Export a 3D STEP model and bring it into the case using the [AI CAD workflow](/blog/text-to-cad). Measure the distance from the socket tops to the lid with the development board seated. If the sockets have models but the removable board does not, add its outline and maximum component height yourself.

## files | Step 6. Review the files the factory will actually receive

Generate a fresh output directory for this revision. Follow the factory’s [Gerber preparation instructions](@gerber) and open the exported files together in a separate viewer. Hide the copper and check the outline alone. Then show the drills over the copper and zoom in on J1 pin 1. This one location lets you check the hole, pad, mask opening and orientation mark against the drawing.

| File | What it conveys | Final check |
| Gerber layers | Copper, solder mask, printed legends and board profile | Confirm both copper layers, exposed test pads and one intended board outline |
| Drill files | Hole centers and tool sizes | Confirm plated socket holes and any separate non-plated mounting holes |
| [Assembly BOM](@bom) | Part numbers, quantities and reference labels | Match every populated reference to the approved part |
| [Component placement list (CPL)](@place) | Position, rotation and board side | Inspect pin 1 in the assembler’s preview and confirm which through-hole parts it will fit |

For bare boards, send the fabrication layers and drills the factory requests. For assembly, reconcile the BOM and CPL with the selected assembly service. Check that the quote preview shows the intended dimensions and hole count. Stop if the preview disagrees with your drawing. The [prototype to manufacturing guide](/guides/prototype-to-manufacturing) covers the handoff and first build.

## mistakes | Which AI schematic mistakes should I look for first?

For a serial connection, follow each transmitter (TX) to the receiving input (RX) of the other device. Some cable labels describe the far end. Check the direction in each pin table before crossing wires. For a two-wire I2C sensor, check whether the breakout already includes pull-up resistors and which voltage they connect to. Several boards in parallel can make the combined resistance much lower than expected.

For a bare chip, find every supply pin in the manufacturer’s reference circuit. Match each required decoupling capacitor to a pin, then inspect the short path from that pin through the capacitor to ground. A capacitor placed across the board can appear electrically identical on a schematic. When using a module, first identify which parts it already carries.

## evidence | How can a board pass DRC and still be wrong?

A design rule check, or DRC, compares a layout with rules and connectivity information. If the intended connection is missing from the schematic, a perfectly faithful layout can preserve that mistake. An electrical rules check, or ERC, looks for issues in the schematic, but it also needs the right component definitions and constraints. The [ERC and DRC guide](/glossary/erc-drc) explains where each report belongs.

PCBEditor gives an unusually clear example. In its [six-board write-up](@pcb), a requested reset button on an ESP32-C3 design initially went to GPIO4. The team moved it to EN. A copper trace to a general-purpose input can satisfy spacing rules perfectly. Whether pushing it resets the board is a different question.

Try this during review. Cover the component labels on the picture and point to the physical button. Trace its contacts through the schematic to the destination pin. Open the manufacturer’s pin table for the exact device. Ask what the silicon does when that signal changes, including before any application code runs. Compare the answer with the original requirement.

Read the test result with its timeline intact. Five designs eventually completed routing with clean reports after review and edits. The article says only one design was correct on the initial pass. The unfinished board still belongs in the denominator. No fabrication yield or field reliability figure follows from this small vendor exercise.

## benchmark | What does the PrimePCB benchmark measure?

[PrimePCB’s authors](@prime) started with open hardware boards whose placement had been scrambled and routing removed. Systems had to place and route them. Their evaluation combines manufacturing checks, electrical simulation, enclosure fit and layout quality. A trial succeeds only when the required conditions hold together.

This is a different question from asking a model to invent a circuit from a sentence. It tests closure given a design problem. It also differs from generating several candidates and reporting the strongest. If a demo shows one finished board, ask how many runs produced it and whether the operator selected or repaired it.

The paper reports that 44.1% of submissions which passed its two-dimensional manufacturing DRC still failed physical rules catastrophically under the authors’ definition. The denominator is the submissions that passed that DRC. Quoting this as the failure rate of all AI designs or as the odds of your own board working would misstate the result.

Use the benchmark to choose checks, not to predict your outcome. Include a mechanical reference in your evaluation even if the vendor demo never leaves the layout view. Test with components that have a real height and with an opening that constrains connector position.

## trial | How do I compare AI PCB tools on the same task?

Pick a board small enough to review by hand. A passive header adapter is ideal because you can state the correct connections before seeing an answer. The [first-board walkthrough](/blog/prompt-to-pcb-design) has a concrete mapping. Save a private answer sheet before beginning the trial.

Give each candidate the same connector drawing, fixed reference edge and pin map. State which side the cable enters from. Ask the tool to identify missing requirements. Record whether it guesses an unknown dimension, asks for the drawing or marks the design incomplete. Refusing to guess can be the best result of the test.

Keep the first output untouched. Make a copy for corrections. For every correction, write down who noticed it, which artifact made it visible and whether the underlying source changed. When a tool lets you repair the drawing but regenerates the old mistake on the next run, the design is still expensive to maintain.

Change one requirement after the first successful review. Move a connector relative to the reference edge and leave the pin map unchanged. Regenerate. Compare the connections as sets, check the connector position against the requested distance and look for unrelated movement. If the rest of the board changed, how long did it take to regain confidence?

Your scorecard should distinguish stop conditions from preferences. An unreviewable pin map, a reversed connector or an unauthorized file upload can end a trial. A few extra clicks to export a report might be tolerable. Weight those decisions before seeing the results.

## assembly | What should I check in the assembled view?

Place the board in its intended orientation. Show the component bodies, the mating half of each connector and the surrounding case. A footprint can lie entirely inside the board while the cable body collides with the enclosure. The [PCB editor manual](@board) describes the 3D viewer and model associations. Check which models are actually present before accepting an empty space as clearance.

Now look at the installation path. Can a technician slide the board onto its posts with the connector already fitted? Is there room for the plug to travel before it seats? Can someone reach the latch to remove it? A final-position picture can hide an impossible assembly sequence.

[Seve’s note on assembly review](@sev) is worth taking literally here. Iterate on the assembled object. If you lack the mating model, make an explicitly conservative envelope from the part drawing and mark that approximation for a physical check. The [enclosure workflow](/blog/3d-printed-enclosure) shows how to test just that interface. A [switch substitution](/blog/ai-agents-for-hardware-design#travel) can leave the copper untouched and put the stem out of reach of the key.

## ownership | Which AI PCB design tools can I try for free?

[Flux’s pricing page](@free) lists a trial with limited AI usage. Check the plan that starts when the trial ends before you sign up. If all you need is a second look at an existing layout, start with [KiCad’s own rule checks](@cli). A KiCad AI integration can help inspect a net, but you can run those checks without one. See the [KiCad MCP server comparison](/blog/kicad-mcp) if you need a conversational interface.

Separate the license of a repository from the terms of an online service. [atopile and tscircuit](/compare/atopile-vs-tscircuit) have public source records. That does not tell you whether a hosted model, private project space or extra generation run is included. Check current terms before sending a client design. This comparison deliberately avoids a price ranking.

Ask for the smallest package another person can open without the original chat. Include the editable source, library references, the reviewed revision and a documented way to regenerate the output. Test that handoff in a clean directory. If a component silently comes from a private workspace, the handoff has uncovered an important dependency.

For teams already working in code, start with the [code-first EDA guide](/guides/code-first-eda). For an existing Altium project, read [KiCad versus Altium Monkey](/compare/kicad-vs-altium-monkey) before assuming an inspection utility replaces a layout editor. You may need a reliable report more than you need a new authoring tool.

Before choosing a layout tool, check where its exports fit in the [hardware prototype workflow](/guides/prompt-to-hardware-prototype). Run the same [pre-fab checks](/blog/automated-dfm-checks) on each candidate board.

[fabPlane](/software/fabplane--fabdesk) is a free desktop option with Apache-2.0 source for its original code. Give it a description, a sketch or a copy of an existing KiCad project, review the proposed changes, and then inspect the routed board. Check its approval mode before editing, and review the separate licenses of its bundled components if you plan to redistribute it.

## costs | How much time and money should I budget?

KiCad and the local source tools in [atopile](@ato) and [tscircuit](@tsrepo) offer a $0 software starting point. Compare [free PCB editors](/compare/free-pcb-design-software) before paying for hosted generation. For a subscription, check private project access, included runs and export rights. A trial that ends before your boards arrive may leave you paying for a month just to revise a connector.

Allow a first evening for the breadboard and schematic and a second for layout and file review. Add the quoted production and shipping times separately. As a planning example, $5 for bare boards, $12 for shipping and $8 for connectors makes a $25 spin before tax, modules or assembly. Repeating the entire order costs $50 in total. Replace those assumptions with a [live fabrication quote](@buy). The [PCB tools directory](/pcb-tools) and [prompt-to-PCB guide](/guides/prompt-to-pcb) can help you plan a second revision.

## glossary | What do the terms in a board review mean?

A reference designator such as J1 identifies one component. A pad is the copper contact where a lead attaches. A via is a plated hole connecting copper layers. A keepout reserves space where specified objects are forbidden. A respin is another fabrication run after a design change.

## faq | Frequently asked questions

? What is the best AI for PCB design? | For a written brief, evaluate Flux against a hand-checked connection list. For layout from an existing circuit, try a placement and routing tool such as Quilter. Judge the tool on the errors you still have to fix.
? Is there a free AI PCB maker available? | Flux lists limited AI usage during a free trial. Check current terms before relying on it for repeat work. A public code library alone does not include free hosted generation.
? Can AI design me a PCB? | Some products generate a schematic and layout from a written brief. Require a reviewable connection list and check the exported board before treating the result as a manufacturing candidate.
? Does KiCad need an AI plugin to run DRC? | No. KiCad includes design rule checking in its PCB editor and exposes it through its command line.
? What should I compare if two tools both finish routing? | Compare the original pin map, component placement against the enclosure and what changes after a small revision. Keep a record of manual corrections.
? Is an open-source PCB repository the same as a free hosted product? | No. The repository license and the service terms govern different things. Check both for the workflow you intend to use.`

