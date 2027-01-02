export default `Use AI agents for hardware design to draft changes and gather evidence. Keep the requirements and tests out of their reach. A repeatable check should stop a bad revision, and a person should accept the remaining risk before any files leave the workshop.

! [KiCad 9](@cli) can signal a failed rule check to a script. With the violation option enabled, a return code of 5 means it found violations and 0 means it found none.
! [JLCPCB’s assembly instructions](@bom) call for component values, reference designators and footprints in the bill of materials. Its [placement file](@place) describes where those parts go.

## fault | One edit that should stop a release

A desk counter’s button switch goes out of stock. An assistant finds a cheaper one that fits the same pads and passes every spacing rule, but has a shorter stem. Will the plastic key still reach it?

That is a good test for an agent. With both drawings, it should ask to check travel with the lid on. With one drawing missing, it should leave the question open, not guess.

[Greg Isenberg proposes six workshop roles](@greg) for hardware agents. Start with one assistant producing six kinds of output. Split off a role when it needs different permissions or a different reviewer. If every agent can redefine a pass, more reviewers won’t help.

## roles | What can each agent change?

Enforce permissions with files and credentials, not instructions. Keep the purchasing account disconnected. Give each task a copy of approved inputs and a folder for proposals.

| Role | May write | Required before the next step |
| Design | Proposed CAD and circuit changes | Before and after drawings showing changed dimensions and adjoining parts |
| Manufacturability | Findings against dated shop rules | Rule reports and a named reviewer for each exception |
| Sourcing | Candidate parts and a draft bill of materials | Exact manufacturer numbers and drawings for every substitution |
| Firmware | A candidate build and test log | Board revision, pin assignments and observed response to a known input |
| Cost | A cost sheet for the proposed quantities | Dated assumptions for scrap, packing, labor and delivery |
| Order | A local draft package | File list, recipient, quantity and a separate approval record |

The designer needs a side view through the button. The sourcer needs the switch drawing. Neither needs the customer’s address, and the order role can build an archive but not upload it.

Judge [AI tools for printed circuit boards](/blog/ai-pcb-design-tools) by what a reviewer can inspect. With [Seeed Studio’s KiCad MCP server](@seeed), ask which input the switch reaches and compare with the wiring table. Our [KiCad MCP guide](/blog/kicad-mcp) shows how to test it.

## authority | Where does the expected answer come from?

Write acceptance conditions before asking for a patch. Here: the switch rests released, a press registers once, and the key returns. Take limits from the switch drawing and housing.

Keep the pin map, approved manufacturer part numbers (MPNs), supplier rules and test fixtures where the drafting agent can’t edit them. A change request must name the requirement it changes.

Don’t let a script derive expected connections from the same circuit it checks. Swapped wires would then appear in both lists. The [worked adapter board](/blog/prompt-to-pcb-design#fault) shows an independent wiring table catching that.

## gate | Make a clean report mean something precise

At the Bits stage, keep each revision’s electronics, housing and firmware together. With [atopile](@ato) or [tscircuit](@tsrepo), ask for the changed lines and a drawing, and find the switch in both.

[CadQuery](@cad) exports solid models, and [build123d](@b123doc) keeps dimensions as Python variables. Make stem height a variable and compare both versions with the lid fixed.

At the DFM Gate, run KiCad’s electrical rule check (ERC) for wiring and design rule check (DRC) for layout gaps. [KiCad’s command-line guide](@cli) shows how to make violations stop a job. Record which rules you excluded.

Prove the gate on a throwaway copy with a deliberate violation, then with a missing input. A missing report, a crashed checker and a clean report should give three different messages. Only the clean one advances.

[LCSC](@lcsc) lists tactile switches, the kind that click. Have the assistant list each candidate’s part number beside the approved one, with its stem height drawing.

SW1 is this board’s first switch. Find it once in the bill of materials and once in the placement file. Even if the labels match, a new part number reopens the fit check.

## travel | A calculation the circuit editor can’t do for you

A made-up check for the counter. The key travels 1.4 mm before it hits the case. The gap above the original switch can reach 0.4 mm, and the switch needs up to 0.8 mm to register. That leaves 0.2 mm in the tightest case.

A stem 0.5 mm shorter raises the largest gap to 0.9 mm. The key may then need 1.7 mm, but the case allows 1.4 mm. The substitution fails by 0.3 mm. Save that math with the part change so the next sourcing pass skips that stem.

Check the tallest stem too: the lid must not hold the switch down, and a hard press must not overtravel it. Then build a sample and watch the switch signal and display together. For connected products, define [what an agent can observe after a press](/blog/agent-native-hardware).

## handoff | Who decides what gets made?

At the Atoms stage, [KiBot](@kibot) generates manufacturing files from a KiCad project. Build into an empty folder so old files can’t slip in. Tie the reviewer’s approval to that exact file list, and reopen checks if anything changes.

A person compares the archive with the supplier preview and approves payment separately, as in [reviewing a JLCPCB order](/blog/how-to-order-pcb-from-jlcpcb). For [custom print orders](/blog/print-on-demand-3d-printing), include the buyer’s confirmed dimensions and generator version.

On the [first-build walkthrough](/blog/what-is-vibe-manufacturing), add one rule: make your worst past mistake stop the build. For [a hardware startup](/blog/ai-hardware-startup-after-cheap-design), a record of why you refused a cheaper switch pays off when the offer returns six months later.

## faq | Frequently asked questions

? Do I need six AI agents for a hardware project? | No. One assistant can draft several outputs. Split roles when access, review ownership or context cost make it worthwhile.
? Can another AI agent approve the design? | A second agent can find discrepancies. Keep acceptance criteria independent, run repeatable checks and leave open engineering decisions to a qualified person.
? Does a clean board layout check mean the board works? | It means the checker found no violations under your settings. Compare connectivity with the intended circuit and test the assembled product.
? When should an order be put on hold? | Pause if a report is missing, an exception is unexplained, a part number changes or the files differ from the approved package.`
