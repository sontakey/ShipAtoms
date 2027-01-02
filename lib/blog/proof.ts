export default `AI gets a hardware startup to a first design faster. The business is in the questions that follow. Which version fits? Can a second shop make it? Who pays when it fails?

! The [December 25 ShipAtoms snapshot](/blog/downloads/catalog-2026-12-25.json) covers 357 repositories. Of the 13 with a license and fabrication file, five have both STEP and STL.
! [Zoo’s Zookeeper guide](@zoo) rebuilds editable models from imported geometry. It infers dimensions, so Zoo advises checking critical ones against the original.

## reorder | What would a buyer still need if you gave away the drawing?

Say a school reorders pen trays “just like last year,” but the pen maker changed the cap and the drawer now pulls it off. A photo of both caps beside a ruler prevents the bad order. A promise to replace a wrong tray wins the sale.

[Greg Isenberg’s essay on manufacturing](@greg) argues one person can now do a team’s work. So can your competitor, so build what a year teaches you.

## opportunities | Six places to look for a hardware business

Start from our [introduction to vibe manufacturing](/blog/what-is-vibe-manufacturing) and the [BOM and placement check](/guides/electronics-bom-and-component-sourcing).

| Opportunity | Where to invest first |
| Products sold as files or printed on demand | A free fit sample, then charge for the full design or part. |
| Hard-to-find spares and accessories | Photos of near-identical versions. Knowing what to decline saves two shipments. |
| AI design and verification | A review with every edit: what moved, what stayed, who checked. |
| Devices that agents can operate | A reading the customer can act on, like the weight of stock in a bin. |
| Factory handoff | A drawing a second supplier can quote and inspect without the designer. |
| Economics and safety | Price a failed order first. If failure could hurt someone, budget for qualified safety review before quoting. |

For [print on demand](/blog/print-on-demand-3d-printing), [Slant 3D](@slant) quotes per uploaded design, so three widths may mean three quotes.

For [replacement parts](/blog/3d-printed-replacement-parts), [iFixit’s repair guides](@ifixit) show where the part number is. Check [US product recalls](@cpsc) first.

For [agent-connected devices](/blog/agent-native-hardware), “the bin got lighter” and “someone took the last box of screws” need different evidence. [Home Assistant’s state records](@hastate) show when a reading arrived, not what was measured.

## bottlenecks | Which part of the business got cheaper?

Price a yes to the oldest order you turned down.

| Constraint | What’s holding up the order? | Useful next expense |
| Design | A camera cable catches on the bracket | A revised cable path |
| Verification | Nobody knows if the plug comes out | A short print and a real plug |
| Demand | A shop likes the sample, has no price | A trial price with delivery |
| Production consistency | A second shop bends the tab differently | A drawing of where to measure the bend |
| Distribution | Owners can’t tell which version to buy | A photo comparing mounting holes |

Before [SendCutSend](@scc) quotes a bracket, mark the face-to-opening distance on the finished bend. A perfect flat cut can still trap the plug.

## catalog | What do open tools leave behind?

Follow one change through Bits → DFM Gate → Atoms. Bits are editable files from [atopile](@ato) for circuits, [CadQuery](@cqrepo) for shapes and [ESPHome](@ghesp) for device software. With [Zoo](@zoo), try the [text to CAD exercise](/blog/text-to-cad): move one hole and see what else moves.

At the DFM gate, [KiCad](@cli) checks connections and layout rules. An [independent review of an agent’s work](/blog/ai-agents-for-hardware-design) also needs exact part numbers and tolerances, since two sockets can share a pin pitch and differ in housing.

At the Atoms end, the [BoxTurtle repository](@box) ships source and printable files for a filament changer, so you can match each model to its print.

The [December 25, 2026 catalog](/blog/downloads/catalog-2026-12-25.json) has 357 projects and 46 design tools. Thirteen record a license and a STEP or STL file at a set revision, which we call Atom-Ready. Here they are by format (.stp and .step as one).

| Formats recorded | Repositories | What to look for next |
| STEP alone | 3 | A print export with the right units |
| STL alone | 5 | The editable model behind the mesh |
| Both | 5 | Whether both files describe the same part |

A solid base and a mesh lid count as both. The 13 are 3.64% of the catalog. That measures our documentation, not factory success.

## reuse | When should you repeat a test?

Store each result with the change that would void it. A new plug needs an insertion test, a new bending shop a measured first piece, a scale firmware update a known-weight test.

Keep order, revision, supplier and inspection together to trace a bad batch.

## economics | How much is a better question worth?

Say eight of 100 school trays need replacing at $30 each. A cap gauge costs $90 to design plus $0.60 per tray, $150 for the run. It pays off at five prevented replacements.

Read the return notes first. If six buyers measured the drawer wrong and two confused caps, a perfect gauge saves $60. Fix the measuring diagram instead.

## promise | Write the reorder page first

Show how to identify the product, what changed and what you’ll do if it fails. Test it on someone who didn’t design it. Each question they can’t answer is where the saved hours go.

## faq | Frequently asked questions

? What should an AI hardware startup prototype first? | The uncertainty that could cancel the sale. A clearance gauge, a sample purchase order and a packaging trial answer different questions.
? Is a public design still commercially useful? | Yes. Buyers pay for variant selection, inspection, delivery and support. Check each design’s terms.
? Does Atom-Ready mean a part has passed testing? | No. It records file and license evidence at one revision. Fit, durability and safety need their own evidence.
? When should I add another variant? | When you know the buyers, the extra checks and how customers will tell it apart. Estimate support costs first.`
