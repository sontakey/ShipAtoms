import type { Resource } from "../../resources";
import tracker from "../../../data/vibe-platforms.json";

export const categories = [
  {
    id: "end-to-end", title: "End-to-end prompt-to-hardware platforms",
    intro: "Try one change that crosses disciplines. Move a button to a different pin, then inspect the schematic and the firmware definition. A convincing preview can hide a stale pin assignment. The [prototype workflow](/guides/prompt-to-hardware-prototype) walks through the bench test.",
  },
  {
    id: "pcb-schematic", title: "PCB, schematic and AI EDA",
    intro: "AI schematic design starts with connections. A router starts much later, often with every part already placed. Ask which file the tool needs before you compare results. For a closer look at routing and placement, see [AI PCB design tools](/blog/ai-pcb-design-tools).",
  },
  {
    id: "cad-enclosure", title: "CAD and enclosures",
    intro: "A printable mesh may be enough for a spacer. For a machined case, ask for a STEP solid and keep the editable source alongside it. A supplier can measure the solid even if your modeling history stays in another program. See [text to CAD](/blog/text-to-cad) for dimensioning examples.",
  },
  {
    id: "bom-sourcing", title: "BOM, sourcing and DFM CI",
    intro: "A bill of materials (BOM) identifies what goes on the board. Continuous integration (CI) can rebuild that list and run design for manufacturing (DFM) checks after each change. Review a substituted part against the land pattern before approving it. Matching descriptions alone tell you little about pad geometry.",
  },
  {
    id: "fab-api-mcp", title: "Fab APIs and manufacturing MCPs",
    intro: "A parts lookup, a quote and a purchase need different permissions. Check the [fabrication interface directory](/fab-mcps) before assuming a public connector can submit a job. A community adapter can have its own releases while access to the factory remains restricted. [Tool or Die /fab](/projects/toolordie--fab) tracks which instant-quote shops run an official MCP and polls those servers every six hours.",
  },
  {
    id: "agent-mcp-tooling", title: "Agent bridges and EDA/CAD MCPs",
    intro: "Model Context Protocol (MCP) gives an assistant a way to call tools. Start with a read request for the nets on one connector. Compare the answer with the editor before allowing changes to a disposable copy. The [KiCad MCP guide](/blog/kicad-mcp) covers the editor side.",
  },
];

