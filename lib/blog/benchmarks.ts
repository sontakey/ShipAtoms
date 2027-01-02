export default `AI CAD benchmarks score how well a model turns text, drawings or scans into CAD geometry. Most compare one part to a reference shape. Newer ones also check placement, connections and buildability. Read those apart: a correct part does not prove a working assembly.

! [BenchCAD 2.0](@bench) found that every model it tested scored lower on assemblies than on single parts from the same kind of input.
! On [WatchYourSTEP](@wys), function checks passed in 63 to 86 percent of runs across four agents, while design-rule checks passed in only 23 to 41 percent.

## compare | Which AI CAD benchmarks should I look at?

Pick the benchmark whose input and output match your work. Rebuilding a bracket from a mesh is not designing a gearbox from a brief. New to this? Start with the [text to CAD guide](/blog/text-to-cad).

| Benchmark | What the model receives | What gets scored |
| [BenchCAD 1.0](/research/benchcad) | Rendered views or existing CadQuery code | Voxel overlap with a reference solid, or numeric answer accuracy |
| [CADBench](/research/cadbench) | Meshes or rendered images | Overlap, surface distance, valid solids and program length |
| [Text2CAD-Bench](@t2cb) | A written description of one part | Validity, overlap and a curvature measure for small features |
| [CADTestBench](@cadtests) | A written prompt | Executable tests on the generated solid |
| [BenchCAD 2.0](@bench) | Engineering drawings, supplied parts or views | Part geometry, part placement and board wiring |
| [MUSE](@muse) | A specification for a multi-part design | Execution, validity, assembly structure, interfaces and function |
| [WatchYourSTEP](@wys) | An open-ended machine design task | 44 deterministic checks on the submitted STEP assembly |
| [CADFlow](/research/cadflow) | A brief plus drawings or an existing project | 5,173 criteria across native FreeCAD and KiCad deliverables |
| [PhysCAD](/research/physcad) | A text prompt | Whether the part meshes and passes a static load analysis |

## parts | What does a single-part score actually tell you?

Many text-to-CAD models trained on [DeepCAD](/research/deepcad) (178,238 models as construction sequences) and the roughly 660,000 text annotations [Text2CAD](/research/text2cad) added. The Text2CAD-Bench authors note these are mostly simple sketch-and-extrude shapes.

Their 600 human-written tasks show the cost. General models gave invalid output on 4 to 20 percent of basic tasks and 35 to 89 percent of advanced ones (fillets, shells, sweeps, lofts). A blind audit traced 81 percent of sampled failures to modeling state or CAD API use.

The original BenchCAD has 17,900 verified [CadQuery](/projects/cadquery--cadquery) programs in 106 part families. Models often got the outer shape but missed fine detail, misread parameters or swapped a sweep or loft for an extrusion. Fine-tuning helped on familiar families only.

In CADBench (18,000 samples, eleven systems), rankings changed with the metric. Specialized mesh-to-CAD models beat general vision-language models on idealized inputs, but some broke when the input type changed.

## overlap | Why can a high overlap score hide a bad part?

Intersection over union (IoU) is shared volume over combined volume, so big features dominate. Take a 100 by 100 by 10 mm plate with four 5 mm holes. Drop the holes and you lose about 785 of 100,000 cubic millimeters. IoU is still about 0.992.

CADBench aligns parts before scoring, so a rotated or shifted part may be corrected first. BenchCAD 2.0 scores a single part in its own bounding box, so absolute size is not charged. Neither tells you a mounting hole will line up with your board.

CADTestBench runs executable tests on the solid for the dimensions and structure the prompt asked for. A failed test names the fault, and there is no single reference to match. Text2CAD-Bench adds a curvature measure that catches small finishing features.

## assembly | Where do AI-generated assemblies go wrong?

Three of BenchCAD 2.0's six tasks are assemblies: place supplied parts from a drawing, model some parts and place the rest, or rebuild from rendered views. For three frontier models, 83 to 96 percent of zero-scoring part types had the right shape in the wrong place. That covers only zero-scoring types, not every part.

The mistakes are ordinary. One low-effort run reversed three bars on a 20-part frame. At maximum effort on a clamp, the model picked the wrong jaw position, leaving every jaw 22 mm too far out.

MUSE checks 106 designs against a reference assembly graph: components, connections, interface type and clearance. In the paper's third version, the top model's code ran 99.06 percent of the time but scored 74.22 percent on interface types. Running is only the first gate.

[AssemCAD](@assemcad) describes typed parts, ports and mates before it makes geometry, so each connection can be checked against the solids. [UniCAD](/research/unicad) includes assembly among several CAD tasks.

## rules | Can an assembly look right and still fail in the real world?

WatchYourSTEP asks for a machine, not a copy. Its 20 tasks run from a hydraulic pump to a planetary drive, some over 280 bodies. A validator runs 44 checks in 10 categories.

- Function: interference, required motion, loose parts and strength.
- Design rules: standard parts, conflicting constraints, assembly order, tool access and a manufacturable housing.

Design rules are where agents fail. A checklist of the criteria, without thresholds, raised pass rates from 42 to 73 percent for Claude Opus and 32 to 44 percent for GPT-6 Astra. More reasoning effort and geometry tools barely helped.

Double fits (one part located by two fits) stayed in 30 percent of Opus runs and 76 percent of Astra runs.

[LMBuild](@lmbuild) saw the same split across 30 systems. Frontier closed models mostly handled soundness and alignment but struggled with functional affordance and physical operability. Functional specs improved completeness, kinematics and operability.

## workflow | How do agents handle a whole engineering job?

CADFlow has 130 professional assignments in five domains. The agent gets a brief with drawings, specs or an existing project and returns an editable FreeCAD or KiCad project. The best of twelve systems scored 71.93 of 100, and most scored under 50. Geometry looked plausible, but long workflows drifted.

[CADAgentBench](@cadagent) keeps grading checks apart from the ones the agent can run (rendering and a solver). A separate verifier tests true-scale geometry and unseen loads. The best of eleven agents reached 75.0 percent. Different model families led reconstruction and design, and design agents overfit the checks they could see.

PhysCAD meshes generated CadQuery programs and runs static finite-element analysis. On 1,200 prompts, training on the results raised outputs passing both static and geometric criteria from 35.0 to 50.8 percent. That is one static setup. It says nothing about fatigue or the weak direction between printed layers.

## harness | Can I compare scores from different leaderboards?

Usually not. BenchCAD 2.1 kept the 100 held-out cases of 2.0 but changed the harness: 60 rounds instead of 30, reasoning carried between rounds and a stated token budget. [The maintainers say](@bench21) the two are not comparable.

Claude Opus 5.5 scored 0.49 at maximum effort on the standard 2.1 harness and 0.65 in Claude Code, which has no token or time limit. Vendors ran several 2.1 results themselves, and the page credits them.

Before quoting a score, note the version, task split, harness, reasoning effort and who ran it. Check how failed runs count: CADBench scores them as zero for IoU but skips them for Chamfer distance.

## own | How do I test an AI CAD tool on my own assembly?

Use a part you know, such as a sensor mount with a base plate, a cover and two screws. Write the requirements first, and hide a few checks so the model cannot tune to the grader.

| Check | How to measure it | A typical failure |
| The program runs | Execute it in a clean environment | A missing import or a failed fillet |
| One solid per part | Count and name the bodies in the STEP export | Cover and base fused into one body |
| True scale | Measure a known edge in millimeters | A part scaled to fit a preview |
| Interfaces | Compare hole centers and clearance at each joint | A cover hole offset by one millimeter |
| Orientation | Check which face points up on each part | A bracket flipped end for end |
| Interference | Compute the overlap volume between bodies | A screw head buried in the cover |
| Assembly order | Move each part out along its removal direction | A trapped part that cannot be installed |
| Editability | Change one parameter and rebuild | Mounting holes drift when the width changes |

Here is one check in [build123d](/projects/build123d--build123d). It assumes clearance holes for the screws. Adjust counts and limits to your model.

~~~
from build123d import import_step

assembly = import_step("mount.step")
solids = assembly.solids()
assert len(solids) == 4, "expected base, cover and two screws"

for i, a in enumerate(solids):
    for b in solids[i + 1:]:
        shared = a & b
        volume = shared.volume if shared else 0
        assert volume < 0.01, "parts overlap"
~~~

Run each task three times and log every attempt, even ones with no file. Print the smallest section with the critical joint and compare it with the [3D print tolerance chart](/charts/3d-print-tolerance-chart). See the [enclosure guide](/blog/3d-printed-enclosure) for fit around a board and the [DFM and DFA glossary entry](/glossary/dfm-dfa) for the terms.

## choose | How should I use these results when choosing a tool?

For one replacement part, check CADBench or Text2CAD-Bench, then measure your critical dimensions. For a mechanism, look for assembly and design-rule results. For work inside an existing project, CADFlow is the closest public test.

To test resizing, open the phone stand in [open3dbuilds](/software/open3dbuilds--open3dbuilds), widen the base by 10 mm, and check that the export and the shown dimensions both change by 10 mm.

To try agent CAD locally:

- [text-to-cad](/discoveries/earthtojake--text-to-cad) turns a written description into geometry.
- [build123d-mcp](/projects/pzfreo--build123d-mcp) and the [CadQuery MCP server](/projects/rishigundakaram--cadquery-mcp-server) give an assistant code-based CAD.
- [FreeCAD MCP](/projects/contextform--freecad-mcp) works inside FreeCAD.
- [Sculta](/software/wrong-nebula--sculta) is a 3D modeling engine built for agents.

Keep the checker separate from the generator, as in [AI agents for hardware design](/blog/ai-agents-for-hardware-design), especially at [a hardware startup](/blog/ai-hardware-startup-after-cheap-design) that must stand behind what it ships. Papers are in the [research library](/research) and tools under [AI hardware design](/collections/ai-hardware-design).

## faq | Frequently asked questions

? What is the best AI CAD benchmark? | There is no single best one. Use CADBench or Text2CAD-Bench for parts, BenchCAD 2 or MUSE for assemblies, WatchYourSTEP for open-ended machine design and CADFlow for full professional workflows.
? What is the difference between BenchCAD and CADBench? | BenchCAD 1.0 tests CadQuery programs for 106 industrial part families. CADBench tests recovering CAD programs from meshes and images from five existing datasets, with separate scores.
? Do AI CAD benchmarks test whether a part can be manufactured? | Some, in part. WatchYourSTEP checks manufacturability and assembly order and PhysCAD runs a static load analysis, but BenchCAD 2.0 says its scoring covers neither manufacturability nor physical performance.
? Why is IoU not enough for CAD evaluation? | IoU measures shared volume, so small features like holes barely move it. Pair it with direct measurements of the dimensions that decide fit.
? Can I run these benchmarks myself? | Several publish code and data, including BenchCAD, CADBench, CADTestBench and CADFlow. Some held-out sets, such as BenchCAD 2 Core, need an evaluation agreement.`;
