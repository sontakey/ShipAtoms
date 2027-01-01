export default `A KiCad MCP server gives an AI assistant a set of tools for working with circuit files. Start by letting it read a disposable schematic and report which pins connect. Compare the answer with a known wiring map. Grant write access separately, and keep manufacturing uploads and payment under human control.

! [Seeed Studio’s server](@seeed) supports basic analysis on KiCad 8 or newer and specifies KiCad 10 for board generation. Check the specific tools you need against the installed version.
! With the violations flag enabled, [KiCad 9’s command line](@cli) returns 5 for reported ERC or DRC violations and 0 for a clean check. A command that failed to run needs its own investigation.

## meaning | What does MCP add to KiCad?

Imagine asking a coding assistant to find every connection to a socket before you move it. If you give it a screenshot, you have to decide how much of the drawing to include. A wire might continue on another sheet. With a suitable tool the assistant can ask for the connections by name and return the pin identifiers you need to check.

MCP stands for Model Context Protocol. Its [tools specification](@mcp) describes how a client discovers operations and calls them with structured arguments. Think of the client as the application where you type. A server offers a menu of operations. Each tool on that menu has a name and an input format. The assistant can propose an operation. The client and the permissions of the running process determine what actually happens.

The distinction matters when someone says an assistant “supports KiCad.” Opening the board on your screen, reading a saved schematic and generating a fresh project are different jobs. If the server only sees a file, a change sitting unsaved in the editor may be absent from the answer. Save a copy and agree on its name before testing.

## choose | Which KiCad MCP server should you try first?

Start with a question you can grade. [Seeed Studio’s repository](@seeed) documents component and net listing, traces from an exported netlist and rule checks through the KiCad command line. A net is a set of points meant to be electrically connected. A netlist records those connections in a form another tool can inspect.

There are multiple independent implementations. Compare the [Seeed Studio catalog entry](/projects/seeed-studio--kicad-mcp-server) with [mixelpixx’s entry](/projects/mixelpixx--kicad-mcp-server) and read the [second project’s setup instructions](@mix). Match the repository owner as well as the name. Configuration meant for one project is a poor place to guess how another behaves.

| Server | KiCad target | Read and write access | License |
| [Seeed Studio](@seeed) | 8+ for analysis, 10 with standard libraries for generation | Reads saved files and runs the CLI. Experimental tools generate schematics and route small boards. | MIT, separate terms for some ST data |
| [mixelpixx](@mix) | 9 and 10 | Python bindings read and edit designs, including placement and routing. Live editor IPC is experimental. | MIT |
| [KiCad MCP Pro](https://github.com/oaslananka/kicad-mcp-pro) | [10.0.x primary, 8.x limited to file reads and migration](https://github.com/oaslananka/kicad-mcp-pro/blob/HEAD/compatibility.yaml) | File and CLI review by default. Controlled edits require the build profile and write mode. | AGPL-3.0-only |

IPC means communication with a running application. For a repeatable first review, choose a saved file so you can reopen the exact input after the chat.

[fabPlane](/software/fabplane--fabdesk) ships two servers. Its desktop release includes fabplane-mcp for designing and checking boards; start it with --mode review for read-only inspection. The separate @fabplane/cli package runs fabplane mcp for parts lists, carts and inventory, and fabplane mcp --desktop adds a bridge to the desktop app.

## setup | Connect Seeed Studio to Claude Code or Codex

Use [Seeed’s source install](@seeed) in a fresh Python 3.10+ environment with KiCad 9 on PATH for this analysis exercise. Run these commands in a terminal. Keep the checkout in place because the install is editable.

~~~
git clone https://github.com/Seeed-Studio/kicad-mcp-server.git
cd kicad-mcp-server
python -m pip install -e .
kicad-cli version
python -c "import sys, kicad_mcp_server; print(sys.executable)"
~~~

In your disposable board directory, run just the registration line for your client. Replace /absolute/path/to/python with the last command’s output, keeping the quotes. The client launches the local Python module and exchanges messages over standard input and output.

[Claude Code registration](https://code.claude.com/docs/en/mcp)

~~~
claude mcp add --transport stdio kicad -- "/absolute/path/to/python" -m kicad_mcp_server
~~~

[Codex registration](https://developers.openai.com/codex/mcp/)

~~~
codex mcp add kicad -- "/absolute/path/to/python" -m kicad_mcp_server
~~~

Restart the client and look for list_schematic_components in its tools. Try the adapter prompt below before authorizing writes.

| Connection symptom | Check first | Next step |
| Server exits at launch | Repeat the Python import above with the configured executable | Correct the interpreter path and restart the client |
| Listing works but rule checks fail to start | Run kicad-cli version from the client environment | Make KiCad available on that PATH |
| Full board analysis fails | Can the selected Python import pcbnew? | Use the KiCad-compatible interpreter described by [Seeed](@seeed) |
| Nets look unchanged | Compare the saved file path and export time | Save and regenerate the netlist from that copy |

Write down the installed KiCad version, server revision, client and project copy. Check the setup instructions for dependencies on KiCad’s Python environment. Seeed distinguishes the environment for full PCB analysis from access to the command line. Test the smallest operation first. Reinstalling an entire editor because an assistant cannot find a file makes diagnosis harder.

| Question | Smallest useful permission | Evidence to ask for |
| Which connector symbols are present? | Read the saved schematic | References and values with the input path |
| Where does a pin connect? | Read an existing netlist | Every endpoint on that net |
| Can the server export a netlist? | Write to an empty output directory | New file and revision used |
| Is a proposed edit acceptable? | Write to a disposable copy only | File diff and independent rule reports |
| What would it cost to make? | Separate review before any upload | Named recipient and exact files to disclose |

## test | How do you test a server without risking a board?

Use the unpowered adapter from the [first PCB walkthrough](/blog/prompt-to-pcb-design). Two connectors are enough. Draw a line on paper for each intended connection and keep this answer sheet out of the prompt. Label both ends, including the connector reference. A bare “pin one” is ambiguous as soon as you have two connectors.

Work in a fresh folder with no customer files, credentials or factory access. Restrict the process to that folder using the controls you have available. A sentence asking for read-only behavior is a useful instruction to the assistant. It cannot restrict what the server process can open. If you cannot enforce the boundary, use a non-sensitive example in an isolated environment or stay with the editor.

Try this request with just the listing operations enabled.

> Inspect the saved adapter schematic. Return the component references and the names of the nets you can actually read. Identify the input file. If you cannot see pin endpoints, say so. Stop before exporting or changing anything.

[Seeed’s examples](https://github.com/Seeed-Studio/kicad-mcp-server/blob/HEAD/docs/USAGE.md) call the listing tools list_schematic_components and list_schematic_nets. Check the client’s activity log. Did it invoke a listing tool? Did the response identify the intended copy? Keep an answer that says “endpoints unavailable” separate from one that says “no connections.” They call for very different next steps.

Now supply a matching netlist or authorize a fresh export into the test folder. Ask for each pin on one connector and the far end of its net. Compare every row to the paper map. Repeat after swapping two connections in a second copy, saving it and regenerating the netlist. If you get the original answer twice, check for a stale export before blaming the model.

## adapter | Build a two-connector adapter in KiCad 9

This illustrative exercise uses the [KiCad editor workflow](https://docs.kicad.org/9.0/en/getting_started_in_kicad/getting_started_in_kicad.html). Keep the server in a review role.

1. Create an adapter project. Draw two two-pin connectors, J1 and J2. Wire pin 1 to pin 1 and pin 2 to pin 2. Label the nets A and B, assign matching footprints and save.
2. Export the netlist with the command below. Have the assistant trace A and B. Compare all four endpoints with the drawing and run the schematic electrical check below before layout.
3. Choose Tools → Update PCB from Schematic. Draw a closed outline on Edge.Cuts. Place the connectors on opposite edges and inspect pin 1 from the mating side.
4. Route each connection along its guide line. Save the board and run the independent checks below. Inspect any remaining unrouted connections before exporting.

~~~
kicad-cli sch export netlist --output adapter.net adapter.kicad_sch
~~~

## checks | Can an AI assistant verify its own PCB edits?

A good review uses evidence the design author cannot silently redefine. Keep your intended pin map outside the working copy. Run the checks yourself against the saved candidate and keep the raw reports. These are example commands for KiCad 9, run from the disposable directory using the filenames shown.

~~~
kicad-cli sch erc --exit-code-violations -o adapter-erc.rpt adapter.kicad_sch
kicad-cli pcb drc --exit-code-violations -o adapter-drc.rpt adapter.kicad_pcb
~~~

Inspect the result of each command separately. [KiCad’s CLI manual](@cli) describes the flags and severity filters. Check the rule settings and any exclusions in the change set. A warning that disappears because a rule changed deserves a review of that rule.

[ERC and DRC](/glossary/erc-drc) answer different questions about electrical rules and board geometry. A perfectly spaced trace can connect the wrong contacts if the drawing specifies the wrong net. Keep the deliberately swapped copy as a test of your review. The paper comparison should reject it even if the automated reports look fine.

For a proposed edit, diff the source and inspect the rendered board. Ask where the plug goes and which way the cable leaves. A connector can be electrically plausible and impossible to reach after assembly. The [AI PCB tools comparison](/blog/ai-pcb-design-tools) covers what routing benchmarks actually measure.

## outputs | Inspect Gerbers and a bill of materials

After review, use [KiCad 9’s export commands](@cli) on the same revision. Use an empty output folder for the Gerbers so older plots cannot mask a missing layer.

~~~
kicad-cli pcb export gerbers --output plots/ adapter.kicad_pcb
kicad-cli sch export bom --output adapter.csv adapter.kicad_sch
~~~

Open the plots in Gerber Viewer. Check the outline, pad openings and copper against the connector orientation. Find J1 and J2 in the CSV and compare their values and footprints. These are practice outputs. Drills require a separate export and a fabricator may require additional files.

## permissions | What changes when you connect a fab or a 3D printer?

A local report and a supplier quote can look identical in a chat transcript. Inspect the destination before approving a call. A quote may require sending geometry outside your computer. A local operation can still change a preset you rely on for tomorrow’s print.

| Interface | Documented action | Where to pause |
| [PrusaSlicer 3.0.0-beta1](@prusa) | Change presets, slice and inspect a preview | Before saving over a profile or exporting machine instructions |
| [OSH Cut](@osh) | Check metal parts and build a priced cart | Before disclosing any part file |
| [Slant 3D](@slant) | Quote an STL and provide a checkout path | Before upload, then again at checkout |

The PrusaSlicer beta release notes say the server starts disabled, accepts local connections only and requires an API key by default. Check the notes for your version before relying on those defaults. Keep credentials out of project notes. Use a separate test profile and inspect the slice preview before you consider any physical run.

A [fab MCP](/glossary/fab-mcp) can put an external service one decision away from a local design. Review the [factory interface guide](/guides/fab-mcps-and-apis) before choosing a server from the [fab MCP directory](/fab-mcps). Ask who receives the geometry and whether you have permission to share it. A cart is already further along than an estimate on paper. Keep payment details outside the agent’s workspace. For [a device an agent can operate](/blog/agent-native-hardware#permissions), set a separate limit on the physical action itself.

## handoff | What should a hardware agent leave for the next person?

Keep a small handoff note beside the review reports. Include the source revision, the last netlist export and the exact operations you approved. If several tools share the job, assign [a separate output to each design role](/blog/ai-agents-for-hardware-design#roles). Name the remaining disagreement in plain language. “J2 pin one appears on the wrong end when viewed from the cable side” tells the reviewer where to look.

For a first trial, judge the tool by how quickly another person can reproduce the answer after closing the chat. If they can open the same drawing, follow a named net and spot the swapped pair, you have a useful review aid. If the only surviving evidence is a confident paragraph, repeat the exercise with a narrower question.

## faq | Frequently asked questions

? What is KiCad MCP? | It connects an assistant to KiCad operations through [Model Context Protocol tools](@mcp), such as listing components in a saved schematic.
? Does KiCad include its own MCP server? | The [KiCad 9 CLI](@cli) provides commands. Install a separate bridge such as [Seeed Studio’s server](@seeed) for MCP.
? Which KiCad versions work? | [Seeed](@seeed) supports basic analysis from 8 and specifies 10 for generation. [mixelpixx](@mix) lists 9 and 10.
? Can I use KiCad MCP with Codex? | Yes. Register the Seeed Python module as a [local stdio server in Codex](https://developers.openai.com/codex/mcp/).
? Is KiCad MCP free? | [mixelpixx](@mix) publishes its server under MIT. Check model and client charges separately.
? Can I use a KiCad MCP server with Claude? | Yes. [Claude Code](https://code.claude.com/docs/en/mcp) can launch the Seeed module over stdio. Review the operations it exposes and start with a sample project.
? Is a KiCad plugin required for MCP? | It depends on the implementation and operation. Check whether the tool reads files, runs KiCad’s command line or needs access to the running editor.
? Does a local MCP server keep my design private? | Local execution alone cannot establish that. Check what the client sends to its model provider and whether individual tools contact external services.
? Should an assistant order the board after DRC passes? | No. Review connectivity against the intended circuit, inspect the exact manufacturing files and have a person approve the recipient, order and payment.`

