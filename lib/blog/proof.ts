export default `An AI hardware startup can spend less time getting to a first design. The best business opportunities are in the questions that keep coming back after that design exists. Which version fits? Can a second shop make it? What happens when a part fails, and who pays to put it right?

! The [December 25 ShipAtoms snapshot](/blog/downloads/catalog-2026-12-25.json) covers 357 repositories. Of the 13 with a recorded license and fabrication file, five have examples of both STEP solids and STL meshes.
! [Zoo’s Zookeeper guide](@zoo) describes rebuilding editable models from imported geometry. The software infers dimensions and constraints, so Zoo advises checking critical measurements against the original.

## reorder | What would a buyer still need if you gave away the drawing?

Imagine a school that orders fitted trays for sets of drawing pens. In September the buyer wants another batch “just like last year.” The pen maker has kept the name on the box and changed the cap. The new pen sits a little higher. Close the drawer and it takes the cap off.

In this hypothetical sale, a photo of both caps beside a ruler could prevent a bad order. A promise to replace the tray if you recommend the wrong one gives the school a reason to choose you.

[Greg Isenberg’s essay on manufacturing](@greg) makes the case that one person can now take on work that once needed a team. Assume your competitor gets the same head start. Which questions can you answer better after a year in business than they can on their first day?

## opportunities | Six places to look for a hardware business

Our [introduction to vibe manufacturing](/blog/what-is-vibe-manufacturing) follows a first build. For a circuit board, ask to see the [BOM and placement check](/guides/electronics-bom-and-component-sourcing) for that revision. For a founder, the question is what you learn from that build that helps you win the next sale.

| Opportunity | Where to invest first |
| Products sold as files or printed on demand | Give away a sample that checks fit. Charge for the full design or the finished part once the buyer knows it will fit. |
| Hard-to-find spares and accessories | Collect photos of near-identical versions. Knowing which one to decline can save two shipments. |
| AI design and verification | Offer a design review with every edit. Show which dimensions moved, which stayed fixed and who checked them. |
| Devices that agents can operate | Sell a reading the customer can act on, such as the weight of stock left in a bin. |
| Factory handoff | Make it possible for a second supplier to quote and inspect the same drawing without calling the designer. |
| Economics and safety | Price a failed order before pricing a successful one. If a failure could hurt someone, budget for qualified safety review before quoting. |

A [print-on-demand service](/blog/print-on-demand-3d-printing) might start by showing the same organizer in three widths. [Slant 3D](@slant) quotes quantities of a single uploaded design. If each width needs a different file, ask how the shop groups orders before promising a volume discount.

A seller of [replacement parts](/blog/3d-printed-replacement-parts) could start with [iFixit’s repair guides](@ifixit). Look for the step where the owner can finally see the part number. Can you teach them to identify the right version without taking the machine apart? Check [US product recalls](@cpsc) before you offer a repair. An official remedy may already exist.

For [agent-connected devices](/blog/agent-native-hardware), try writing the answer you expect the customer to hear. “The bin got lighter” and “someone took the last box of screws” require different evidence. [Home Assistant’s state records](@hastate) give you a way to investigate when a reading was reported. You still need to decide what the instrument actually measured.

## bottlenecks | Which part of the business got cheaper?

Pick the oldest order you couldn’t accept. In these hypothetical cases, what would it cost to say yes?

| Constraint | What’s holding up the order? | Useful next expense |
| Design | A camera cable catches on the bracket | A revised cable path in the model |
| Verification | Nobody knows if the plug can come out | A short print of the opening and a real plug |
| Demand | A shop likes the sample but hasn’t seen a price | A trial price including delivery |
| Production consistency | A second shop bends the tab differently | A drawing showing where to measure the finished bend |
| Distribution | Owners can’t tell which version to buy | A side-by-side photo of the mounting holes |

For example, [SendCutSend](@scc) offers sheet cutting and bending. Before getting a quote for a camera bracket, mark the distance from the mounting face to the cable opening on the finished bend. A shop could cut the flat outline exactly as drawn and still leave the plug trapped. Agree on how to check that distance while changes are cheap.

## catalog | What do open tools leave behind?

Follow one change through Bits → DFM Gate → Atoms. The Bits are the editable design files. [atopile](@ato) describes circuits in code, [CadQuery](@cqrepo) builds mechanical shapes in Python and [ESPHome](@ghesp) turns a configuration into software for a device. If [Zoo](@zoo) rebuilds a model for you, try the [text to CAD exercise](/blog/text-to-cad). Move one hole and check what else moves.

At the design for manufacturing gate, compare the drawing with what the shop can make. [KiCad](@cli) can check electrical connections and board layout rules. An [independent review of an agent’s work](/blog/ai-agents-for-hardware-design) also needs the exact manufacturer part number and the range of sizes the shop may deliver. Two sockets can have the same pin spacing and different plastic housings.

At the Atoms end, follow the manufacturing files to the physical piece. The [BoxTurtle repository](@box) includes both source designs and printable files for a filament changer. If you wanted to alter one foot, could you find its editable model and match it to the file sent to the printer?

We asked a narrower question of the [December 25, 2026 catalog](/blog/downloads/catalog-2026-12-25.json). How often do the file records show both a solid model for exchanging geometry and a mesh suitable for slicing into print layers?

Count distinct IDs in repositories and designTools to get 357 projects and 46 design tools. The 13 entries under evidence each record a license file and a STEP or STL file at a specific revision. ShipAtoms calls this Atom-Ready. Group those 13 by file extension, treating .stp and .step as one format. Count each project once.

| Formats recorded | Repositories | What to look for next |
| STEP alone | 3 | A print export with the right units |
| STL alone | 5 | The editable model behind the mesh |
| Both | 5 | Whether the two files describe the same part |

A solid for a base and a mesh for a lid would count as both. The 13 records cover 3.64% of the catalog. That’s a measure of our documentation. To estimate factory success rates, you’d need to follow actual builds through inspection.

## reuse | When should you repeat a test?

Keep each result next to the change that would make you doubt it. A new plug calls for another insertion test. A new bending shop calls for a first piece measured against the drawing. A firmware update that changes how a scale reports its readings calls for a test with a known weight.

Keep the order number, revision, supplier and inspection result together. If you learn that a batch of sockets was taller than expected, you can contact the people who received those units.

## economics | How much is a better question worth?

Return to the hypothetical school order. Suppose eight of 100 trays need replacing at $30 each in materials, postage and staff time. A paper gauge for identifying the cap costs $90 to design and $0.60 per tray to include. That’s $150 for the run. It has to prevent five replacements to pay for itself.

Read the return notes. If six buyers measured the outside of the drawer and only two confused the caps, even a perfect cap gauge saves just $60. Spend the money on a better measuring diagram.

## promise | Write the reorder page first

Show a returning buyer how to identify the product, what changed since the previous version and what you’ll do if it fails. Give the page and an old invoice to somebody who didn’t design it. Every time they need to call the designer, write down the missing fact. That list is a good place to spend the hours AI saved you.

## faq | Frequently asked questions

? What should an AI hardware startup prototype first? | Pick the uncertainty that could cancel the sale. A clearance gauge, a sample purchase order and a packaging trial answer different questions.
? Is a public design still commercially useful? | Buyers may pay for variant selection, inspection, delivery and support. Check the terms for every design you intend to use.
? Does Atom-Ready mean a part has passed testing? | No. It records file and license evidence at a particular revision. Fit, durability and safety need their own evidence.
? When should I add another variant? | Identify the buyers, the extra checks and how a customer will recognize the new version. Estimate support costs before taking orders.`
