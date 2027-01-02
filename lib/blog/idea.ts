export default `Vibe manufacturing means you describe an object to an AI assistant, revise the files it makes and build a sample to test it. If a scanner catches on its new dock, measure where and fix that dimension.

! [BenchCAD 2.0](@bench) scored its best model at 0.59 out of 1 across 100 held-out Core cases. That is benchmark performance, not factory yield.
! [Slant 3D’s published interface](@slant) returns quotes at 1, 100 and 1,000 units for an STL upload. Those quantities offer different views of the same part.

## workflow | How do you get from a prompt to a working part?

1. Describe the job: “Make a dock I can lift the scanner out of with one hand. Ask me for missing dimensions.”
2. Measure the sleeved scanner, its cable path and where the dock may touch.
3. Get editable geometry. Change the sleeve width; the cable channel should stay put.
4. Print a [test section](@pfit) of the tightest opening. Note where it rubs.
5. Build the full dock. Test insertion, removal and charging. Save the passing revision with a photo and measurements.

For a device with a circuit, see the [vibe hardware guide](/guides/vibe-hardware).

## examples | What can you make?

These documented open projects are good starting points. We don’t assume their authors used AI. The last column is your first fit check.

| Object and project | What to inspect upstream | First physical check |
| [Drawer organizer](/projects/kennetek--gridfinity-rebuilt-openscad) | [Gridfinity bin and baseplate files](@grid) | Seat one bin in the base and close the drawer. |
| [Electronics enclosure](/projects/szymswiat--cq-enclosure) | [CadQuery housing and screw options](@mould) | Fit the board and check that the lid clears the tallest connector. |
| [Touchscreen mount](/projects/akuehlewind--esphome-touch-display-mount) | [Display project and assembly notes](@mount) | Plug in the cable and touch the corners with the display mounted. |

[Google’s explanation of vibe coding](@vibecode) covers AI that writes software. Here the output has to fit a real object. [Paperless Parts](@quoting) uses AI to quote shop jobs, but a quote can’t tell you whether the sleeve will snag.

## problem | What is vibe manufacturing in practice?

A repair shop has a row of older scanners in rubber sleeves. The only cradle on sale fits the newer model, and the sleeve catches on its lip.

So “make a scanner dock” is not enough. Write the acceptance test instead: with the sleeve on, the scanner slides in and out with one hand, the cable stays in its channel and the original charger stays intact.

The [Wi-Fi dog door Nikita Bier described](@nikita) and [Greg Isenberg’s essay](@greg) asked who builds products whose key specs belong to one home. Isenberg’s [companion playbook](@play) starts with measurement. Start with a passive cradle, not a lock. Its failures are easy to see.

## origins | How does vibe coding for hardware turn bits into atoms?

The idea goes back to Nicholas Negroponte’s [Being Digital](@book): a file travels, the scanner stays on your desk. [MIT’s Center for Bits and Atoms](@mit) studies that boundary. Chris Anderson’s [Wired essay on the maker movement](@wired) described designers reaching factories through the web.

Vibe hardware adds a conversation. Ask for a new lip, read the change in the source and print the part that touches the sleeve. At the DFM gate, where you check that a design can be made, show the measured fit the way you would show a passing test.

## shifts | Why can a software builder do this now?

The tools now share a revision history. [OpenSCAD](@scad) places a slot in code, [CadQuery](@cadd) builds parts in Python, [Zoo](@zoo) makes editable models from a chat and a [scan-to-CAD service](@scans) recovers lost shapes. When you compare [AI hardware design tools](/collections/ai-hardware-design), move one face and check that the locating surfaces stay put.

[SendCutSend](@scc) quotes sheet parts online. [JLCPCB](@buy) reads board files. A quote page is not an API, so check the docs before promising automated reorders.

A board running [ESPHome](@ghesp) can report a switch to [Home Assistant](@ha), but prove the dock first. Then print the contact section, [check the toolpaths](@slicer) and try the real scanner. A borrowed printer works.

## files | Which files should you keep in a hardware project?

Each file below stops a plausible but wrong edit.

| File or folder | What belongs there | What it prevents |
| requirements.md | Photo of the sleeved scanner and the one-hand removal test | Optimizing the bare scanner |
| factory-rules/ | Dated process notes and supplier links | Using a sheet-metal rule on a printed lip |
| materials.md | Candidate material, cleaning exposure and open questions | Silently substituting a different plastic |
| library/ | Measured cable end, mounting pattern and source models | Redrawing the plug from memory |
| tests/ | Clearance section, fit notes and pass criteria | Approving a render as proof of fit |
| build-log.md | Revision, machine profile, failures and disposition | Repeating an old experiment |

Keep the model and parameters beside it. Write change requests like “move the cable exit to the left for this shelf, preserve the rear mounting face.” Overlay old and new solids, and if the slot width also changed, ask why.

The [Gridfinity OpenSCAD project](/projects/kennetek--gridfinity-rebuilt-openscad) shows a reusable design family. Its [upstream options](@grid) separate the dimensions you can vary from the interfaces that must stay fixed. Do the same in your files.

## gate | How do you know the design is ready to make?

Treat the move from [bits to atoms](/glossary/bits-to-atoms) as a decision with evidence. For a circuit, run the [electrical and layout checks](/glossary/erc-drc). For the dock, measure the exported opening and move the plug along its real path.

A second prompt to the same assistant shares the first one’s blind spots. Check with a ruler, a separate clearance calculation and a test print. When [agents divide the design work](/blog/ai-agents-for-hardware-design), keep the acceptance test out of their reach.

[BenchCAD’s assembly analysis](@bench) found that for three models, 83–96% of zero-scoring part types had the right shape in the wrong place. That is not a reject rate, but it is a warning: a correct cable channel can land on the wrong wall.

Keep load-bearing and safety parts out of casual approval. Have a qualified engineer set the loads and tests.

## market | Is a product for one customer worth building?

One person needs one dock, a repair network needs 50 and a reseller hopes to sell 500. Ask the person for the device, the network how many sleeve versions it has and the reseller who handles wrong-size returns.

Two-star reviews are leads, not market size. “Too tight with the case on” points to a measurement. “Broke after a week” points to a test.

Narrow parts pay when you know where owners gather. A good [test for a hardware startup](/blog/ai-hardware-startup-after-cheap-design#reorder): what would the buyer still need from you if a competitor had the drawing?

## money | How do you price a custom part before prototyping?

Add up per-sale costs: material, machine time, failed attempts, packing and absorbed shipping. Call it C. With fees f and target margin m as fractions of price, the floor price is C ÷ (1 − f − m).

Ten minutes of packing per order is 1,000 minutes, or 16 hours and 40 minutes, per hundred orders. Keep fixed fees in C and don’t count them twice as a percentage.

Track cash dates too: tooling payments, nonrefundable material and incoming customer money. A profitable batch can still leave you short. Compare a finished dock, a kit and a file on support load, and check the license before sharing changes.

## scale | What changes between the first part and the ten-thousandth?

At scale, ask whether another operator can repeat the good unit. Ask a shop how it defines a defect, what it inspects and what its reject rate covers. Ask for a sample inspection record.

Give each unit an ID tied to its model revision, parameters, material batch and measured fit, so replacements match. For [print-on-demand orders](/blog/print-on-demand-3d-printing#arithmetic), check dimension combinations first.

For a connected version, keep a physical override and plan for Wi-Fi dropping. A missing message never proves an action worked. The [Home Assistant examples](/blog/esp32-home-assistant-projects) start with observation only.

Test the smallest doubtful interface first, then use the [vibe manufacturing catalog](/vibe-manufacturing) to pick software.

For a full build, follow the [prompt-to-hardware playbook](/guides/prompt-to-hardware-prototype) and the [handoff to an assembler](/guides/prototype-to-manufacturing).

Keep the [parts list and placement files](/guides/electronics-bom-and-component-sourcing) with the case revision, and plan the [engineering, design and production checks](/guides/evt-dvt-pvt).

## faq | Frequently asked questions

? What is vibe manufacturing? | You turn a conversation into editable design files, check them against real constraints and make a reviewed version. Each fit test feeds the next change.
? Why print only part of the model first? | Prusa’s modeling guide explains how orientation and clearance affect fit. A short section printed in the intended orientation tests the joint before you spend material on the whole case.
? Which files should I ask for if I want to change the size later? | Ask for the editable source and its parameters along with the printable export. Gridfinity Rebuilt keeps separate OpenSCAD files for bins and bases, so you can see which side of the joint you are changing.
? What is vibe modeling? | Here it means describing a part and revising the model with an assistant. Manufacturing also means choosing how to make it and checking the physical result.
? Is vibe manufacturing the same as vibe coding? | Both can start with a conversational draft. Hardware adds a physical acceptance test and a release package that names exactly what gets made.
? Can I start without a 3D printer? | Yes. Sketch the interface at actual size, then borrow a machine or use a print service for the first fit check. Keep the source file so you can revise it.
? Can I sell a modified open hardware file? | Check the license for the design files and any third-party parts in them. A public repository alone does not give permission to redistribute a modified design.
? What should I ask an AI designer for first? | Ask for the missing measurements and a proposed acceptance test. Fix those before you ask for geometry.`
