import type { Resource } from "../../resources";
import tracker from "../../../data/vibe-platforms.json";

export const categories = [
  {
    id: "end-to-end", title: "End-to-end prompt-to-hardware platforms",
    intro: "Move a button to another pin, then check both the schematic and the firmware. A good preview can hide a stale pin. See the [prototype workflow](/guides/prompt-to-hardware-prototype) for the bench test.",
  },
  {
    id: "pcb-schematic", title: "PCB, schematic and AI EDA",
    intro: "AI schematic tools start from connections. Routers start with parts already placed. Ask what file each tool needs first. See [AI PCB design tools](/blog/ai-pcb-design-tools).",
  },
  {
    id: "cad-enclosure", title: "CAD and enclosures",
    intro: "A mesh is fine for a printed spacer. A machined case needs a STEP solid plus the editable source. See [text to CAD](/blog/text-to-cad) for dimensioning examples.",
  },
  {
    id: "bom-sourcing", title: "BOM, sourcing and DFM CI",
    intro: "A bill of materials (BOM) lists the parts. Continuous integration (CI) can rebuild it and run design for manufacturing (DFM) checks on each change. Check any substitute part against the land pattern, not the description.",
  },
  {
    id: "fab-api-mcp", title: "Fab APIs and manufacturing MCPs",
    intro: "Parts lookup, quotes and orders need different permissions. Check the [fabrication interface directory](/fab-mcps) before you assume a connector can submit a job. A community adapter may exist while factory access stays closed.\n\n[Tool or Die /fab](/projects/toolordie--fab) tracks which instant-quote shops run an official MCP, polling them every six hours.",
  },
  {
    id: "agent-mcp-tooling", title: "Agent bridges and EDA/CAD MCPs",
    intro: "Model Context Protocol (MCP) lets an assistant call tools. Ask for the nets on one connector and check the answer in the editor before you allow edits on a throwaway copy. See the [KiCad MCP guide](/blog/kicad-mcp).",
  },
];

