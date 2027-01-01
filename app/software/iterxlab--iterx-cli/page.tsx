import { CodeBlock } from "@/components/CodeBlock";
import { IterxGuide } from "@/components/IterxGuide";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/software/iterxlab--iterx-cli");
export default function Page() {
  return (
    <IterxGuide
      slug="iterxlab--iterx-cli"
      sections={[
        [
          "agent",
          "What can an agent do?",
          <>
            <p>
              The command-line interface (CLI) runs hardware tasks from a
              terminal. Its local Model Context Protocol (MCP) server exposes
              tasks to Claude Code, Codex, Cursor and Trae. The coding agent
              interprets your request. Iterx supplies part records, build tools
              and simulation.
            </p>
            <ul>
              <li>Look up a module and its documented pins.</li>
              <li>
                Check the netlist for wiring conflicts and missing connections.
              </li>
              <li>
                Build firmware with the project’s recorded libraries and
                toolchain.
              </li>
              <li>Run a simulated input sequence and inspect the outputs.</li>
              <li>Prepare a fabrication package for human review.</li>
            </ul>
            <p>
              Ask for a display module’s pin list and a netlist, the list of
              pins wired together. Compare power and ground with the actual
              module. Then let the agent compile firmware and simulate a screen
              update. Inspect Gerber or JLCPCB exports locally. Keep file
              uploads, flashing and orders subject to separate approval.
            </p>
          </>,
        ],
        [
          "setup",
          "Set up Claude Code",
          <>
            <p>
              Use Node.js 22 or newer and npm. Open a terminal in the project
              you want Claude Code to work on. The first command installs the
              published package globally. The second opens the IterxAI account
              authorization flow. The last configures Claude Code for the
              project.
            </p>
            <CodeBlock
              label="Terminal"
              text={"npm i -g @iterx/cli\niterx login\niterx setup claude"}
            />
            <p>
              Review the generated project rules, skill and{" "}
              <code>.mcp.json</code> before enabling the server. For Codex,
              Cursor or Trae, follow the client-specific instructions in the{" "}
              <a href="https://www.iterx.ai/en/docs/cli-mcp">setup guide</a>.
            </p>
          </>,
        ],
        [
          "simulation",
          "When to use Wokwi",
          <p>
            For a first button circuit, Wokwi lets you move wires on a virtual
            breadboard and share a browser link. Choose Iterx when you want an
            agent to repeat the same firmware build and simulation after each
            wiring change. Compare the{" "}
            <a href="/tools/esp32-simulator">
              supported boards and peripherals
            </a>{" "}
            first. Neither environment can confirm the current your physical
            display draws at startup.
          </p>,
        ],
        [
          "access",
          "Account and privacy limits",
          <>
            <p>
              IterxAI documents 38 commands and 56 MCP tools. Only help, account
              status and diagnostics are public. The other 53 require a free
              account. The guide covers v0.11.0. Check the installed list with{" "}
              <code>iterx mcp --list-tools --json</code> before granting access.
            </p>
            <p>
              Standard CLI operations use no Iterx AI credits. Desktop chat can
              spend app quota and your agent may charge separately. Signed-in
              automatic issue reports can include unsuccessful parts searches.
              Set <code>ITERX_AUTO_FEEDBACK=0</code> to disable those reports
              before working with sensitive part names.
            </p>
          </>,
        ],
        [
          "versions",
          "Which package does what?",
          <p>
            npm lists <code>@iterx/cli</code> v0.12.0 for the agent interface
            and <code>@iterx/builder</code> v0.3.0 for builds and simulation.
            Both repositories use Apache-2.0. IterxAI describes five simulation
            engines and 191 peripheral models. Check support for your board and
            display before relying on a simulated result.
          </p>,
        ],
      ]}
      sources={[
        ["IterxAI and the published npm command", "https://www.iterx.ai/en"],
        ["Wokwi ESP32 simulation", "https://docs.wokwi.com/guides/esp32"],
        ["CLI and MCP documentation", "https://www.iterx.ai/en/docs/cli-mcp"],
        [
          "CLI repository and feedback settings",
          "https://github.com/iterxlab/iterx-cli",
        ],
        [
          "Builder repository and model support",
          "https://github.com/iterxlab/iter-builder",
        ],
        ["CLI on npm", "https://www.npmjs.com/package/@iterx/cli"],
        ["Builder on npm", "https://www.npmjs.com/package/@iterx/builder"],
      ]}
    />
  );
}
