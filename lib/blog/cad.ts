export default `AI CAD uses an assistant to create or change a computer-aided design. Text to CAD starts from a written description. Code-first CAD keeps dimensions in a script you can edit and rerun.

For a board case, keep the parametric source, share a STEP solid and print from STL or 3MF. A mesh looks the same but is hard to resize.

! [BenchCAD 2.0](@bench) reported 0.59 out of 1 for the best model on 100 held-out Core tasks. The tasks go beyond single parts.
! Among zero-scoring assembly part types for three models, [the authors found](@bench) that 83–96% had the right shape in the wrong place. This is a conditional result, not an error rate for all parts.

## process | How does a prompt become a printable part?

Say whether 50 mm means the board, the cavity or the case, and have the assistant work out all three first.

A script might subtract one box from another to make a tray, and the kernel (modeling engine) computes the result. Some AI in CAD tools call modeling operations directly.

Check a cross section in CAD and in the slicer. If a wall vanishes, compare its thickness with what your printer can lay down.

## ask | What should I ask an AI CAD generator to make?

Pick a part with a clear reference face, like a desk cable guide. The rail fixes the holes and the cable sets the slot. "Minimal rounded cable bracket" leaves both open.

Decide whether the plug passes through or the cable drops into an open slot. Name the rail side the mounting face and one edge the origin, or the tool may center a fixed feature.

> Build a flat cable guide with an open slot. Use the mounting face as the base plane. Measure both mounting holes from the left end of the rail. Keep those centers fixed when the body width changes. Expose cable diameter and clearance as separate parameters. Return the source and list the assumptions needed before export.

## formats | What is the difference between a mesh, a B-rep and a parametric model?

A mesh builds a surface from flat triangles. A round hole can look round in a preview and still have no diameter to edit.

A boundary representation (B-rep) stores faces, edges and how they meet, so a cylinder stays a cylinder. See [Zoo's explanation of modeling representations](@zoo).

A parametric model also stores why: slot equals cable plus clearance, holes measured from a fixed end.

| What you need to do | File to request | Check on receipt |
| Change the slot size next month | Native feature model or script | Edit the named dimension and rebuild |
| Check an assembly in another CAD tool | STEP with solid geometry | Reopen it and measure the mating faces |
| Slice a frozen print revision | STL or another supported mesh | Inspect units, curves and layer preview |
| Reproduce a customer variant | Source plus exact parameter values | Regenerate and compare the geometry |

## step | Is text to STL enough, or do I need an editable CAD model?

STEP carries the solid but drops sketch constraints, variable names and build order. The [CadQuery exchange documentation](@cad) makes the same split between source and exchange files.

Test it: widen the free end. If both holes move, it measured from the center. In the exported STEP, measure from the left edge, not just hole to hole.

Given only a mesh, rebuild a simple part from its dimensions. Converting triangles to faces doesn't make it editable.

## tools | Should I use Zoo, OpenSCAD, CadQuery or build123d?

Zoo takes prompts. The others run code you or an assistant write. Choose by the next change you expect.

| AI CAD workflow | Editable source and output | Best use |
| [Zoo / KittyCAD Text-to-CAD](@zoo) | Editable KCL geometry | Describe a change in words and inspect the features |
| [build123d](@build) | Python source, STEP or STL | Generate several guide widths from one set of mounting dimensions |
| [OpenSCAD](@scad) | SCAD source and STL mesh | Cut a slot from a plate and print a quick fit check |
| [CadQuery](@cad) | Python source, STEP or STL | Select a mounting face and share a solid with another CAD tool |
| [FreeCAD](@freecad) with AI-written scripts | Python macro and native document, STEP for exchange | Inspect the feature tree and edit a sketch constraint after the macro runs |
| Blender MCP | An assistant drives Blender through a connector, often making a mesh | Shape a sculpted grip or render a concept around a fixed mechanical reference |
| [open3dbuilds](/software/open3dbuilds--open3dbuilds) | Browser sliders, Replicad JavaScript code, 3MF, STL or STEP | Adjust a part and check it against a printer bed before export |

From [ChatGPT](@chat), ask for a short piece of [OpenSCAD source](@scad): the rail and one hole. Check it before adding more, and save the source next to any STL.

[OpenSCAD](/projects/openscad--openscad) uses operations like difference and translate ([language reference](@scad)). [Zoo's Zookeeper description](@zoo) covers imported reference shapes; ask which bodies are read-only.

In Python, see [CadQuery's examples](@cadd) or [build123d](/projects/build123d--build123d) and its [upstream library](@build). Compare them in [Zoo and build123d](/compare/zoo-kittycad-vs-build123d).

If Claude drafts code, a script can run and still select the wrong face. Read imports and file operations first, and use a clean project with no credentials.

## browser-alternative | Is there an open-source Claude 3D Builds alternative?

[open3dbuilds](/software/open3dbuilds--open3dbuilds) is an independent MIT-licensed alternative to Claude 3D Builds. It builds editable geometry in the browser from a description. For stiffness studies on an Apple Silicon Mac, [Flux](/software/gokayfem--flux-topology-optimization) shows how material spreads in a loaded plate.

Try the seven examples without an API key. To generate parts from text or a photo, connect your own provider, or Ollama, LM Studio or vLLM. Pin-to-Edit attaches an instruction to one spot.

Pick your printer in Build it and export a fit sample first. Mesh-based models export as faceted STEP solids, so check whether a STEP came from the Replicad code editor before editing curves elsewhere. Keep the .o3d.json project with the print file.

## enclosure | How do I build a parametric enclosure from a PCB STEP file?

Find missing connector models by part number in [Electronic Parts 3D](/software/electronic-parts-3d).

The example is a made-up 50 by 30 mm printed circuit board (PCB) with four mounting holes and one USB socket. Use your own drawing, hardware and cable. The [AI PCB design guide](/blog/ai-pcb-design-tools) covers checking component models before export.

## datum | Step 1. Put the board and case in the same coordinate system

Import the board STEP, with component models, as a fixed reference. Add labeled boxes at maximum drawing size for missing parts, such as tall headers.

With the socket toward you, put the origin at the lower left corner: X right, Y away, Z up from the underside. Save the transform for the next revision.

With holes 3 mm in from each edge, X is 3 and 47 mm and Y is 3 and 27 mm: 44 mm and 24 mm between centers. Check the socket too, since a symmetric pattern still fits after a half turn.

## tray | Step 2. Size the tray and place the mounting bosses

Start with a 0.4 mm gap per side and 2 mm walls. The cavity is 50.8 by 30.8 mm and the outside 54.8 by 34.8 mm. Put the left inside wall at X = −0.4 mm, not centered on the origin.

| Parameter | Example value | What should change when you edit it? |
| Board width along X | 50 mm | The far wall follows the board edge |
| Gap per side | 0.4 mm | Both inside walls move away from the board |
| Wall thickness | 2 mm | The outside grows, the cavity stays fixed |
| Height of each support above the floor | 4 mm | The floor moves down if the board stays fixed |

A boss is a post that holds the board at a screw. With the board underside at Z = 0, the inside floor is Z = −4 mm and a 2 mm floor puts the bottom at −6 mm. Check solder tails against the floor and posts against nearby pads.

Choose the screw before cutting holes: a clearance hole in the board, a thread or insert hole in the post. Size it from the [insert sizing drawing](@insert), print one post to check depth and splitting, and leave room for the driver.

## port | Step 3. Cut the opening around the cable that has to pass through it

Measure the plug where it crosses the wall when seated; the plastic behind the tip can be widest. At 12 by 7 mm plus 0.5 mm per side, start with 13 by 8 mm, placed from the socket drawing.

Extend the cut past both wall faces. Check from the side that the plug shoulder doesn't bottom out before the contacts engage. Round corners only after the plug clears.

## interference | Step 4. Automate the checks you will need after every edit

Pick a workflow from the [build123d guide](/guides/build123d) or the [CadQuery project](/projects/cadquery--cadquery). Keep board, tray, lid and plug as separate bodies. A Boolean intersection gives the volume two solids share. Write these checks with your [modeling library](@b123doc):

~~~
for each allowed wall thickness:
    rebuild the tray and lid
    check that each is a valid solid
    compare post centers with the board drawing
    measure shared volume between board assembly and tray
    measure shared volume between board assembly and lid
    check the plug's full insertion envelope against the case
    report each collision with its body names and dimensions
~~~

Zero overlap can still mean zero room, so grow protected bodies by the gap you need. Sweep the plug and board along their full insertion path.

## coupon | Step 5. Print a small fit sample and record the correction

Print a strip with the front wall and two nearest posts, labeled with its gap, in the final orientation, material and settings. See the [beginner printing guide](/blog/3d-printing-for-beginners) and [Prusa's modeling advice](@pfit).

Mount the board and plug in the largest cable. If one side rubs and the other is loose, the position is off. If both rub, the opening is too small.

## failures | Why did a small edit break the model?

| Symptom | Likely cause | Repair to try |
| A hole moves to a different wall after rounding an edge | The script picked a numbered face that changed on rebuild (topological naming) | Build from a datum plane and check the face location and direction |
| The slicer fills a cavity or drops a wall | The mesh has holes, overlapping shells or a non-manifold edge shared by too many faces | Unite the solids, regenerate the mesh and inspect layers |
| A printed lid jams even though the model closes | Both mating surfaces were drawn at the same nominal size | Print a row of labeled gap variants in the intended orientation |
| A round opening prints as a polygon | The mesh approximates the curve too coarsely | Raise the export resolution and compare with the original bore |

## budget | What does AI CAD cost and how long should I allow?

FreeCAD, OpenSCAD, CadQuery and build123d cost $0 in licenses. Hosted CAD AI may charge a subscription, API calls or credits. Check what a failed regeneration costs and that you can export the source.

Allow one evening to model and one to fit. At an assumed $20 per kilogram, a 15 g sample is $0.30 of filament and a 120 g box $2.40, before machine time and hardware. To outsource, compare two rounds of quotes in the [fabrication connector directory](/fab-mcps).

## scan | Can I turn a 3D scan into a replacement part?

A scan copies the shape and its damage, such as a worn hole or bent tab. [Backflip describes a scan-to-CAD workflow](@scans); treat the output as a draft.

Use the scan for curves. Rebuild locating features from the intact mating part, align on the mounting interface and mark guessed sizes.

Only use this for noncritical parts. A scan says nothing about material, loads or fatigue life, and a visual match is not enough for a safety-related part. Use the [replacement part scorecard](/blog/3d-printed-replacement-parts#score) to decide whether to try.

## assembly | How can I catch a correct part in the wrong place?

[OmniCAD](/research/omnicad) tests spatial reasoning about assemblies: views, orientations and constraints. Try it with the cable guide: ask which side of the rail takes it and what stops it sliding.

Constrain the guide to a fixed rail and check the plug's approach path, not just where it rests.

The [BenchCAD 2.0 placement finding](@bench) matters more here than the headline score. The [2.1 release notes](@bench21) warn against comparing scores with the old harness, so cite the release and task. The [AI CAD benchmark guide](/blog/ai-cad-benchmarks-beyond-single-parts) shows how to test placement.

Print a slice around the cable entry before the full shell. For brackets inside electronics, follow the [enclosure fit workflow](/blog/3d-printed-enclosure).

## archive | What should I save when the model finally fits?

Save the source, the parameter values, the STEP or mesh and a note naming the rail and cable you checked and what failed last time.

Give each variant a stable ID, not wide-final. If an old variant changes after you edit defaults, the archive is incomplete. Run the [custom order rehearsal](/blog/print-on-demand-3d-printing#repeats) before a batch. For a [startup selling the finished part](/blog/ai-hardware-startup-after-cheap-design#reuse), note which supplier changes void a fit check.

## glossary | Which CAD terms matter when asking for a revision?

A constraint locks a relationship, like two holes on one centerline. Clearance is the gap you design in. Tolerance is how much a real size may vary. Tessellation turns curves into flat faces. A fit coupon is a small test print of one joint. The [prompt-to-hardware guide](/guides/prompt-to-hardware-prototype) turns these into a build plan.

## faq | Frequently asked questions

? Can ChatGPT do CAD design? | Yes. Ask for a short OpenSCAD script with named slot and hole sizes, then measure it in CAD, since the chat reply can't tell you if it fits.
? Is there any AI that can do CAD? | Yes. Zoo's assistant generates editable KCL geometry; move one feature with the holes fixed to see if it suits your job.
? Can a text-to-CAD tool export STL and STEP? | It depends on the tool. Ask for both if you need a print mesh and a solid, and open each one.
? What is CAD in AI? | CAD means computer-aided design. In AI CAD design, a model turns instructions into geometry or code a CAD tool can rebuild.
? Is AI replacing CAD? | AI can draft a part, but you still need CAD to check dimensions and assemblies. The BenchCAD placement errors show why.
? What is the best test of a parametric design? | Change one input and measure what should stay fixed. Repeat with an extreme allowed value before a batch.`
