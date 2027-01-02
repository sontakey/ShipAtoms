import { Panel, CardGrid, Specs } from "@/components/LibraryKit";
import { CodeBlock } from "@/components/ReadingKit";
import { Table } from "@/components/Table";

const repo = "https://github.com/kouhei1970/KouRoute";
const readme = repo + "/blob/main/README.en.md";
const demo =
  "uvx --from https://github.com/kouhei1970/KouRoute/archive/refs/tags/v0.7.0.zip kouroute demo";
const routingPrompt = `I have a KiCad board with its parts already placed. Please route it with KouRoute.

- Board: [path of the .kicad_pcb file]
- KouRoute: get https://github.com/kouhei1970/KouRoute and follow the steps in its AGENTS.md.
- Wishes: [for example: GND as a plane on the first inner layer, power tracks 0.5 mm wide; or "none"]
- Do not change the original board file. Put the result in a new file.
- Do not move parts or change the design rules.
- If anything is unclear, ask me before you start routing.
- When you are done, tell me how many connections are open, how many errors there are, and what I should check in KiCad.`;

const list = (type: string) => ({ listStyle: type, paddingInlineStart: "1.5rem", display: "grid", gap: 8 });

export const kouRouteSections: [string, string][] = [
  ["kouroute-autorouting", "What autorouting is"],
  ["kouroute-how", "How KouRoute routes"],
  ["kouroute-try", "Try it safely"],
  ["kouroute-agent", "Ask a coding agent"],
  ["kouroute-limits", "Limits and alternatives"],
];