export const guide: Resource = {
  section: "guides",
  slug: "vibe-manufacturing-platforms",
  title: "AI EDA tools and vibe manufacturing platforms",
  art: "layers",
  link: "/fab-mcps",
  checkedOn: tracker.updated_at,
  answer: "AI EDA tools use artificial intelligence to help with electronic design automation, from selecting parts to routing copper. To choose one, start with the file you need to hand someone tomorrow. A firmware developer needs a pin map. A mechanical designer needs the board outline and connector locations. This version tracker covers 46 platforms and the practical limits of moving a design between them.",
  referenceTitle: "Working today, early beta or watch?",
  headers: ["Decision", "Example", "What to verify"],
  rows: [
    ["Working today", "KiCad and KiBot", "Rebuild a known board and compare its fabrication files."],
    ["Early beta", "Kelvin and Solidcraft", "Round-trip a copy and measure the result in a second editor."],
    ["Watch", "Hardwire and PCBCraft", "Repeat the same task from a clean checkout before depending on it."],
  ],
  notes: [
    ["How to read the tracker", "For the terminology, start with [what is vibe manufacturing](/blog/what-is-vibe-manufacturing). Here the question is which tool to use at each handoff. Each entry links to documentation and a project or vendor. Release tags and GitHub stars refer to the listed repository, sometimes a plug-in or client. A missing value means the tracker has no figure. Hosted products may change without a numbered release."],
    ["### What the verdict measures", "Maturity describes the project. The verdict describes when we would reach for it. A mature enterprise service may be one to watch if you cannot try it with your own files. Treat these as editorial judgments based on published capabilities and release activity. We have not built the same board with all 46 tools. Stars measure attention and say little about electrical correctness."],
    ["Five releases worth a closer look", "Use a small reference design to compare AI electronics design tools. Give it two identical headers, a polarized LED and one mounting hole away from the center. These details make a mirrored footprint, a swapped connection or an incorrect origin easy to spot."],
    ["### Kelvin", "The [Kelvin project](/discoveries/hridaya423--kelvin) brings schematic, layout and parts work into one window. Since v0.3.5, you can paste or drop images into chat and import EasyEDA Pro symbols and footprints. In v0.3.6, drop a BOM, placement file or Gerber ZIP into Chief's chat for review, and edit or withdraw queued instructions. Reopen the saved board in KiCad and check it before ordering. Keep the original until you understand every change."],
    ["### Solidcraft", "Try [Solidcraft](/software/solidcraft) v0.80.0, an open-source Rust parametric CAD tool, on a lid with two bosses and a cable slot, using its MCP server (solidcraft-cli mcp). Ask the agent to widen the slot while keeping its center fixed, export STEP, and measure the opening elsewhere. This release adds broader fillet, groove, plug, spot and seam welding on tubes and curved or stacked sheets, plus weld symbols for standards including GB/T and JIS Z 3021."],
    ["### Hardwire", "[Hardwire](/discoveries/keven-crick--hardwire) ties firmware and board tasks together. Version 1.2.0 added hands-free voice for 14 coding agents, a standalone MCP server, virtual bus traces that link errors to source code, and enclosures built without external CAD. Use v1.2.1: it fixes mirrored breadboard labels that could misplace parts and improves case fit. Some v1.2.0 cases need reprinting; the project has not tested physical printing. Check polarity on real hardware."],
    ["### tscircuit", "Use [tscircuit](/projects/tscircuit--tscircuit) when the same circuit appears several times. Write one LED channel and instantiate it twice with distinct signal names. Inspect the generated connections before studying the preview. A shared supply is expected. A shared drive signal would make independent control impossible. Pin the package version that produced the reviewed output so a later dependency update can be evaluated separately."],
    ["### Diode Zener", "The [Diode pcb compiler](/projects/diodeinc--pcb) is a good candidate when one contributor prefers source code and another wants to inspect a KiCad board. Define a reusable connector in Zener and generate the layout. Move the connector in the editor, then rebuild on a separate branch. Decide where placement edits belong based on what survives. Document that decision before two people edit different representations of the same board."],
    ["How to compare two platforms on one revision", "Start with a change request that has a measurable answer. Suppose an enclosure has a fixed opening for a panel LED. The board designer wants to move the mounting holes 2 mm to the right. The LED must stay centered in the opening. Write down which dimensions refer to the case and which refer to the board. Give both tools those same constraints."],
    ["### Check the coordinate system", "Measure from the inside left wall of the case to the center of the LED. Now measure from the left edge of the board to that same point. If the entire board moved right by 2 mm, the LED needs to move left by 2 mm relative to the board. If only the holes moved within a stationary board, the LED can stay put. Ask the assistant to explain which change it made."],
    ["### Inspect the files someone else will receive", "Open the drill drawing over the copper layers. Check that each moved hole still clears nearby tracks and that the screw head has room on the assembled board. Then check the case model for a post left behind at the old location. Save a marked drawing with the two dimensions. A reviewer can use it without access to the original chat."],
    ["### Count the manual repairs", "Record which edits you had to repeat after regeneration. One misplaced label takes seconds to correct once. If it comes back on every build, the cost follows every revision. Prefer a tool that lets you fix the source of a recurring error. Keep the workaround with the project until you can reproduce the fix on a clean machine."],
    ...categories.map(({ title, intro }): [string, string] => [title, intro]),
    ["Three stacks for a first build", "Choose the smallest set of tools that can reproduce your deliverable. For each recipe, keep a copy of the inputs and one accepted output. That pair gives you a quick test when a release changes."],
    ["### Beginner two-layer board", "Start in KiCad with a two-pin power header, a resistor and an LED. Use the part data sheet to identify the cathode and compare the footprint with the component in your hand. Run electrical rules checks on the schematic and design rules checks on the board. Open the Gerbers and drill file together. Print the layout at actual size and place the header on the print to check pitch."],
    ["### Solo hacker with a code-first board and STEP case", "Generate the board with Diode, inspect it in KiCad and export a STEP assembly. In build123d, use the same origin for mounting posts and connector openings. Model the cable plug as a temporary solid so you can check its approach. Print just the wall with the opening. If the plug seats fully, save that cross section as a fit test for the next revision."],
    ["### Hardware team with CI and design review", "Keep the KiCad project, libraries and KiBot configuration together. Have CI produce rule reports, plots and a parts list for each proposed change. Use AllSpice for review and assign one person to check the release archive against the approved revision. If a connector changes, request a fresh mechanical check even when the netlist stays identical. Follow the [manufacturing guide](/guides/prototype-to-manufacturing) for the pilot build."],
  ],
  faq: [
    ["Which AI EDA tool should I try first?", "For browser collaboration, try Flux on a small schematic. For a local KiCad project, try Kelvin on a copy. Check that you can retrieve the editable design before investing time in a larger circuit."],
    ["Can a schematic checker find a wrong footprint?", "It may catch inconsistent pin assignments. It can miss a perfectly consistent library entry drawn from the wrong package drawing. Compare pad numbers and dimensions with the exact ordering code."],
    ["Why does a commercial platform have GitHub stars?", "A vendor or independent developer can publish a connector under an open license. Its star count belongs to that repository. The service can still require an account or paid access."],
    ["How should I compare two autorouters?", "Freeze placement, layer count, clearances and net classes. Compare remaining connections, via count and return paths under critical signals. Review both candidates with the same rule deck."],
    ["When should I upgrade a design tool?", "Try the new version on a branch between releases. Regenerate the manufacturing package, compare plots and record any differences. Keep the old environment available until the team accepts the new output."],
  ],
  sources: [
    ["KiCad manuals", "https://docs.kicad.org/"],
    ["tscircuit documentation", "https://docs.tscircuit.com/"],
    ["KiBot documentation", "https://kibot.readthedocs.io/"],
    ["build123d documentation", "https://build123d.readthedocs.io/"],
  ],
};
