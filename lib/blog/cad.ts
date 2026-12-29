export default `Prompt to CAD, also called text to CAD, turns a written description into a model you can inspect and revise. Ask for editable source when dimensions will change, a STEP solid for exchanging geometry and an STL mesh when the slicer needs triangles. Check the exported part against the object it has to fit.

! [BenchCAD 2.0](@bench) reported 0.59 out of 1 for the best model on 100 held-out Core tasks. The tasks extend beyond modeling individual parts.
! Among zero-scoring assembly part types for three models, [the authors found](@bench) that 83–96% had the right shape in the wrong place. This is a conditional result, not an error rate for all parts.

## ask | What should I ask an AI CAD generator to make?

Ask for a part that has an identifiable reference face. Consider a flat cable guide for the back of a desk. It has a slot for the cable and holes that line up with an existing accessory rail. The rail fixes the hole locations. The cable determines the slot. The desk determines how far the guide can protrude.

A request for a “minimal rounded cable bracket” leaves almost everything important open. Put the real cable and the rail on the desk. Decide whether the plug must pass through the guide or whether the cable drops into an open slot. A narrow closed loop might fit the wire perfectly and still be impossible to install.

Identify the surface that touches the rail. Call that the mounting face. Define left and right as seen from the side where the user plugs in the cable. Mark one edge as the origin for measurements. A dimension without a named starting point invites the tool to center a feature that actually has to stay fixed.

Try this brief with your own measurements attached. Unknown dimensions should remain questions. Keep critical mounting dimensions outside the assistant’s discretion.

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

Test editability with a change the customer might actually request. Make the guide wider on its free end. The rail holes must stay where they were. If the model was dimensioned symmetrically about its center, both holes may shift. The edited part can still look tidy in isolation.

Reopen the exported STEP in a fresh document and measure from the named left edge. Compare the numbers against the original rail drawing. Then check the distance from the mounting face to the slot center. A correct distance between the holes alone will miss a pair that moved together.

If you receive only a mesh, ask whether a rebuild from dimensions would be quicker than repairing it. Converting each triangle to a face may produce a different file extension while leaving you with the same editing problem. Prefer a simple reconstruction when the part is mostly planes and holes you can measure.

## tools | Should I use Zoo, OpenSCAD, CadQuery or build123d?

Zoo takes prompts directly. The other three tools run source code that you or an assistant write. For the cable guide, choose by the change you expect to make next.

| AI CAD workflow | Editable source and output | Best use |
| [Zoo (KittyCAD)](@zoo) | Editable KCL geometry | Describe a change in words and inspect the generated features |
| [build123d](@build) | Python source, STEP or STL | Generate several guide widths from one set of mounting dimensions |
| [OpenSCAD](@scad) | SCAD source and STL mesh | Cut a slot from a plate and print a quick fit check |
| [CadQuery](@cad) | Python source, STEP or STL | Select a mounting face and exchange a solid with another CAD tool |

If you ask [ChatGPT](@chat) for a draft, ask for a small section of [OpenSCAD source](@scad) that you can read. Start with the rail and one hole. Check the units and the hole center in the modeler before adding the second hole. For a text to STL workflow, save that source alongside the mesh. It gives you a way to correct a dimension after the first print.

Choose the environment in which you can catch a bad edit. [Zoo’s Zookeeper description](@zoo) covers creating editable KCL geometry and using imported shapes as references. The distinction matters if you bring in a supplier model. Ask which body was generated and which remains a read-only reference.

[OpenSCAD](/projects/openscad--openscad) is useful when you can describe the part as combinations of simpler forms. The [language reference](@scad) lists operations such as difference and translate. A plate with a slot removed makes a good first exercise because you can predict what each operation should do.

For Python users, [CadQuery’s examples](@cadd) show sketching profiles and selecting faces for subsequent operations. [build123d](/projects/build123d--build123d) offers another Python modeling approach. The [upstream library](@build) is the right place to check its current examples. Read the [Zoo and build123d comparison](/compare/zoo-kittycad-vs-build123d) if the choice is between interactive editing and generating a family of parts.

If you use a general assistant such as Claude to draft source, keep the code review separate from the geometry review. A program can run successfully and select the opposite face. Read generated code before executing it, especially imports and file operations. Start with a clean project and no credentials or private drawings.

## scan | Can I turn a 3D scan into a replacement part?

A scan can preserve a complicated outer shape. It also captures whatever happened to the object before you scanned it. A worn pivot hole, a broken corner or a bent mounting tab can become part of the reconstruction. [Backflip describes a scan-to-CAD workflow](@scans). Treat the result as a proposed reconstruction.

For a discontinued plastic cover, measure the intact mating object first. Use the scan to recover the broad curve and the undamaged areas. Rebuild locating features from the mating part where you can. Keep each guessed dimension marked until you can verify it.

Put the scan and the rebuilt solid in one coordinate system. Align them using the mounting interface rather than a visual best fit across every surface. Inspect a section through each feature that has to mate. If most of the decorative surface agrees but the screw hole is displaced, preserve the screw location and investigate the decoration separately.

Keep this exercise to noncritical parts. A scan of a cracked structural piece does not establish the original material, loading conditions or fatigue life. A visual match is insufficient evidence for a safety-related replacement. Use the [replacement part scorecard](/blog/3d-printed-replacement-parts#score) to decide whether to pursue a missing piece at all.

## assembly | How can I catch a correct part in the wrong place?

Build a small assembly scene. Fix the rail, constrain the guide using its mounting face and holes, and add the cable plug as a separate body. Verify the approach path as well as the resting position. If you need to thread the cable through an opening, start with the plug outside it.

This is where the [BenchCAD 2.0 placement finding](@bench) is more useful than the headline score. A correctly shaped part in the wrong location can defeat the assembly. The [2.1 release notes](@bench21) also warn against comparing those scores directly with the previous harness. Record the release and task when citing a benchmark. Use the [AI CAD benchmark guide](/blog/ai-cad-benchmarks-beyond-single-parts) to test placement on a small assembly.

Print a narrow slice around the cable entry before committing to a whole shell. Follow the [enclosure fit workflow](/blog/3d-printed-enclosure) if the bracket sits inside electronics. A piece that fails while you can still see the interfering edge gives you a much better correction than a complete box that refuses to close.

## archive | What should I save when the model finally fits?

Keep the editable source and the parameter values that generated this variant. Store the delivered STEP or mesh alongside a short note identifying the rail and cable you checked. Include the measurement that failed on the preceding version. That note tells the next person which constraint is easiest to break.

For repeat orders, assign each variant a stable identifier. A filename such as wide-final leaves no reliable way to decide whether an earlier customer received a revised mounting offset. Try rebuilding an old variant after changing the defaults. If it changes silently, your archive still lacks a dependency. Run the [custom order rehearsal](/blog/print-on-demand-3d-printing#repeats) before accepting a batch. For a [startup selling the finished part](/blog/ai-hardware-startup-after-cheap-design#reuse), record which supplier changes would invalidate a previous fit check.

## faq | Frequently asked questions

? Can ChatGPT do CAD design? | Yes. Ask ChatGPT to draft a short OpenSCAD script with named dimensions for the slot and holes. Open and measure the result in a CAD program. The written response cannot establish whether the part fits.
? Is there any AI that can do CAD? | Yes. Zoo describes an AI modeling assistant that generates editable KCL geometry. Try moving one feature while keeping the mounting holes fixed to test whether the result suits your job.
? Can a text-to-CAD tool export STL and STEP? | Export options depend on the actual tool and model. Request both if you need a print mesh and a solid for assembly review. Open each independently.
? What is CAD in AI? | CAD means computer-aided design. In an AI CAD workflow, a model translates instructions into geometry or code that a design tool can rebuild.
? Is AI replacing CAD? | AI can draft a part, but you still need CAD tools to inspect dimensions and check assemblies. The BenchCAD placement errors show why even a correctly shaped part needs a position check.
? What is the best test of a parametric design? | Change one input and measure everything that should have stayed fixed. Repeat with an extreme but permitted value before generating a batch.`

