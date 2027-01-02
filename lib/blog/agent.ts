export default `A KiCad MCP server gives an AI assistant tools for working with circuit files. Start small: let it read a disposable schematic and report which pins connect, then check the answer against a wiring map you drew yourself. Grant write access separately. Keep manufacturing uploads and payment under human control.

! [Seeed Studio’s server](@seeed) supports basic analysis on KiCad 8 or newer and specifies KiCad 10 for board generation. Check the tools you need against your installed version.
! With the violations flag on, [KiCad 9’s command line](@cli) returns 5 when ERC or DRC reports violations and 0 for a clean check. A command that failed to run is a separate problem.

## meaning | What does MCP add to KiCad?

Say you need every connection to a socket before you move it. A screenshot can miss a wire that continues on another sheet. With the right tool, the assistant asks for the connections by name and returns pins you can check.

MCP stands for Model Context Protocol. Its [tools specification](@mcp) defines how a client, the app where you type, finds a server’s named tools and calls them. The assistant proposes a call. The client and the process permissions decide what runs.

“Supports KiCad” can mean driving the open editor, reading saved files or generating a project. A file reader misses unsaved edits, so save a named copy before you test.

## choose | Which KiCad MCP server should you try first?

Start with a question you can grade. [Seeed Studio’s repository](@seeed) lists components and nets, traces an exported netlist and runs rule checks through the KiCad command line. A net is a set of points meant to be connected. A netlist is the file that records them.

Several independent servers share the name. Compare the [Seeed Studio entry](/projects/seeed-studio--kicad-mcp-server) with [mixelpixx’s entry](/projects/mixelpixx--kicad-mcp-server) and its [setup instructions](@mix). Match the repository owner, not just the name, and don’t reuse one project’s config for another.

| Server | KiCad target | Read and write access | License |
| [Seeed Studio](@seeed) | 8+ for analysis, 10 with standard libraries for generation | Reads saved files and runs the CLI. Experimental tools generate schematics and route small boards. | MIT, separate terms for some ST data |
| [mixelpixx](@mix) | 9 and 10 | Python bindings read and edit designs, including placement and routing. Live editor IPC is experimental. | MIT |
| [KiCad MCP Pro](https://github.com/oaslananka/kicad-mcp-pro) | [10.0.x primary, 8.x limited to file reads and migration](https://github.com/oaslananka/kicad-mcp-pro/blob/HEAD/compatibility.yaml) | File and CLI review by default. Controlled edits require the build profile and write mode. | AGPL-3.0-only |

IPC means talking to a running app. For a repeatable first review, use a saved file you can reopen later.

[fabPlane](/software/fabplane--fabdesk) ships two servers. The desktop app includes fabplane-mcp for designing and checking boards; --mode review makes it read-only. The @fabplane/cli package runs fabplane mcp for parts lists, carts and inventory, and fabplane mcp --desktop bridges to the desktop app.

## setup | Connect Seeed Studio to Claude Code or Codex

Use [Seeed’s source install](@seeed) in a fresh Python 3.10+ environment with KiCad 9 on PATH. Keep the checkout in place, because the install is editable.

~~~
git clone https://github.com/Seeed-Studio/kicad-mcp-server.git
cd kicad-mcp-server
python -m pip install -e .
kicad-cli version
python -c "import sys, kicad_mcp_server; print(sys.executable)"
~~~

In your disposable board folder, run the line for your client. Replace /absolute/path/to/python with the last command’s output and keep the quotes. The client launches the module over standard input and output.

[Claude Code registration](https://code.claude.com/docs/en/mcp)

~~~
claude mcp add --transport stdio kicad -- "/absolute/path/to/python" -m kicad_mcp_server
~~~

[Codex registration](https://developers.openai.com/codex/mcp/)

~~~
codex mcp add kicad -- "/absolute/path/to/python" -m kicad_mcp_server
~~~

Restart the client and look for list_schematic_components in its tools. Try the adapter prompt below before you allow writes.

| Connection symptom | Check first | Next step |
| Server exits at launch | Repeat the Python import above with the configured executable | Correct the interpreter path and restart the client |
| Listing works but rule checks fail to start | Run kicad-cli version from the client environment | Make KiCad available on that PATH |
| Full board analysis fails | Can the selected Python import pcbnew? | Use the KiCad-compatible interpreter described by [Seeed](@seeed) |
| Nets look unchanged | Compare the saved file path and export time | Save and regenerate the netlist from that copy |

Note the KiCad version, server revision, client and project copy. Full PCB analysis needs KiCad’s Python; rule checks need only the command line. Test the smallest operation first.

| Question | Smallest useful permission | Evidence to ask for |
| Which connector symbols are present? | Read the saved schematic | References and values with the input path |
| Where does a pin connect? | Read an existing netlist | Every endpoint on that net |
| Can the server export a netlist? | Write to an empty output directory | New file and revision used |
| Is a proposed edit acceptable? | Write to a disposable copy only | File diff and independent rule reports |
| What would it cost to make? | Separate review before any upload | Named recipient and exact files to disclose |

## test | How do you test a server without risking a board?

Use the unpowered two-connector adapter from the [first PCB walkthrough](/blog/prompt-to-pcb-design). On paper, draw each intended connection and label both ends with the connector reference, since “pin one” is ambiguous with two connectors. Keep this answer sheet out of the prompt.

Work in a fresh folder with no customer files, credentials or factory access. Asking for read-only behavior doesn’t stop the server opening files, so enforce the limit or use a harmless example in an isolated environment.

Try this request with only the listing tools enabled.

> Inspect the saved adapter schematic. Return the component references and the names of the nets you can actually read. Identify the input file. If you cannot see pin endpoints, say so. Stop before exporting or changing anything.

[Seeed’s examples](https://github.com/Seeed-Studio/kicad-mcp-server/blob/HEAD/docs/USAGE.md) call the listing tools list_schematic_components and list_schematic_nets. Check the client’s activity log: did it call a listing tool, and did it read the right copy? “Endpoints unavailable” and “no connections” are different answers with different next steps.

Next, supply a matching netlist or allow a fresh export into the test folder. Ask for each pin on one connector and the far end of its net. Compare every row to the paper map.

Then swap two connections in a second copy, save it and regenerate the netlist. If the answer doesn’t change, check for a stale export before blaming the model.

## adapter | Build a two-connector adapter in KiCad 9

This practice exercise follows the [KiCad editor workflow](https://docs.kicad.org/9.0/en/getting_started_in_kicad/getting_started_in_kicad.html). Keep the server in a review role.

1. Create an adapter project. Draw two two-pin connectors, J1 and J2. Wire pin 1 to pin 1 and pin 2 to pin 2. Label the nets A and B, assign matching footprints and save.
2. Export the netlist with the command below. Have the assistant trace A and B, compare all four endpoints with your drawing and run the schematic check from the next section.
3. Choose Tools → Update PCB from Schematic. Draw a closed outline on Edge.Cuts. Place the connectors on opposite edges and inspect pin 1 from the mating side.
4. Route each connection along its guide line. Save the board, run the checks below and inspect any unrouted connections before exporting.

~~~
kicad-cli sch export netlist --output adapter.net adapter.kicad_sch
~~~

## checks | Can an AI assistant verify its own PCB edits?

Use evidence the design author can’t quietly redefine. Keep your pin map outside the working copy, run these KiCad 9 checks yourself on the saved candidate and keep the raw reports.

~~~
kicad-cli sch erc --exit-code-violations -o adapter-erc.rpt adapter.kicad_sch
kicad-cli pcb drc --exit-code-violations -o adapter-drc.rpt adapter.kicad_pcb
~~~

[KiCad’s CLI manual](@cli) explains the flags and severity filters. Check the change set for edited rules or exclusions. A warning that vanished because a rule changed needs a look.

[ERC and DRC](/glossary/erc-drc) check electrical rules and board geometry. Neither catches a well-spaced trace on the wrong net. Your paper map should reject the swapped copy even when both reports pass.

For a proposed edit, diff the source and look at the rendered board. Check where the plug goes and which way the cable leaves. A connector can be electrically fine and unreachable after assembly. The [AI PCB tools comparison](/blog/ai-pcb-design-tools) covers what routing benchmarks actually measure.

## outputs | Inspect Gerbers and a bill of materials

After review, run [KiCad 9’s export commands](@cli) on the same revision. Plot Gerbers into an empty folder so old plots can’t hide a missing layer.

~~~
kicad-cli pcb export gerbers --output plots/ adapter.kicad_pcb
kicad-cli sch export bom --output adapter.csv adapter.kicad_sch
~~~

Open the plots in Gerber Viewer and check the outline, pad openings and copper against the connector orientation. In the CSV, compare the values and footprints of J1 and J2. These are practice outputs: drills need a separate export, and a fabricator may ask for more files.

## permissions | What changes when you connect a fab or a 3D printer?

In a chat, a local report and a supplier quote look alike. Check the destination before you approve a call: a quote may send geometry off your computer, and a local call can overwrite a preset.

| Interface | Documented action | Where to pause |
| [PrusaSlicer 3.0.0-beta1](@prusa) | Change presets, slice and inspect a preview | Before saving over a profile or exporting machine instructions |
| [OSH Cut](@osh) | Check metal parts and build a priced cart | Before disclosing any part file |
| [Slant 3D](@slant) | Quote an STL and provide a checkout path | Before upload, then again at checkout |

PrusaSlicer’s beta notes say its server starts disabled, accepts only local connections and requires an API key by default. Confirm this for your version. Keep credentials out of project notes, use a test profile and check the slice preview before any physical run.

A [fab MCP](/glossary/fab-mcp) puts an outside service one decision away from your design. Read the [factory interface guide](/guides/fab-mcps-and-apis) before picking a server from the [fab MCP directory](/fab-mcps). Ask who receives the geometry and whether you may share it.

A cart is closer to an order than an estimate is. Keep payment details out of the agent’s workspace. For [a device an agent can operate](/blog/agent-native-hardware#permissions), set a separate limit on the physical action.

## handoff | What should a hardware agent leave for the next person?

Leave a short note beside the review reports: the source revision, the last netlist export and the exact operations you approved. If several tools share the job, give [each design role a separate output](/blog/ai-agents-for-hardware-design#roles).

State any open disagreement plainly. “J2 pin one appears on the wrong end when viewed from the cable side” tells the reviewer where to look.

Judge a trial by whether someone else can reproduce the answer after the chat closes. If they can follow a named net and spot the swapped pair, the tool helps. If only a confident paragraph survives, ask a narrower question.

## faq | Frequently asked questions

? What is KiCad MCP? | It connects an assistant to KiCad operations through [Model Context Protocol tools](@mcp), such as listing components in a saved schematic.
? Does KiCad include its own MCP server? | The [KiCad 9 CLI](@cli) provides commands. Install a separate bridge such as [Seeed Studio’s server](@seeed) for MCP.
? Which KiCad versions work? | [Seeed](@seeed) supports basic analysis from 8 and specifies 10 for generation. [mixelpixx](@mix) lists 9 and 10.
? Can I use KiCad MCP with Codex? | Yes. Register the Seeed Python module as a [local stdio server in Codex](https://developers.openai.com/codex/mcp/).
? Is KiCad MCP free? | [mixelpixx](@mix) publishes its server under MIT. Check model and client charges separately.
? Can I use a KiCad MCP server with Claude? | Yes. [Claude Code](https://code.claude.com/docs/en/mcp) can launch the Seeed module over stdio. Review the operations it exposes and start with a sample project.
? Is a KiCad plugin required for MCP? | It depends on the server. Check whether each tool reads files, runs KiCad’s command line or needs the running editor.
? Does a local MCP server keep my design private? | Not on its own. Check what the client sends to its model provider and whether any tool contacts outside services.
? Should an assistant order the board after DRC passes? | No. Review connectivity against the intended circuit, inspect the exact manufacturing files and have a person approve the recipient, order and payment.`

