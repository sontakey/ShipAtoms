export default `Vibe manufacturing means describing an object to an AI assistant, revising the design files it produces and making a physical sample to check the result. If a scanner catches on the lip of its new dock, measure where it catches and change that dimension in the model.

! [BenchCAD 2.0](@bench) scored its best model at 0.59 out of 1 across 100 held-out Core cases. This measures performance on benchmark tasks, not factory yield.
! [Slant 3D’s published interface](@slant) returns quotes at 1, 100 and 1,000 units for an STL upload. Those quantities offer different views of the same part.

## workflow | How do you get from a prompt to a working part?

1. Describe the job. “Make a dock I can lift the scanner out of with one hand. Ask me for missing dimensions.”
2. Measure the scanner with its sleeve on. Mark the cable path and the surfaces the dock can touch.
3. Ask for editable geometry. Change the sleeve width in the file and check that the cable channel stays put.
4. Make a [test section](@pfit) through the tightest opening. Try the real scanner and record where it rubs.
5. Revise the opening, then make the complete dock. Check insertion, removal and charging with the usual cable. Save the passing revision with a photo and the measurements.

For a device with a circuit inside, follow the [vibe hardware guide](/guides/vibe-hardware) to check the wiring and firmware together.

## examples | What can you make?

These open projects show the kinds of objects you can adapt. Their authors document the designs. We make no assumption about whether they used AI. The last column suggests a first check for your version.

| Object and project | What to inspect upstream | First physical check |
| [Drawer organizer](/projects/kennetek--gridfinity-rebuilt-openscad) | [Gridfinity bin and baseplate files](@grid) | Seat one bin in the base and close the drawer. |
| [Electronics enclosure](/projects/szymswiat--cq-enclosure) | [CadQuery housing and screw options](@mould) | Fit the board and check that the lid clears the tallest connector. |
| [Touchscreen mount](/projects/akuehlewind--esphome-touch-display-mount) | [Display project and assembly notes](@mount) | Plug in the cable and touch the corners with the display mounted. |

[Google’s explanation of vibe coding](@vibecode) describes asking AI to produce software. Here the output has to fit another object. There is also a separate job for AI inside a machine shop. [Paperless Parts](@quoting) covers estimating and quoting work from a customer’s design. A quote answers what a job might cost. It cannot tell you whether the sleeve will snag.

## problem | What is vibe manufacturing in practice?

Imagine a repair shop with a row of handheld scanners. Each evening someone balances the scanners on a shelf, pushes the charging leads into place and hopes nobody knocks them loose. A replacement cradle exists for the current model. The shop has the previous generation, all wearing rubber sleeves.

“Make a scanner dock” sounds like a reasonable prompt. Watch someone put the scanner away and you may catch the actual problem. The sleeve catches on the lip. The worker has to hold the cradle down with the other hand to get the scanner out. A model of the bare device would give you a beautiful drawing of the wrong product.

Start with an acceptance test. With its usual sleeve fitted, the scanner slides home with one hand. The cable stays in its channel. The worker can take the scanner out without lifting the dock. Keep the original charger intact. Those sentences are already more valuable than a page of style instructions.

The [Wi-Fi dog door Nikita Bier described](@nikita) and [Greg Isenberg’s essay](@greg) made a similar question interesting. Who makes a product when its most important specifications belong to one home? Isenberg’s [companion playbook](@play) starts with measurement. For a first build, pick something less consequential than a lock. A passive cradle gives you a useful failure you can see and fix.

## origins | How does vibe coding for hardware turn bits into atoms?

The distinction goes back to Nicholas Negroponte’s [Being Digital](@book). A file can travel to another workshop while the physical scanner stays on your desk. [MIT’s Center for Bits and Atoms](@mit) studies that boundary between information and physical fabrication. Chris Anderson’s [Wired essay on the maker movement](@wired) described designers reaching factories through the web.

What people now call vibe hardware adds a conversation to that process. Ask for a different lip, read the change in the source and print the section that touches the sleeve. A software reviewer might ask for a passing test before merging a pull request. At the DFM gate, where you check whether a design can actually be made, the reviewer should be able to point to the measured fit.

## shifts | Why can a software builder do this now?

Several separate jobs can now share a revision history. An [OpenSCAD program](@scad) can describe where a slot goes. [CadQuery](@cadd) lets you build parts in Python. [Zoo](@zoo) describes generating editable models from a conversation. A [scan-to-CAD service](@scans) can help recover a starting shape when drawings are gone. When comparing [AI hardware design tools](/collections/ai-hardware-design), try moving one face and check that the surfaces that locate the object stay fixed.

The handoff to a shop has changed too. [SendCutSend](@scc) offers online quoting for sheet parts. [JLCPCB](@buy) reads dimensions and layer counts from uploaded board files. Some suppliers go further and expose quoting tools to software. An instant quote page and a documented API are different capabilities. Before promising somebody an automated reorder, look for the actual operation in the supplier’s documentation.

Then there is the small matter of sensing what happens. A development board running [ESPHome](@ghesp) can report a switch state to [Home Assistant](@ha). That makes a removable “scanner present” indicator a separate experiment. The dock can earn its place on the shelf before anyone invests a day in firmware.

A desktop printer closes the loop. Print a short section that touches the sleeve. [Look at the toolpaths](@slicer), then try the real scanner in the cooled piece. Change the offending face while you still remember how it caught. You can do that with a borrowed machine or a maker space. Owning a printer is optional.

## files | Which files should you keep in a hardware project?

Give the next person enough context to reject a plausible but wrong edit. Here is a workshop folder for the cradle. The file names are suggestions. Each has a decision attached.

| File or folder | What belongs there | What it prevents |
| requirements.md | Photo of the sleeved scanner and the one-hand removal test | Optimizing the bare scanner |
| factory-rules/ | Dated process notes and supplier links | Using a sheet-metal rule on a printed lip |
| materials.md | Candidate material, cleaning exposure and open questions | Silently substituting a different plastic |
| library/ | Measured cable end, mounting pattern and source models | Redrawing the plug from memory |
| tests/ | Clearance section, fit notes and pass criteria | Approving a render as proof of fit |
| build-log.md | Revision, machine profile, failures and disposition | Repeating an old experiment |

Keep the model and its parameters beside that folder. A useful change request reads “move the cable exit to the left for this shelf, preserve the rear mounting face.” Review the changed dimensions in the source and overlay the old and new solids against the same mounting surface. If the assistant also changed the slot width, ask why before printing.

The [Gridfinity OpenSCAD project](/projects/kennetek--gridfinity-rebuilt-openscad) is a useful example of a reusable design family. Read its [upstream options](@grid). Try to identify the dimensions a user can vary and the interfaces that have to stay fixed for another part to fit. Make that distinction explicit in your own files.

## gate | How do you know the design is ready to make?

Treat the move from [bits to atoms](/glossary/bits-to-atoms) as a decision with evidence. On a circuit, run the editor’s [electrical and layout checks](/glossary/erc-drc) with the right rules. On the dock, measure the opening in the exported solid and check the cable path. Place the plug in its installed position, then move it through the path your fingers will use.

A second prompt to the same assistant can help find questions. It shares the first prompt’s assumptions. If neither prompt mentions the rubber sleeve, both answers can agree perfectly. A ruler across the sleeve, an independent clearance calculation and a physical test attack the problem from different directions. The same principle applies when [agents divide the design work](/blog/ai-agents-for-hardware-design). Keep the acceptance test outside the files they can edit.

[BenchCAD’s assembly analysis](@bench) makes the distinction concrete. For three models the authors examined, 83–96% of part types that scored zero had the right shape in the wrong place. That percentage describes a subset of failed part types. It says nothing about how often your printer produces a reject. A model can draw a cable channel correctly and put it on the wall facing the shelf.

Keep load-bearing, protective and safety-related designs out of a casual approval process. A passed rule report records what was checked. Ask a qualified engineer to define the loads and validation work before trusting a part with someone’s safety.

## market | Is a product for one customer worth building?

Consider three hypothetical audiences. A retired scanner needs one dock. A repair network needs 50. A specialist reseller thinks it could sell 500. Each conversation calls for different evidence. For the individual, ask for the actual device. At the network, find out how many sleeve versions are in use. With a reseller, ask who handles the return when a customer orders the wrong size.

Look at two-star reviews of an existing accessory. “Too tight with the case on” suggests a measurement. “Broke after a week” suggests a test, but tells you very little about the cause. Write the complaint beside a proposed test and ask an owner to demonstrate the motion. A review is a lead. Repetition in a reviews feed does not measure market size.

A missing knob on discontinued gear, a cable guide for an expensive camera and a label holder for a particular shop cart can all reward narrow knowledge. The advantage is knowing where owners gather and which detail bothers them enough to pay for a fix. Find a way to reach that person before designing the packaging. A useful [test for a hardware startup](/blog/ai-hardware-startup-after-cheap-design#reorder) is to ask what that buyer would still need from you if a competitor had the drawing.

## money | How do you price a custom part before prototyping?

Write down the costs that stay fixed per sale, including material, machine time, failed attempts, packing labor and any shipping you absorb. Call the sum C. Let f be fees charged as a fraction of the selling price and m the contribution margin you want, also a fraction of price. Then price times (1 − f − m) must cover C. Divide C by that positive remainder to find the floor under those assumptions.

If a hypothetical order takes ten minutes to pack, a hundred orders consume 1,000 minutes, or 16 hours and 40 minutes. Time a trial pack before treating that job as free. Keep fixed transaction fees in C. If an ad costs a fixed amount per sale, counting it again as a percentage inflates your floor.

Draw a second line for cash. Mark the date you pay for tooling, when material becomes nonrefundable and when customer funds become available. A profitable batch can still leave you unable to pay for the next one. Compare selling the finished dock, a kit with customer assembly and a customizable file. Price the support burden of each and check the license before distributing changes.

## scale | What changes between the first part and the ten-thousandth?

At production scale the question becomes whether another operator can reproduce the good unit. Ask a prospective shop how it defines a defect, which dimensions it inspects and what population its reported reject rate covers. Ask for a sample inspection record. An average across unrelated jobs cannot answer whether your narrow slot stays in tolerance.

Give each custom unit an identifier tied to an immutable record of the model revision, parameter file, material batch and measured fit. Archive the export and the approved drawing. If a replacement arrives months later, you need to know which geometry the customer received, even if the default model has changed. For [print-on-demand orders](/blog/print-on-demand-3d-printing#arithmetic), check combinations of dimensions before accepting them. A narrow tray may fit the shelf and leave too little room for its dividers.

For a connected version, publish the supported actions and the current measured state separately. Keep a physical override and define the behavior when Wi-Fi disappears. A missing message must never count as proof that a physical action succeeded. The [Home Assistant examples](/blog/esp32-home-assistant-projects) start with observation so you can practice handling stale data without controlling a lock.

Pick the smallest doubtful interface and test it first. The [vibe manufacturing catalog](/vibe-manufacturing) helps choose software once you know what file you need. For the scanner, that first deliverable is still a small piece of plastic you can try with one hand.

For a complete build, follow the [prompt-to-hardware playbook](/guides/prompt-to-hardware-prototype) through the first board and the [handoff to an assembler](/guides/prototype-to-manufacturing).

If the dock gains a custom charging board, keep the [parts list and placement files](/guides/electronics-bom-and-component-sourcing) with the case revision. Before repeating the build, decide which [engineering, design and production checks](/guides/evt-dvt-pvt) it needs.

## faq | Frequently asked questions

? What is vibe manufacturing? | It is a way to design physical products by turning a conversation into editable files, checking them against real constraints and making a reviewed version. A fit test feeds the next change.
? Why print only part of the model first? | Prusa’s modeling guide explains how orientation and clearance affect fit. A short section in the intended orientation lets you check the joint before spending material on the rest of the case.
? Which files should I ask for if I want to change the size later? | Ask for the editable source and its parameters alongside the printable export. Gridfinity Rebuilt provides separate OpenSCAD files for bins and bases, so you can see which side of the joint you are changing.
? What is vibe modeling? | In this workflow it means describing the part and revising the resulting model with an assistant. Manufacturing also requires deciding how to make it and checking the physical result.
? Is vibe manufacturing the same as vibe coding? | Both can start with a conversational draft. Hardware adds a physical acceptance test and a release package that must identify exactly what gets made.
? Can I start without a 3D printer? | Yes. Sketch the interface at actual size and borrow a machine or use a print service for the first fit check. Keep the source file so you can revise it.
? Can I sell a modified open hardware file? | Check the license for the design files and for any included third-party parts. A public repository by itself does not establish permission to redistribute a modified design.
? What should I ask an AI designer for first? | Ask for the missing measurements and a proposed acceptance test. Correct those before requesting geometry.`

