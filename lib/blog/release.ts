export default `Use AI agents for hardware design to draft changes and assemble evidence. Keep the requirements and the tests under separate control. A repeatable check should stop a bad revision automatically, and a person should decide whether the remaining uncertainty is acceptable before any files leave the workshop.

! [KiCad 9](@cli) can signal a failed rule check to a script. With the violation option enabled, a return code of 5 means it found violations and 0 means it found none.
! [JLCPCB’s assembly instructions](@bom) call for component values, reference designators and footprints in the bill of materials. Its [placement file](@place) describes where those parts go.

## fault | One edit that should stop a release

Imagine a small desk counter with a button on the front. Each press increments a number on the display. The original button goes out of stock. An assistant looking for a replacement finds a switch that fits the same pads on the board but has a shorter stem. The circuit still connects, the cost comes down and the board clears every copper spacing rule. Will the plastic key on the front reach the switch?

This hypothetical change is a good audition for an agent. Give it the two drawings and the current design. Look for a request to check travel with the lid installed. Then withhold one of the drawings. A useful assistant leaves a specific question open. One that fills the blank from the previous part has just made the review harder.

[Greg Isenberg proposes six workshop roles](@greg) for hardware agents. Start with one assistant and six kinds of output. Split off a role when it needs different permissions or someone else needs to review its work. If every assistant can change what counts as a pass, adding more reviewers won’t protect you.

## roles | What can each agent change?

Treat permissions as limits on files, services and credentials. A sentence asking an agent to stay out of the purchasing account is a poor substitute for keeping the account disconnected. Give each task a working copy of the approved inputs and a destination for proposals.

| Role | May write | Required before the next step |
| Design | Proposed CAD and circuit changes | Before and after drawings showing changed dimensions and adjoining parts |
| Manufacturability | Findings against dated shop rules | Rule reports and a named reviewer for each exception |
| Sourcing | Candidate parts and a draft bill of materials | Exact manufacturer numbers and drawings for every substitution |
| Firmware | A candidate build and test log | Board revision, pin assignments and observed response to a known input |
| Cost | A cost sheet for the proposed quantities | Dated assumptions for scrap, packing, labor and delivery |
| Order | A local draft package | File list, recipient, quantity and a separate approval record |

For the counter, the designer needs a side view through the button. The person sourcing the switch needs its drawing and the pattern of pads on the board. Neither needs the customer’s address. The order role can assemble an archive without permission to upload it. Give the reviewer access to the original drawings and the reports produced by the checks.

Compare [AI tools for printed circuit boards](/blog/ai-pcb-design-tools) by what a reviewer can inspect. [Seeed Studio’s KiCad MCP server](@seeed) lets an assistant trace connections in a design. Ask which input the switch reaches, then compare the answer with the original wiring table. Our [KiCad MCP guide](/blog/kicad-mcp) explains how to test that connection between the assistant and the editor.

## authority | Where does the expected answer come from?

Write the acceptance conditions before asking for a patch. In this example a resting key must leave the switch released, an ordinary press must register once, and the key must return when a finger lifts. Set mechanical limits using the switch drawing, the housing dimensions and the agreed feel of the assembled product.

Keep the original pin map, approved manufacturer part numbers (MPNs), supplier rules and test fixtures in a location the drafting task cannot change. A reviewer can update them through a separate decision. If a replacement requires more travel, the request should say which requirement would change and which old test would fail.

Suppose a script reads the current circuit and writes a list of expected connections, then compares that list with the same circuit. If two wires are swapped in the design, both lists will contain the same mistake. The [worked adapter board](/blog/prompt-to-pcb-design#fault) shows how an independent wiring table catches the mistake.

## gate | Make a clean report mean something precise

At the Bits stage, keep the electronics, housing and firmware for each revision together. If you use [atopile](@ato) or [tscircuit](@tsrepo) to describe circuits in code, ask the assistant to show the changed lines and a drawing. Can you find the same switch in both?

For the case, [CadQuery](@cad) can export a solid model. In a [build123d](@b123doc) project, dimensions can be variables in a Python program. Give the stem height a name and make two versions with the lid in exactly the same position. The extra gap should be visible when you compare the two versions.

At the DFM Gate, check whether the design is ready to make. For a KiCad board, run the electrical rule check on the circuit diagram and the design rule check on the layout. The electrical check (ERC) can flag wiring problems. The layout check (DRC) covers details such as the gaps between copper tracks. [KiCad’s command-line guide](@cli) describes how to make violations stop an automated job. Record which warnings count and which rules you excluded.

Before trusting the automation, use a disposable copy with a deliberate clearance violation. Confirm the expected rule appears and the release stops. Remove a required input and run again. A missing report, a crashed checker and a clean report should lead to three different messages. Only the clean one should advance.

Now check the parts list. [LCSC](@lcsc) lists tactile switches, the kind that click when pressed. Have the assistant put each candidate’s exact manufacturer part number next to the approved one. Ask for the drawing that gives the stem height. Stock availability alone can’t settle the choice.

SW1 is the label for the first switch on this board. Find SW1 once in the list of parts to fit and once in the file telling the assembly machine where to put them. Even if the labels match, a new part number reopens the fit check.

## travel | A calculation the circuit editor can’t do for you

Here’s a hypothetical check for the desk counter. Suppose the key can travel 1.4 mm before it hits the case. The air gap above the original switch can be as large as 0.4 mm. The switch drawing allows up to 0.8 mm of travel before it registers. That leaves 0.2 mm of travel in the tightest case under these assumptions.

A stem 0.5 mm shorter increases the largest gap to 0.9 mm. Now the key may need 1.7 mm of movement and the case allows 1.4 mm. The proposed substitution fails by 0.3 mm. Save that calculation with the part change. The next sourcing pass can rule out the same stem before anyone edits the board.

Do the opposite check for the tallest stem. Can the lid hold the switch down at rest? Can a hard press push the stem farther than the manufacturer allows? Review force limits too. Then build a sample and observe the switch signal and display together. Two counts from one press suggest a different problem from a key that never reaches the stem. For connected products, specify [what an agent can observe after a press](/blog/agent-native-hardware).

## handoff | Who decides what gets made?

At the Atoms stage, [KiBot](@kibot) can generate manufacturing files from a KiCad project. Start in an empty folder so last week’s files can’t slip into the order. Include the board layers and drills, placement data, bill of materials, enclosure export and firmware identifier as appropriate. Attach the reviewer’s decision to this exact list. A later substitution or regenerated file reopens the affected checks.

Ask a person to compare the archive with the supplier preview and authorize the recipient, quantity and payment separately. [Reviewing a JLCPCB order](/blog/how-to-order-pcb-from-jlcpcb) covers that last inspection. For [custom print orders](/blog/print-on-demand-3d-printing), include the buyer’s confirmed dimensions and the version of the generator as well.

If you’re following the [first-build walkthrough](/blog/what-is-vibe-manufacturing), add just one rule this week. Pick the mistake you’d most regret repeating and make a known bad example stop the next build. For [a hardware startup](/blog/ai-hardware-startup-after-cheap-design), being able to show why you refused a cheaper switch is valuable when the same offer comes back six months later.

## faq | Frequently asked questions

? Do I need six AI agents for a hardware project? | No. One assistant can draft several artifacts. Split roles when access, review ownership or the cost of sharing context makes it useful.
? Can another AI agent approve the design? | A second agent can find discrepancies. Keep the acceptance criteria independent, run repeatable checks and assign unresolved engineering decisions to a qualified person.
? Does a clean board layout check mean the board works? | It means the checker found no reportable violations under the chosen settings. Compare connectivity with the intended circuit and test the assembled product.
? When should an order be put on hold? | Pause if a report is missing, an exception is unexplained, a part number changes or the files differ from the approved package.`
