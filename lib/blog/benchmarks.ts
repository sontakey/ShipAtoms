export default `AI CAD benchmarks measure how well a model turns text, drawings or scans into CAD geometry. Most score one part against a reference shape. Newer tests also check where parts sit, how they connect and whether the result can be built. Read those results separately, because a correct part does not prove a working assembly.

! [BenchCAD 2.0](@bench) found that every model it tested scored lower on assemblies than on single parts from the same kind of input.
! On [WatchYourSTEP](@wys), function checks passed in 63 to 86 percent of runs across four agents, while design-rule checks passed in only 23 to 41 percent.

## compare | Which AI CAD benchmarks should I look at?

Pick the benchmark whose input and output look like your own work. A model that rebuilds a bracket from a clean mesh has answered a different question from an agent that designs a gearbox from a written brief. If you are new to the workflow itself, start with the [text to CAD guide](/blog/text-to-cad).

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

Many text-to-CAD systems grew up on [DeepCAD](/research/deepcad), a set of 178,238 models stored as construction sequences. [Text2CAD](/research/text2cad) later attached about 660,000 text annotations to that data. The authors of Text2CAD-Bench point out that such datasets are mostly simple sketch-and-extrude shapes.

Their own 600 human-written tasks show the cost of that. General-purpose models produced invalid output on 4 to 20 percent of the basic tasks and on 35 to 89 percent of the advanced tier, which includes features such as fillets, shells, sweeps and lofts. A blind audit traced 81 percent of the sampled execution failures to managing modeling state or using the CAD API.

The original BenchCAD uses 17,900 verified [CadQuery](/projects/cadquery--cadquery) programs across 106 industrial part families. Its authors report that models often recovered the outer shape but missed fine structure, misread design parameters or replaced a sweep or loft with a simpler extrusion. Fine-tuning helped on familiar families and carried over poorly to unseen ones.

CADBench adds a warning about metrics. Across 18,000 samples and eleven systems, model rankings changed depending on which metric was used. Specialized mesh-to-CAD models did much better than general vision-language models under idealized inputs, and some specialized models were brittle when the input type changed.

## overlap | Why can a high overlap score hide a bad part?

Intersection over union, or IoU, divides the shared volume of two solids by their combined volume. Large features dominate it. Take an illustrative 100 by 100 by 10 mm plate with four 5 mm holes. If the generated plate has no holes at all, the missing volume is about 785 cubic millimeters out of 100,000. The IoU is still about 0.992.

Two other details matter when you read a number. CADBench reports its geometric metrics after an alignment step, so a part that came out rotated or shifted may be corrected before scoring. BenchCAD 2.0 scores a single part on its own bounding box, so absolute size is not charged there. Both are reasonable choices for the question those tests ask. Neither tells you that a mounting hole will line up with your board.

CADTestBench takes another route. It runs small executable tests directly on the generated solid and checks the dimensions and structure the prompt asked for. A failed test says what went wrong, and a prompt with several acceptable answers does not have to match one reference. Text2CAD-Bench instead adds a curvature-based measure that stays sensitive to small finishing features.

## assembly | Where do AI-generated assemblies go wrong?

BenchCAD 2.0 has six tasks. Three of them involve assemblies: placing supplied parts from a drawing, modeling some parts and placing the rest, and rebuilding an assembly from rendered views. For three frontier models, 83 to 96 percent of the part types that scored zero had the right shape in the wrong place. That figure describes only the zero-scoring part types, not every part.

The examples are ordinary mistakes. On a 20-part support frame, one low-effort run reversed three bars. On a clamping mechanism at maximum effort, the model considered both possible jaw positions and submitted the wrong one, leaving every jaw 22 mm too far out.

MUSE evaluates 106 design instances against a reference assembly graph. It checks whether the right components exist, whether they connect, what kind of interface joins them and how much clearance that interface has. In the paper's third version, the leading model's code ran 99.06 percent of the time, while its score for interface types was 74.22 percent. A program that executes is only the first gate.

[AssemCAD](@assemcad) approaches the same problem from the generation side. It describes an assembly as typed parts, ports and mates before producing geometry, so each connection can be checked against the solids. [UniCAD](/research/unicad) includes assembly among several CAD tasks in one benchmark.

## rules | Can an assembly look right and still fail in the real world?

WatchYourSTEP asks for a machine rather than a copy. Its 20 open-ended tasks range from a hydraulic pump to a planetary drive, and some exceed 280 bodies. A deterministic validator runs 44 checks in 10 categories. Function checks cover interference, required motion, loose parts and strength. Design-rule checks cover correct use of standard parts, conflicting constraints, assembly order and tool access, and whether the housing can be manufactured.

The gap between those groups is the useful finding. Giving the agents a checklist of the criteria, without thresholds, raised design-rule pass rates from 42 to 73 percent for Claude Opus and from 32 to 44 percent for GPT-6 Astra. Higher reasoning effort and extra geometry tools barely helped. Even with the checklist, double fits, in which one part is located by two fits at once, remained in 30 percent of Opus runs and 76 percent of Astra runs.

[LMBuild](@lmbuild) reports a similar split across 30 systems. For frontier closed models, soundness and alignment were no longer the main obstacle, while functional affordance and physical operability stayed harder. Providing functional specifications improved part completeness, kinematics and operability.

## workflow | How do agents handle a whole engineering job?

CADFlow contains 130 professional assignments in five domains. The agent receives a brief with drawings, specifications or an existing project and must hand back an editable FreeCAD or KiCad project. The strongest of twelve systems scored 71.93 out of 100, and most scored below 50. The authors describe plausible basic geometry alongside trouble keeping a long workflow coherent.

[CADAgentBench](@cadagent) separates the checks an agent can run from the checks that grade it. The sandbox offers rendering and a solver, and an isolated verifier tests true-scale geometry and unseen loads. The strongest of eleven agents reached 75.0 percent, and different model families led the reconstruction and design tracks. Design agents tended to overfit the checks they could see.

PhysCAD runs generated CadQuery programs through meshing and a static finite-element analysis. On 1,200 test prompts, training on those outcomes raised the share of outputs meeting both the static and geometric criteria from 35.0 to 50.8 percent. That result belongs to one controlled static setup. It says nothing about fatigue or the weak direction between printed layers.

## harness | Can I compare scores from different leaderboards?

Usually not. BenchCAD 2.1 kept the same 100 held-out cases as 2.0 but changed the harness: 60 rounds instead of 30, reasoning carried between rounds, and a stated token budget. [The maintainers say](@bench21) the two releases are not comparable. Claude Opus 5.5 scored 0.49 at maximum effort on the standard 2.1 harness and 0.65 in Claude Code, where no token or time limit applies.

Several 2.1 results were run by the model vendors themselves, and the page credits them as such. Before you quote any score, note the benchmark version, the task split, the harness, the reasoning effort and who ran it. Also check whether failed runs count as zero. CADBench counts failed executions as zero for IoU but computes Chamfer distance only over programs that ran.

## own | How do I test an AI CAD tool on my own assembly?

Build a small test from a part you already understand. A two-piece sensor mount is enough: a base plate, a cover and two screws. Write the requirements before you generate anything, and keep a few checks hidden from the model so it cannot tune itself to the grader.

| Check | How to measure it | A typical failure |
| The program runs | Execute it in a clean environment | A missing import or a failed fillet |
| One solid per part | Count and name the bodies in the STEP export | Cover and base fused into one body |
| True scale | Measure a known edge in millimeters | A part scaled to fit a preview |
| Interfaces | Compare hole centers and clearance at each joint | A cover hole offset by one millimeter |
| Orientation | Check which face points up on each part | A bracket flipped end for end |
| Interference | Compute the overlap volume between bodies | A screw head buried in the cover |
| Assembly order | Move each part out along its removal direction | A trapped part that cannot be installed |
| Editability | Change one parameter and rebuild | Mounting holes drift when the width changes |

The following sketch shows the shape of one such check in [build123d](/projects/build123d--build123d). It assumes the screws sit in clearance holes. Adapt the counts and limits to your own model.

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

Run each task three times and record every attempt, including the ones that never produce a file. Then print the smallest section that contains the critical joint and compare it with the [3D print tolerance chart](/charts/3d-print-tolerance-chart). The [enclosure guide](/blog/3d-printed-enclosure) covers the fit questions that come up around a circuit board, and the [DFM and DFA glossary entry](/glossary/dfm-dfa) explains the manufacturing and assembly terms.

## choose | How should I use these results when choosing a tool?

Match the evidence to the job. For a single replacement part, look at CADBench or Text2CAD-Bench and then measure your own critical dimensions. For a mechanism, look for assembly and design-rule results. For work inside an existing project, CADFlow is the closest public test.

[open3dbuilds](/software/open3dbuilds--open3dbuilds) suits a parametric resizing exercise: open its phone stand, widen the base by 10 mm, and check that both the export and the displayed dimensions change by the same amount.

If you want to try an agent workflow locally, [text-to-cad](/discoveries/earthtojake--text-to-cad) turns a written description into CAD geometry, [build123d-mcp](/projects/pzfreo--build123d-mcp) and the [CadQuery MCP server](/projects/rishigundakaram--cadquery-mcp-server) expose code-based CAD to an assistant, and [FreeCAD MCP](/projects/contextform--freecad-mcp) works in FreeCAD. [Sculta](/software/wrong-nebula--sculta) is a 3D modeling engine built for agents. Keep the checker separate from the generator, as described in [AI agents for hardware design](/blog/ai-agents-for-hardware-design). The same separation matters for [a hardware startup](/blog/ai-hardware-startup-after-cheap-design) that has to stand behind what it ships.

The full set of papers is in the [research library](/research), and related tools are collected under [AI hardware design](/collections/ai-hardware-design).

## faq | Frequently asked questions

? What is the best AI CAD benchmark? | There is no single best one. Use CADBench or Text2CAD-Bench for individual parts, BenchCAD 2 or MUSE for assemblies, WatchYourSTEP for open-ended machine design and CADFlow for complete professional workflows.
? What is the difference between BenchCAD and CADBench? | BenchCAD 1.0 tests CadQuery programs for 106 industrial part families. CADBench tests recovery of CAD programs from meshes and images drawn from five existing datasets. They are separate projects with separate scores.
? Do AI CAD benchmarks test whether a part can be manufactured? | Some do in part. WatchYourSTEP checks manufacturability and assembly order, and PhysCAD runs a static load analysis. BenchCAD 2.0 states that its scoring does not cover manufacturability or physical performance.
? Why is IoU not enough for CAD evaluation? | IoU measures shared volume, so small but important features such as holes barely move the score. Pair it with direct measurements of the dimensions that decide whether the part fits.
? Can I run these benchmarks myself? | Several publish code and data, including BenchCAD, CADBench, CADTestBench and CADFlow. Some held-out sets, such as BenchCAD 2 Core, require an evaluation agreement.`;
