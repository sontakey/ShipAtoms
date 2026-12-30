export default `AI PCB design can turn a description into proposed connections or place and route an existing circuit. Compare Flux for drafting with Quilter for layout, then use KiCad as an independent inspection tool for compatible files. A clean layout report cannot tell you whether you specified the right circuit.

! In [PCBEditor’s vendor review](@pcb), 5 of 6 boards eventually routed with zero DRC errors. Only 1 was judged correct as first generated.
! [PrimePCB](@prime) reports 17.2% overall trial success across 16 systems on its placement and routing benchmark. The paper uses a different task and acceptance test from PCBEditor.

## jobs | Which part of the job can an AI PCB designer do?

Ask where the design starts. An assistant that receives a sentence about a sensor has to infer what the circuit should do. A layout system given a reviewed connection list already knows which pins belong together. Giving both a stopwatch and calling the winner the best PCB designer would hide the most important difference.

For a software analogy, consider the distance between writing an interface definition and optimizing the implementation. A fast implementation of the wrong interface fails the caller. On a board the caller might be the plug that has to fit through the wall of your case.

When comparing products, insist on seeing an intermediate artifact. Ask to inspect the connection list before placement, the placement before routing and the [exported Gerber layers](/glossary/gerbers) before fabrication. A tool that fits your review habits may be more valuable than one that produces a polished result sooner.

| Starting point | Candidate and primary evidence | What to inspect before continuing |
| A design brief | [Flux’s description of its assistant](@flux) | Exact part options and the source for each pin assignment |
| A prompt for an editable circuit | [tscircuit generation guide](@ts) | Component definitions, footprints and named connections |
| Reusable electrical constraints | [atopile repository](@ato) | Module interfaces and assertions the compiler can check |
| A circuit ready for layout | [Quilter’s computer layout report](@quilt) | Placement, routing assumptions and mechanical restrictions |
| A native board to verify | [KiCad documentation](@kicad) | Electrical rules, board constraints and the generated files |

These rows describe roles. KiCad is the inspection baseline here. A declarative language such as atopile can be useful even if you write all the source yourself. The product descriptions and case studies are first-party claims, not head-to-head tests run by ShipAtoms.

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

## faq | Frequently asked questions

? What is the best AI for PCB design? | For a written brief, evaluate Flux against a hand-checked connection list. For layout from an existing circuit, try a placement and routing tool such as Quilter. Judge the tool on the errors you still have to fix.
? Is there a free AI PCB maker available? | Flux lists limited AI usage during a free trial. Check current terms before relying on it for repeat work. A public code library alone does not include free hosted generation.
? Can AI design me a PCB? | Some products generate a schematic and layout from a written brief. Require a reviewable connection list and check the exported board before treating the result as a manufacturing candidate.
? Does KiCad need an AI plugin to run DRC? | No. KiCad includes design rule checking in its PCB editor and exposes it through its command line.
? What should I compare if two tools both finish routing? | Compare the original pin map, component placement against the enclosure and what changes after a small revision. Keep a record of manual corrections.
? Is an open-source PCB repository the same as a free hosted product? | No. The repository license and the service terms govern different things. Check both for the workflow you intend to use.`

