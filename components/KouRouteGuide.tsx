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
          You build a board in three steps: draw the schematic, place the
          parts, then join their pads with copper tracks. That last step is
          routing. Until it is done, KiCad shows each missing connection as a
          thin straight line, the ratsnest.
        </p>
        <p>
          An autorouter draws the tracks for you within the board’s rules for
          track width, spacing and via size. A via is a plated hole that
          carries a track to another copper layer. Afterwards, KiCad’s{" "}
          <a href="/glossary/erc-drc">design rules check (DRC)</a> finds
          tracks that are too close and pads left unconnected.
        </p>
        <p>
          <strong>Autorouting works well</strong> for dense digital boards, a
          quick check that a placement can be routed, and comparing two
          placements.
          <strong> Route by hand</strong> power paths, fast signals such as
          USB, switching regulators, antennas and sensitive analog parts. Draw
          those first, then let the autorouter fill in the rest.
        </p>
        <p>
          A clean DRC means the copper follows the rules. It doesn’t mean the
          circuit works or that a track can carry its current. See{" "}
          <a href="/blog/ai-pcb-design-tools#evidence">
            how a board can pass DRC and still be wrong
          </a>
          .
        </p>
      </Panel>

      <Panel id="kouroute-how" title="How KouRoute routes a board">
        <p>
          KouRoute reads the outline, layers, net classes and spacing from the
          .kicad_pcb file and its .kicad_pro project. It turns each copper
          layer into a 0.05 mm grid and routes every net at once. Shared cells
          get more expensive on each pass, so nets with another way move aside
          until none overlap.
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
            Contested cells (yellow) disappear over eleven iterations. Image by
            Kouhei from the{" "}
            <a href={repo + "/blob/main/docs/images/negotiation.svg"}>KouRoute repository</a>{" "}
            (MIT).
          </figcaption>
        </figure>
        <p>
          This is negotiated congestion, from PathFinder, a routing algorithm
          for programmable chips. Each path is found with A* search, a standard
          shortest-path method on a grid. Neither idea is new. KouRoute adds the
          KiCad loop: it runs KiCad’s DRC, removes only the tracks that break a
          rule and routes those again.
        </p>
        <p>
          The optional placer uses simulated annealing: it tries small random
          moves and slowly stops accepting worse ones. It places capacitors and
          resistors since version 0.2.0, ICs and transistors since 0.4.0, and
          unplaced parts since 0.5.0. You set connectors, mounting holes and
          which side each part is on.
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
            The demo board after a Claude agent placed every part with KouRoute,
            given only J1 at the bottom and J2 at the top. Cropped from the{" "}
            <a href={repo + "/blob/main/docs/images/placement_all.svg"}>repository image</a>{" "}
            (MIT), which also shows the back.
          </figcaption>
        </figure>
      </Panel>

      <Panel id="kouroute-try" title="Try it on the demo board first">
        <p>
          You need KiCad 7 or newer and{" "}
          <a href="https://docs.astral.sh/uv/getting-started/installation/">uv</a>,
          which runs Python programs in one line. You don’t need Git or a C
          compiler. If none is installed, uv downloads one (about 100 MB) into
          its cache. This routes a four-layer demo board into a new
          kouroute-demo folder:
        </p>
        <CodeBlock label="Terminal" text={demo} />
        <p>
          When the last lines start with OK, open demo_4layer_routed.kicad_pcb
          in KiCad beside the unrouted demo_4layer.kicad_pcb. Show one copper
          layer at a time and follow a few nets.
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
            Place the parts, draw one closed outline on Edge.Cuts and set your
            board house’s limits in Board Setup. Save.
          </li>
          <li>
            Draw any power and fast-signal tracks yourself.
          </li>
          <li>
            Run KouRoute on the board file. It writes a separate
            _routed.kicad_pcb and refuses to overwrite the input.
          </li>
          <li>
            By default it rips up and reroutes existing tracks. Add{" "}
            <code>--keep-tracks</code> to keep the tracks you drew.
          </li>
          <li>
            Open the routed copy and run DRC again. Check power track widths,
            big ground or heat pads fed by one thin track, and fast signals
            that detour.
          </li>
        </ol>
        <p>
          The{" "}
          <a href={readme}>English README</a> lists every command and setting.
          The default README is in Japanese.
        </p>
      </Panel>

      <Panel id="kouroute-agent" title="Ask a coding agent to run it">
        <p>
          The author recommends a coding agent that runs commands on your
          computer, such as Claude Code. The repository’s AGENTS.md tells the
          agent not to overwrite your board, move parts unasked or change
          design rules, and to report open connections honestly.
        </p>
        <p>
          There are two prompts. For <strong>routing only</strong>, you place
          the parts. For{" "}
          <strong>placement plus routing</strong>, you draw the outline, load
          the schematic, flip back-side parts and say where connectors go; the
          agent places the rest. Here is the routing-only prompt from the
          README. Fill in the brackets:
        </p>
        <CodeBlock label="Prompt" text={routingPrompt} />
        <p>
          Read each request to install software or download a compiler before
          you agree. Then open the result in KiCad and look at the copper
          yourself. For the placement prompt and checklist, see{" "}
          <a href={readme + "#let-an-ai-do-it-recommended"}>Let an AI do it</a>.
          For agents that edit KiCad directly, compare the{" "}
          <a href="/blog/kicad-mcp">KiCad MCP servers</a>.
        </p>
      </Panel>

      <Panel id="kouroute-limits" title="Limits, and when another tool fits better">
        <p>
          KouRoute was created on December 26, 2026 and had 37 GitHub stars on
          January 1, 2027. It changes fast, so pin a release as above. The
          author lists these limits:
        </p>
        <ul style={list("disc")}>
          <li>No differential pairs or length matching. Route USB, camera and similar pairs by hand, then use --keep-tracks.</li>
          <li>It ignores current capacity, noise and heat.</li>
          <li>Through vias only. It can put many vias in pads, which the factory must fill and cap.</li>
          <li>Custom .kicad_dru rules are applied only by the DRC, not while routing.</li>
          <li>The placer does not move parts to the other side of the board.</li>
          <li>No documented board has been built and powered yet. They are checked only up to DRC.</li>
        </ul>
        <Table
          stackOnMobile
          headers={["Tool", "How it differs"]}
          rows={[
            [
              "Freerouting",
              "A long-standing open-source autorouter for KiCad. In the author’s one-board comparison it used fewer vias (499 against 740) and none in pads, which is easier to build.",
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
              "A desktop AI PCB design agent with a bundled KiCad. It offers Freerouting and its own router as one step of a wider workflow.",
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
          The author notes the comparison’s bias: one board, placed with an
          earlier KouRoute. To compare autorouters yourself, freeze placement,
          layers and rules, then compare open connections, via count and track
          length. ShipAtoms has not run that comparison.
        </p>
        <p>
          KouRoute is by{" "}
          <a href="https://github.com/kouhei1970">こうへい (Kouhei)</a> and is
          released under the MIT license. Images here come from the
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