export const guide: Resource = {
  section: "guides",
  slug: "vibe-manufacturing-platforms",
  title: "AI EDA tools and vibe manufacturing platforms",
  art: "layers",
  link: "/fab-mcps",
  checkedOn: tracker.updated_at,
  answer: "AI EDA tools use AI for electronic design automation, from picking parts to routing copper. Choose one by the file you hand off next: a pin map for firmware, or a board outline and connector positions for the case.\n\nThis tracker covers 46 vibe manufacturing platforms and what breaks when you move a design between them.",
  referenceTitle: "Working today, early beta or watch?",
  headers: ["Decision", "Example", "What to verify"],
  rows: [
    ["Working today", "KiCad and KiBot", "Rebuild a known board and compare its fabrication files."],
    ["Early beta", "Kelvin and Solidcraft", "Round-trip a copy and measure the result in a second editor."],
    ["Watch", "Hardwire and PCBCraft", "Repeat the same task from a clean checkout before depending on it."],
  ],
  notes: [
    ["How to read the tracker", "New to the term? Read [what is vibe manufacturing](/blog/what-is-vibe-manufacturing). Each entry links to docs and a project or vendor.\n\nRelease tags and GitHub stars belong to the listed repository, sometimes a plug-in or client. A blank means no figure. Hosted products can change without a numbered release."],
    ["### What the verdict measures", "Maturity describes the project. The verdict says when we would use it, so a mature service you can't test on your own files is still 'watch'.\n\nVerdicts are our judgment from published features and releases. We have not built one board in all 46 tools. Stars measure attention, not electrical correctness."],
    ["Five releases worth a closer look", "Test AI electronics design tools on a small board: two identical headers, a polarized LED and one off-center mounting hole. Mirrored footprints, swapped connections and wrong origins show up fast."],
    ["### Kelvin", "[Kelvin](/discoveries/hridaya423--kelvin) puts schematic, layout and parts in one window. v0.3.5 added image paste and EasyEDA Pro symbol and footprint import. v0.3.6 reviews a BOM, placement file or Gerber ZIP dropped into Chief's chat, and lets you edit or withdraw queued instructions.\n\nReopen the board in KiCad before you order, and keep the original."],
    ["### Solidcraft", "[Solidcraft](/software/solidcraft) v0.80.0 is open-source parametric CAD in Rust with an MCP server (solidcraft-cli mcp). Ask it to widen the cable slot in a two-boss lid with the center fixed. Export STEP and measure the slot elsewhere.\n\nThis release adds fillet, groove, plug, spot and seam welds on tubes and curved or stacked sheets, and weld symbols for standards such as GB/T and JIS Z 3021."],
    ["### Hardwire", "[Hardwire](/discoveries/keven-crick--hardwire) links firmware and board work. v1.2.0 added hands-free voice for 14 coding agents, a standalone MCP server, bus traces that map errors to source, and enclosures without external CAD.\n\nUse v1.2.1: it fixes mirrored breadboard labels that could misplace parts and improves case fit. Some v1.2.0 cases need reprinting. The project has not tested physical prints, so check polarity on hardware."],
    ["### tscircuit", "Use [tscircuit](/projects/tscircuit--tscircuit) for repeated circuits. Write one LED channel and use it twice with different signal names. A shared supply is fine. A shared drive signal is a bug. Pin the package version behind the reviewed output."],
    ["### Diode Zener", "The [Diode pcb compiler](/projects/diodeinc--pcb) suits teams that mix code and KiCad review. Define a connector in Zener, generate the layout, move it in the editor and rebuild on a branch. What survives shows where placement edits belong. Write that rule down."],
    ["How to compare two platforms on one revision", "Use a change with a measurable answer. The case has a fixed opening for a panel LED, and you move the mounting holes 2 mm right. The LED must stay centered. Give both tools the same case and board dimensions."],
    ["### Check the coordinate system", "Measure to the LED center from the case's inside left wall and from the board's left edge. If the whole board moved 2 mm right, the LED moves 2 mm left on the board. If only the holes moved, it stays. Ask the assistant which it did."],
    ["### Inspect the files someone else will receive", "Overlay the drill drawing on the copper. Check each moved hole clears tracks and the screw head fits. Look for a case post left at the old spot. Save a marked drawing with both dimensions for the reviewer."],
    ["### Count the manual repairs", "Note every edit you redo after regenerating. A fix that returns on every build costs you every revision. Prefer a tool that lets you fix the source, and keep the workaround until the fix works on a clean machine."],
    ...categories.map(({ title, intro }): [string, string] => [title, intro]),
    ["Three stacks for a first build", "Use the fewest tools that rebuild your deliverable. Keep the inputs and one accepted output per recipe as a quick test when a tool updates."],
    ["### Beginner two-layer board", "In KiCad, draw a two-pin power header, a resistor and an LED. Find the cathode in the data sheet and match the footprint to the real part. Run ERC and DRC.\n\nView the Gerbers and drill file together. Print the layout at 1:1 and lay the header on it to check pitch."],
    ["### Solo hacker with a code-first board and STEP case", "Generate the board with Diode, check it in KiCad and export a STEP assembly. In build123d, share one origin for posts and connector openings, and model the cable plug.\n\nPrint only the wall with the opening. If the plug seats, keep it as a fit test."],
    ["### Hardware team with CI and design review", "Keep the KiCad project, libraries and KiBot config together. CI builds rule reports, plots and a parts list per change. Review in AllSpice. One person checks the release archive against the approved revision.\n\nA moved connector needs a mechanical check even if the netlist is the same. Use the [manufacturing guide](/guides/prototype-to-manufacturing) for the pilot build."],
  ],
  faq: [
    ["Which AI EDA tool should I try first?", "Try Flux on a small schematic for browser collaboration, or Kelvin on a copy of a local KiCad project. Make sure you can export the editable design before you go bigger."],
    ["Can a schematic checker find a wrong footprint?", "It may catch mismatched pins. It can miss a consistent part drawn from the wrong package. Check pad numbers and dimensions against the exact ordering code."],
    ["Why does a commercial platform have GitHub stars?", "A vendor or independent developer can publish an open-source connector, and the stars belong to that repository. The service may still need an account or payment."],
    ["How should I compare two autorouters?", "Freeze placement, layers, clearances and net classes. Compare unrouted connections, via count and return paths under critical signals, using one rule deck."],
    ["When should I upgrade a design tool?", "Test it on a branch between releases. Regenerate the manufacturing files, compare plots and note differences. Keep the old setup until the team accepts the new output."],
  ],
  sources: [
    ["KiCad manuals", "https://docs.kicad.org/"],
    ["tscircuit documentation", "https://docs.tscircuit.com/"],
    ["KiBot documentation", "https://kibot.readthedocs.io/"],
    ["build123d documentation", "https://build123d.readthedocs.io/"],
  ],
};
