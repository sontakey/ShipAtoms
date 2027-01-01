export default `AI CAD uses an assistant to create or change a computer-aided design. Text to CAD starts with a written description. Code-first CAD puts the dimensions and relationships in a script you can edit and rerun. For a case that must fit a circuit board, keep that parametric source, exchange an editable solid through STEP and print from a mesh such as STL or 3MF. An STL or OBJ made of triangles can look identical to the solid while being much harder to resize accurately.

! [BenchCAD 2.0](@bench) reported 0.59 out of 1 for the best model on 100 held-out Core tasks. The tasks extend beyond modeling individual parts.
! Among zero-scoring assembly part types for three models, [the authors found](@bench) that 83–96% had the right shape in the wrong place. This is a conditional result, not an error rate for all parts.

## process | How does a prompt become a printable part?

Specify whether 50 mm describes the board, the cavity or the finished case. Ask the assistant to calculate all three dimensions before drawing.

A generated script might extrude two rectangles into boxes and subtract the smaller box to form a tray. A modeling engine called a kernel calculates where the surfaces intersect. An integrated assistant can also invoke modeling operations directly.

Inspect a cross section of the floor and walls in CAD and again in the slicer. If a wall disappears, check its thickness against the paths your printer can lay down.

## ask | What should I ask an AI CAD generator to make?

Ask for a part that has an identifiable reference face. Consider a flat cable guide for the back of a desk. It has a slot for the cable and holes that line up with an existing accessory rail. The rail fixes the hole locations. The cable determines the slot. The desk determines how far the guide can protrude.

A request for a “minimal rounded cable bracket” leaves almost everything important open. Put the real cable and the rail on the desk. Decide whether the plug must pass through the guide or whether the cable drops into an open slot. A narrow closed loop might fit the wire perfectly and still be impossible to install.

Identify the surface that touches the rail. Call that the mounting face. Define left and right as seen from the side where the user plugs in the cable. Mark one edge as the origin for measurements. A dimension without a named starting point invites the tool to center a feature that actually has to stay fixed.

Keep unknown dimensions open for questions.

> Build a flat cable guide with an open slot. Use the mounting face as the base plane. Measure both mounting holes from the left end of the rail. Keep those centers fixed when the body width changes. Expose cable diameter and clearance as separate parameters. Return the source and list the assumptions needed before export.

## formats | What is the difference between a mesh, a B-rep and a parametric model?

A triangle mesh describes a surface with little flat pieces. A round hole in a tessellated mesh has a faceted boundary. In a detailed preview it may look convincingly round. That does not tell you whether a future editor can select a diameter parameter and change it.

A boundary representation, usually shortened to B-rep, records faces, edges and vertices and how they meet. A cylindrical face can remain a cylinder. [Zoo’s explanation of modeling representations](@zoo) is useful background. The representation tells you how the shape is stored. The design history tells you why the hole sits where it does.

A parametric source model expresses those decisions as relationships. A slot width might be the measured cable diameter plus clearance on both sides. Mounting centers might be measured from a fixed end. If the cable changes, editing its diameter should not move the mounting pattern.

| What you need to do | File to request | Check on receipt |
| Change the slot size next month | Native feature model or script | Edit the named dimension and rebuild |
| Check an assembly in another CAD tool | STEP with solid geometry | Reopen it and measure the mating faces |
| Slice a frozen print revision | STL or another supported mesh | Inspect units, curves and layer preview |
| Reproduce a customer variant | Source plus exact parameter values | Regenerate and compare the delivered geometry |

## step | Is text to STL enough, or do I need an editable CAD model?

STEP can carry useful solid geometry between tools. It does not promise the original sketch constraints, variable names or construction order. The [CadQuery exchange documentation](@cad) explicitly distinguishes its Python source from exchange formats that leave parametric information behind.

Widen the guide at its free end. If both rail holes move, the model may reference the center instead of the fixed edge.

Reopen the exported STEP in a fresh document and measure from the named left edge. Compare the numbers against the original rail drawing. Then check the distance from the mounting face to the slot center. A correct distance between the holes alone will miss a pair that moved together.

If you receive only a mesh, ask whether a rebuild from dimensions would be quicker than repairing it. Converting each triangle to a face may produce a different file extension while leaving you with the same editing problem. Prefer a simple reconstruction when the part is mostly planes and holes you can measure.

## tools | Should I use Zoo, OpenSCAD, CadQuery or build123d?

Zoo takes prompts directly. The other three tools run source code that you or an assistant write. For the cable guide, choose by the change you expect to make next.

| AI CAD workflow | Editable source and output | Best use |
| [Zoo / KittyCAD Text-to-CAD](@zoo) | Editable KCL geometry | Describe a change in words and inspect the generated features |
| [build123d](@build) | Python source, STEP or STL | Generate several guide widths from one set of mounting dimensions |
| [OpenSCAD](@scad) | SCAD source and STL mesh | Cut a slot from a plate and print a quick fit check |
| [CadQuery](@cad) | Python source, STEP or STL | Select a mounting face and exchange a solid with another CAD tool |
| [FreeCAD](@freecad) with AI-written scripts | Python macro and native document, with STEP for exchange | Inspect the feature tree and change a sketch constraint after running the macro |
| Blender MCP | An assistant operates Blender through a connector, often producing a mesh | Shape a sculpted grip or render a concept around a fixed mechanical reference |
| [open3dbuilds](/software/open3dbuilds--open3dbuilds) | Browser sliders, Replicad JavaScript code, 3MF, STL or STEP | Adjust a printable part and check it against a printer bed before exporting |

Use a mesh for surface texture and keep the mating collar as a solid to check its bore. In FreeCAD, inspect whether the macro created constrained features or inserted a single finished shape.

If you ask [ChatGPT](@chat) for a draft, ask for a small section of [OpenSCAD source](@scad) that you can read. Start with the rail and one hole. Check the units and the hole center in the modeler before adding the second hole. For a text to STL workflow, save that source alongside the mesh. It gives you a way to correct a dimension after the first print.

Choose the environment in which you can catch a bad edit. [Zoo’s Zookeeper description](@zoo) covers creating editable KCL geometry and using imported shapes as references. The distinction matters if you bring in a supplier model. Ask which body was generated and which remains a read-only reference.

[OpenSCAD](/projects/openscad--openscad) is useful when you can describe the part as combinations of simpler forms. The [language reference](@scad) lists operations such as difference and translate. A plate with a slot removed makes a good first exercise because you can predict what each operation should do.

For Python users, [CadQuery’s examples](@cadd) show sketching profiles and selecting faces for subsequent operations. [build123d](/projects/build123d--build123d) offers another Python modeling approach. The [upstream library](@build) is the right place to check its current examples. Read the [Zoo and build123d comparison](/compare/zoo-kittycad-vs-build123d) if the choice is between interactive editing and generating a family of parts.

If you use a general assistant such as Claude to draft source, keep the code review separate from the geometry review. A program can run successfully and select the opposite face. Read generated code before executing it, especially imports and file operations. Start with a clean project and no credentials or private drawings.

## browser-alternative | Is there an open-source Claude 3D Builds alternative?

[open3dbuilds](/software/open3dbuilds--open3dbuilds) is an independent MIT-licensed alternative to Claude 3D Builds. You describe a part, and the browser builds editable geometry rather than only a fixed mesh. For a separate stiffness study on an Apple Silicon Mac, [Flux](/software/gokayfem--flux-topology-optimization) shows how material redistributes in a loaded plate.

Start with one of the seven open3dbuilds examples to learn the controls without an API key. Open Parts, change a parameter, and watch which dimensions move together.

Connect your own AI provider when you want to generate a new part from text or a photo. For a self-hosted setup, you can connect Ollama, LM Studio or vLLM instead. Pin-to-Edit attaches an instruction to a specific spot on the model, which is clearer than describing that spot in words.

Before printing, select your printer in Build it and export a small version or a fit sample. If you need to edit curved surfaces in another CAD program, check whether the STEP file came from the Replicad code editor or from a mesh-based model. Mesh-based models export as faceted STEP solids. Keep the editable .o3d.json project as well as the print file.

## enclosure | How do I build a parametric enclosure from a PCB STEP file?

For a connector missing from your board export, look up its model number in [Electronic Parts 3D](/software/electronic-parts-3d). Check for a STEP download before asking the script to import a solid.

For this exercise, use a fictional 50 by 30 mm rectangular printed circuit board (PCB). It has four mounting holes and one USB socket. The dimensions below illustrate the arithmetic. Replace them with the board drawing, measured hardware and the cable you intend to use. If you still control the board layout, the [AI PCB design guide](/blog/ai-pcb-design-tools) explains how to check its component models before export.

## datum | Step 1. Put the board and case in the same coordinate system

Export STEP from the board editor with component models included. Import it as a fixed reference in a new document. Measure the long edge and the spacing between two holes. Look for missing parts, especially the tallest header and anything projecting below the board. Add clearly labeled boxes for missing bodies using the maximum dimensions from their drawings.

Look down on the component side with the socket facing you. Set the lower left corner of the board outline as the origin. Let X increase to the right, Y away from you and Z upward from the underside of the board. For rounded corners, intersect the extensions of the two straight edges. These reference planes and lines are your datums. Save the translation and rotation you applied so the next board revision lands in exactly the same place.

Suppose the holes are 3 mm in from each adjacent edge. Their X coordinates are 3 and 47 mm, and their Y coordinates are 3 and 27 mm. A quick independent check gives 44 mm between centers along the long side and 24 mm across. Verify the socket location as well. A symmetric hole pattern can still match after a half turn.

## tray | Step 2. Size the tray and place the mounting bosses

Start with a trial gap of 0.4 mm on each side and 2 mm walls. The cavity measures 50.8 by 30.8 mm. The outside measures 54.8 by 34.8 mm. Keep the left inside wall at X = −0.4 mm. Centering the new rectangle on the board origin would leave half the case on the wrong side of the board.

| Parameter | Example value | What should change when you edit it? |
| Board width along X | 50 mm | The far wall follows the board edge |
| Gap per side | 0.4 mm | Both inside walls move away from the board |
| Wall thickness | 2 mm | The outside grows while the cavity stays fixed |
| Height of each support above the floor | 4 mm | The floor moves down if the board stays fixed |

A boss is a raised post that supports the board around a screw. With the board underside at Z = 0, draw the inside floor at Z = −4 mm and raise each post to zero. A 2 mm floor puts the outside bottom at −6 mm. Check the longest solder tail against that floor and each support against nearby pads. A wide post can press on a component even with its hole perfectly centered.

Choose a screw and fastening method before cutting the pilot holes. The hole through the board lets the screw pass freely. The hole in the post may need to grip a thread or accept an insert. Use the [insert sizing drawing](@insert) for the matching insert series, then print one loose post to check installation depth and resistance to splitting. Allow room above it for the screw head and driver.

## port | Step 3. Cut the opening around the cable that has to pass through it

Measure the plug at the point where it crosses the front wall when fully seated. The molded plastic behind the metal tip may be the widest part there. If that section measures 12 by 7 mm and you allow a trial gap of 0.5 mm on every side, start with a 13 by 8 mm opening. Locate it from the socket drawing. Check whether the plastic sits evenly around the metal tip.

Extend the cutting solid beyond both faces of the wall. Inspect the opening from the side to see whether the plug shoulder bottoms out before the contacts engage. A recessed socket may need a pocket on the outside of the case. Round the opening corners only after confirming the plug corners still clear them.

## interference | Step 4. Automate the checks you will need after every edit

Use the [build123d guide](/guides/build123d) or the [CadQuery project](/projects/cadquery--cadquery) to choose a Python workflow. In either one, keep the board, tray, lid and plug as separate bodies. A Boolean intersection returns the material two solids occupy in common. The following pseudocode describes the checks to implement against your [modeling library](@b123doc).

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

Touching faces at a support can be intentional. Positive overlap beyond the kernel's numerical tolerance deserves investigation. Zero shared volume can still mean zero spare room. To require a gap, enlarge the protected body by the desired margin where clearance matters and repeat the check. Keep intentional seating faces out of that expansion.

For a straight insertion, sweep the plug profile from outside the case to its seated position. Check that whole volume. Checking only the endpoints can miss a lip halfway along the path. Repeat for the board as it drops into the tray. A projecting socket may require tipping the board in first or splitting the opening at the lid seam.

## coupon | Step 5. Print a small fit sample and record the correction

Cut out a strip containing the front wall and the two nearest posts. Preserve the final print orientation, material and slicer settings. Label the sample with its gap value. The [beginner printing guide](/blog/3d-printing-for-beginners) and [Prusa's modeling advice](@pfit) explain how orientation and the printing process affect the result.

Mount the board without forcing it. Try the largest intended cable, then unplug it while holding the sample as you would the finished box. If one edge rubs, measure the opposite gap before widening anything. A tight left side and a generous right side suggest a position error. Equal rubbing on both sides suggests the opening is too small.

## failures | Why did a small edit break the model?

| Symptom | Likely cause | Repair to try |
| A hole moves to a different wall after rounding an edge | The script selected a numbered face that changed during rebuild, a problem called topological naming | Build from a datum plane and verify the selected face location and direction |
| The slicer fills a cavity or drops a wall | The mesh has holes, overlapping shells or a non-manifold edge shared by too many faces | Unite the intended solids, regenerate the mesh and inspect individual layers |
| A printed lid jams even though the model closes | Both mating surfaces were drawn at the same nominal size | Print a short row of labeled gap variants in the intended orientation |
| A round opening prints as a polygon | The mesh approximates the curve too coarsely | Refine the export resolution and compare the mesh with the original bore |

## budget | What does AI CAD cost and how long should I allow?

Local modeling with FreeCAD, OpenSCAD, CadQuery or build123d can cost $0 in software licenses. A hosted assistant may charge for a subscription, API calls or compute credits. Check what a failed regeneration consumes and whether private files and the export you need are included. For a one-off bracket, price the smallest plan that lets you finish and retrieve the source.

Reserve an evening for measuring and modeling and another for fitting. At an assumed $20 per kilogram, a 15 g sample uses $0.30 of filament and a 120 g box uses $2.40, excluding machine time and hardware. Use the slicer to estimate print time. For outsourcing, compare two rounds of delivered quotes through the [fabrication connector directory](/fab-mcps).

## scan | Can I turn a 3D scan into a replacement part?

A scan can preserve a complicated outer shape. It also captures whatever happened to the object before you scanned it. A worn pivot hole, a broken corner or a bent mounting tab can become part of the reconstruction. [Backflip describes a scan-to-CAD workflow](@scans). Treat the result as a proposed reconstruction.

For a discontinued plastic cover, measure the intact mating object first. Use the scan to recover the broad curve and the undamaged areas. Rebuild locating features from the mating part where you can. Keep each guessed dimension marked until you can verify it.

Put the scan and the rebuilt solid in one coordinate system. Align them using the mounting interface rather than a visual best fit across every surface. Inspect a section through each feature that has to mate. If most of the decorative surface agrees but the screw hole is displaced, preserve the screw location and investigate the decoration separately.

Keep this exercise to noncritical parts. A scan of a cracked structural piece does not establish the original material, loading conditions or fatigue life. A visual match is insufficient evidence for a safety-related replacement. Use the [replacement part scorecard](/blog/3d-printed-replacement-parts#score) to decide whether to pursue a missing piece at all.

## assembly | How can I catch a correct part in the wrong place?

[OmniCAD](/research/omnicad) tests spatial reasoning about assemblies using views, orientations and mechanical constraints. Recognizing how two parts fit is a different task from generating a solid that matches a single reference shape. You can try a related exercise with the cable guide. Hide the finished assembly and ask which side of the rail accepts the guide and what prevents it from sliding.

Build a small assembly scene. Fix the rail, constrain the guide using its mounting face and holes, and add the cable plug as a separate body. Verify the approach path as well as the resting position. If you need to thread the cable through an opening, start with the plug outside it.

This is where the [BenchCAD 2.0 placement finding](@bench) is more useful than the headline score. A correctly shaped part in the wrong location can defeat the assembly. The [2.1 release notes](@bench21) also warn against comparing those scores directly with the previous harness. Record the release and task when citing a benchmark. Use the [AI CAD benchmark guide](/blog/ai-cad-benchmarks-beyond-single-parts) to test placement on a small assembly.

Print a narrow slice around the cable entry before committing to a whole shell. Follow the [enclosure fit workflow](/blog/3d-printed-enclosure) if the bracket sits inside electronics. A piece that fails while you can still see the interfering edge gives you a much better correction than a complete box that refuses to close.

## archive | What should I save when the model finally fits?

Keep the editable source and the parameter values that generated this variant. Store the delivered STEP or mesh alongside a short note identifying the rail and cable you checked. Include the measurement that failed on the preceding version. That note tells the next person which constraint is easiest to break.

For repeat orders, assign each variant a stable identifier. A filename such as wide-final leaves no reliable way to decide whether an earlier customer received a revised mounting offset. Try rebuilding an old variant after changing the defaults. If it changes silently, your archive still lacks a dependency. Run the [custom order rehearsal](/blog/print-on-demand-3d-printing#repeats) before accepting a batch. For a [startup selling the finished part](/blog/ai-hardware-startup-after-cheap-design#reuse), record which supplier changes would invalidate a previous fit check.

## glossary | Which CAD terms matter when asking for a revision?

A constraint locks a relationship, such as two holes sharing a centerline. Clearance is the space you design between parts. Tolerance describes how far an actual dimension may vary. Tessellation turns a curved surface into small flat faces for a mesh. A fit coupon is a small sample that reproduces the joint you need to check. Use the [prompt-to-hardware guide](/guides/prompt-to-hardware-prototype) to turn those checks into a build plan.

## faq | Frequently asked questions

? Can ChatGPT do CAD design? | Yes. Ask ChatGPT to draft a short OpenSCAD script with named dimensions for the slot and holes. Open and measure the result in a CAD program. The written response cannot establish whether the part fits.
? Is there any AI that can do CAD? | Yes. Zoo describes an AI modeling assistant that generates editable KCL geometry. Try moving one feature while keeping the mounting holes fixed to test whether the result suits your job.
? Can a text-to-CAD tool export STL and STEP? | Export options depend on the actual tool and model. Request both if you need a print mesh and a solid for assembly review. Open each independently.
? What is CAD in AI? | CAD means computer-aided design. In an AI CAD workflow, a model translates instructions into geometry or code that a design tool can rebuild.
? Is AI replacing CAD? | AI can draft a part, but you still need CAD tools to inspect dimensions and check assemblies. The BenchCAD placement errors show why even a correctly shaped part needs a position check.
? What is the best test of a parametric design? | Change one input and measure everything that should have stayed fixed. Repeat with an extreme but permitted value before generating a batch.`

