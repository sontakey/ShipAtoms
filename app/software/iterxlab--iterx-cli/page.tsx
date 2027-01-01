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