export function KouRouteGuide() {
  return (
    <>
      <Panel id="kouroute-autorouting" title="What autorouting is, and when to use it">
        <p>
          A printed circuit board is built in three steps. You draw the
          schematic, place the parts on the board, and then join their pads
          with copper tracks. That last step is called routing. Until it is
          done, KiCad shows each missing connection as a thin straight line,
          called the ratsnest.
        </p>
        <p>
          An autorouter draws those tracks for you. It has to follow the
          board’s design rules: how wide a track must be, how far apart two
          tracks must stay, and how big a via can be. A via is a small plated
          hole that carries a track from one copper layer to another. After
          routing, KiCad’s{" "}
          <a href="/glossary/erc-drc">design rules check (DRC)</a> looks for
          tracks that are too close, pads left unconnected and other rule
          breaks.
        </p>
        <p>
          <strong>Autorouting works well</strong> for dense digital boards with
          many ordinary signals, for a quick first pass that shows whether a
          placement can be routed at all, and for comparing two placements.
          <strong> Route by hand</strong> where the physics matters: power
          paths that carry real current, fast signals such as USB, switching
          regulators, antennas and sensitive analog parts. A common approach is
          to draw those first and let the autorouter fill in the rest.
        </p>
        <p>
          A clean DRC shows that the copper follows the rules. It does not show
          that the circuit works, that a track is wide enough for its current,
          or that the board is quiet. See{" "}
          <a href="/blog/ai-pcb-design-tools#evidence">
            how a board can pass DRC and still be wrong
          </a>
          .
        </p>
      </Panel>

      <Panel id="kouroute-how" title="How KouRoute routes a board">
        <p>
          KouRoute reads the outline, layers, net classes and spacing from the
          .kicad_pcb file and its .kicad_pro project. It turns each copper layer
          into a 0.05 mm grid, then routes every net at once. On the first pass
          nets may overlap. Each overlapping cell then becomes more expensive,
          and the cost is remembered between passes. Nets that have another way
          move aside, until no cell is shared.
        </p>
        <figure style={{ margin: "16px 0" }}>
          <div style={{ overflowX: "auto" }}>
          <img
            src="/brand/kouroute-negotiation.webp"
            alt="Three snapshots of the demo board while routing: 994 contested cells after the first iteration, 132 after the fourth and none after the eleventh"
            width={1600}
            height={447}
            loading="lazy"
            style={{ width: "100%", minWidth: 720, height: "auto", borderRadius: 8, background: "#fff" }}
          />
          </div>
          <figcaption>
            Contested cells, in yellow, disappear over eleven iterations. Image
            by Kouhei from the{" "}
            <a href={repo + "/blob/main/docs/images/negotiation.svg"}>KouRoute repository</a>{" "}
            (MIT).
          </figcaption>
        </figure>
        <p>
          This method is called negotiated congestion. It comes from PathFinder,
          a well-known routing algorithm for programmable chips. Each single
          path is found with an A* search, a standard way to find a short path
          on a grid. Neither idea is new. KouRoute’s contribution is packaging
          them for KiCad: it hands the result back to KiCad’s DRC, removes only
          the tracks that break a rule and routes those again.
        </p>
        <p>
          The optional placer moves parts by simulated annealing. It tries many
          small random moves, keeps the better ones and slowly stops accepting
          worse ones. Small parts such as capacitors and resistors can be placed
          since version 0.2.0, ICs and transistors since 0.4.0, and parts that
          were never placed since 0.5.0. You choose where connectors and
          mounting holes go, and which side each part is on.
        </p>
        <figure style={{ margin: "16px 0 0" }}>
          <img
            src="/brand/kouroute-placement.webp"
            alt="Front side of the KouRoute demo board after automatic placement, with the microcontroller U1 in the middle, connector J2 along the top and J1 along the bottom"
            width={1200}
            height={930}
            loading="lazy"
            style={{ width: "100%", maxWidth: 640, height: "auto", borderRadius: 8, background: "#fff" }}
          />
          <figcaption>
            Front of the demo board after a Claude agent placed every part with
            KouRoute. The only wishes were J1 at the bottom and J2 at the top.
            Cropped from the{" "}
            <a href={repo + "/blob/main/docs/images/placement_all.svg"}>repository image</a>{" "}
            (MIT), which also shows the back.
          </figcaption>
        </figure>
      </Panel>

      <Panel id="kouroute-try" title="Try it on the demo board first">
        <p>
          You need KiCad 7 or newer and{" "}
          <a href="https://docs.astral.sh/uv/getting-started/installation/">uv</a>,
          a tool that runs Python programs in one line. You do not need Git or a
          C compiler. If none is installed, uv downloads one of about 100 MB
          into its cache. This command routes a four-layer demo board into a
          new folder called kouroute-demo:
        </p>
        <CodeBlock label="Terminal" text={demo} />
        <p>
          When the last lines start with OK, open demo_4layer_routed.kicad_pcb
          in KiCad next to the unrouted demo_4layer.kicad_pcb in the same
          folder. Show one copper layer at a time and follow a few nets from pad
          to pad.
        </p>
        <h3>What ShipAtoms saw</h3>
        <Specs
          rows={[
            ["Tested", "v0.7.0 on Linux with KiCad 9.0.2, January 1, 2027"],
            ["Board", "34 × 26 mm, 4 layers, 47 nets"],
            ["Unconnected", "116 connections before, 0 after"],
            ["DRC", "0 errors and 0 warnings"],
            ["Copper", "943 tracks and 108 vias"],
            ["Time", "4.6 s to route, 10 s including the first uvx install"],
            ["Independent check", "kicad-cli pcb drc --severity-all: 0 unconnected, 0 violations"],
            ["Not tested", "The board was not fabricated"],
          ]}
        />
        <h3 style={{ marginTop: 24 }}>Then route a copy of your own board</h3>
        <ol style={list("decimal")}>
          <li>
            Place the parts in KiCad, draw one closed outline on Edge.Cuts and
            set your board house’s limits in Board Setup. Save.
          </li>
          <li>
            Draw power and fast-signal tracks yourself if the board has them.
          </li>
          <li>
            Run KouRoute on the board file. It writes a separate
            _routed.kicad_pcb and refuses to overwrite the input.
          </li>
          <li>
            Existing tracks are removed and routed again by default. Add{" "}
            <code>--keep-tracks</code> to keep the tracks you drew.
          </li>
          <li>
            Open the routed copy and run DRC again in KiCad. Check power track
            widths, large ground or heat pads joined by one thin track, and any
            fast signal that takes a detour.
          </li>
        </ol>
        <p>
          The{" "}
          <a href={readme}>English README</a> lists every command and setting.
          The default README in the repository is in Japanese.
        </p>
      </Panel>

      <Panel id="kouroute-agent" title="Ask a coding agent to run it">
        <p>
          The author recommends giving the job to a coding agent that can run
          commands on your computer, such as Claude Code. The repository
          includes AGENTS.md, a set of steps written for the agent. It tells the
          agent never to overwrite your board, not to move parts unless asked,
          not to change design rules and to report open connections honestly.
        </p>
        <p>
          There are two prompts. With <strong>routing only</strong>, you place
          the parts and the agent routes. With{" "}
          <strong>placement plus routing</strong>, you draw the outline, load
          the schematic, flip any back-side parts and say where the connectors
          go. The agent places the rest and then routes. This is the
          routing-only prompt from the README, with the parts in brackets for
          you to fill in:
        </p>
        <CodeBlock label="Prompt" text={routingPrompt} />
        <p>
          The agent may ask to install software or download a compiler. Read
          each request before you agree. When it is done, open the result in
          KiCad yourself. An agent’s summary is not a substitute for looking at
          the copper. For the full placement prompt and the checklist, see{" "}
          <a href={readme + "#let-an-ai-do-it-recommended"}>Let an AI do it</a>.
          For agents that edit KiCad directly, compare the{" "}
          <a href="/blog/kicad-mcp">KiCad MCP servers</a>.
        </p>
      </Panel>

      <Panel id="kouroute-limits" title="Limits, and when another tool fits better">
        <p>
          KouRoute was created on December 26, 2026 and had 37 GitHub stars on
          January 1, 2027. It changes quickly, so pin a release as in the
          command above. The author notes these limits:
        </p>
        <ul style={list("disc")}>
          <li>No differential pairs or length matching. Route USB, camera and similar pairs by hand and keep them with --keep-tracks.</li>
          <li>It does not calculate current capacity and knows nothing about noise or heat.</li>
          <li>Through vias only. It can put many vias inside pads, which a factory must fill and cap.</li>
          <li>Custom .kicad_dru rules are applied only by the DRC, not while routing.</li>
          <li>The placer does not move parts to the other side of the board.</li>
          <li>None of the documented boards has been built and powered yet. They are checked up to DRC only.</li>
        </ul>
        <Table
          stackOnMobile
          headers={["Tool", "How it differs"]}
          rows={[
            [
              "Freerouting",
              "A long-standing open-source autorouter that works with KiCad. In the author’s single-board comparison it used fewer vias (499 against 740) and none in pads, which is easier to manufacture.",
            ],
            [
              "KiCadRoutingTools",
              "Supports differential pairs and length matching. The author recommends it for boards that need either.",
            ],
            [
              "Quilter",
              "A cloud service that places and routes a board from an existing circuit and reads KiCad files.",
            ],
            [
              "fabPlane",
              "A desktop AI PCB design agent with a bundled KiCad. It offers Freerouting and its own router as one step in a wider workflow.",
            ],
          ]}
        />
        <p>
          Project links:{" "}
          <a href="https://github.com/freerouting/freerouting">Freerouting</a>,{" "}
          <a href="https://github.com/drandyhaas/KiCadRoutingTools">KiCadRoutingTools</a>,{" "}
          <a href="https://www.quilter.ai/">Quilter</a> and{" "}
          <a href="/software/fabplane--fabdesk">fabPlane</a>.
        </p>
        <p>
          The author’s comparison is honest about its bias: one board, whose
          placement had been tuned with an earlier KouRoute. To compare
          autorouters yourself, freeze the placement, layers and rules, then
          compare open connections, via count and track length on the same
          board. ShipAtoms has not run that comparison.
        </p>
        <p>
          KouRoute is by{" "}
          <a href="https://github.com/kouhei1970">こうへい (Kouhei)</a> and is
          released under the MIT license. Images on this page come from the
          repository; see the{" "}
          <a href="/card-media/kouhei1970--kouroute.LICENSE.txt">MIT notice</a>.
        </p>
        <CardGrid
          compact
          items={[
            { href: "/blog/kicad-tutorial#layout", title: "Place, route and run DRC in KiCad" },
            { href: "/blog/ai-pcb-design-tools", title: "AI PCB design tools" },
            { href: "/pcb-tools", title: "PCB viewers, converters and automation" },
            { href: "/blog/automated-dfm-checks", title: "Automated DFM checks" },
            { href: "/compare/ai-schematic-generators", title: "Compare AI schematic generators" },
          ]}
        />
      </Panel>
    </>
  );
}
