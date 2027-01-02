import { Panel, CardGrid, Specs, SectionHeading } from "@/components/LibraryKit";
import { Table } from "@/components/Table";
import { cardMedia } from "@/lib/cardMedia";
import projects from "@/data/projects.json";
import { pcbTools } from "@/lib/pcb";

export const fabPlaneHardware: Record<string, { href: string; title: string; description: string }> = {
  "fabplane--vaio-p-boards": {
    href: "/platforms/raspberry-pi",
    title: "Raspberry Pi platform",
    description: "The carrier holds a Raspberry Pi Compute Module 5. Compare the Raspberry Pi computers and Pico boards listed on ShipAtoms.",
  },
  "fabplane--open-stream-pad": {
    href: "/products/seeed-studio-xiao-nrf52840-sense",
    title: "Seeed Studio XIAO nRF52840 Sense",
    description: "Same nRF52840 XIAO family. The shortcut pad specifies the standard XIAO nRF52840, so check differences before substituting the Sense version.",
  },
  "fabplane--ps1-memory-card-usb": {
    href: "/products/raspberry-pi-pico",
    title: "Raspberry Pi Pico",
    description: "An RP2040 development board for trying the same chip. The memory card puts its own RP2040 directly on a custom board.",
  },
  "fabplane--playbridge-ps1-wireless-adapter": {
    href: "/chips/esp32",
    title: "ESP32 projects",
    description: "More projects built around the ESP32 family used by this wireless adapter.",
  },
};

export function FabPlaneGuide() {
  const tool = pcbTools.find((t) => t.slug === "fabplane--fabdesk")!;
  const builds = projects.filter((p) => Object.hasOwn(fabPlaneHardware, p.slug));
  return (
    <>
      <Panel id="fabplane-workflow" title="From a brief to a routed KiCad board">
        <img
          src="/brand/fabplane-logo.webp"
          alt="fabPlane logo"
          width={383}
          height={102}
          loading="lazy"
          style={{ width: 191, maxWidth: "100%", height: "auto", borderRadius: 8 }}
        />
        <p>
          KiCad is a free program for drawing circuits and laying out printed
          circuit boards. fabPlane, previously called Fabdesk, packages its own
          build of KiCad and connects it to a coding agent such as Claude Code
          or Codex. The agent reads and changes the circuit through named
          tools, and can also run KiCad’s command-line checks.
        </p>
        <ol>
          <li>
            <strong>Describe the board.</strong> Give the agent a sketch or a
            written brief with the supply voltage, main chips, connectors and
            board size. To change an existing board, open a copy of its
            .kicad_pro project.
          </li>
          <li>
            <strong>Review the proposed changes.</strong> Compare the parts,
            connections and copper before and after the edit. In supervised
            mode the agent asks before writing; full mode lets it write without
            stopping.
          </li>
          <li>
            <strong>Route and check.</strong> An autorouter draws the copper
            connections. fabPlane offers Freerouting and its own fab_router,
            among others. Run electrical rules checks (ERC) for wiring problems
            and design rules checks (DRC) for spacing, unconnected copper and
            manufacturing limits.
          </li>
          <li>
            <strong>Prepare the case and files.</strong> Use FreeCAD to fit an
            enclosure, then inspect the exported fabrication files and bill of
            materials yourself.
          </li>
        </ol>
        <figure style={{ margin: "20px 0 0" }}>
          <img
            src="/brand/fabplane-review.webp"
            alt="fabPlane review screen comparing a saved PCB and schematic and showing generated outputs"
            width={1200}
            height={750}
            loading="lazy"
            style={{ width: "100%", height: "auto", borderRadius: 8 }}
          />
          <figcaption>
            Review screen from the{" "}
            <a href="https://github.com/fabPlane/fabdesk/tree/main/docs/screenshots">fabPlane repository</a>.
          </figcaption>
        </figure>
      </Panel>

      <Panel id="fabplane-tools" title="Desktop app, design MCP server and CLI">
        <p>
          fabPlane has two different Model Context Protocol (MCP) servers, the
          connections that let an AI assistant call outside tools. Use the one
          that matches the job.
        </p>
        <Specs
          rows={[
            ["Delivery", tool.delivery.join(", ")],
            ["Platforms", "macOS on Apple Silicon, Windows x64 and Linux x64"],
            ["Latest release", tool.maintenance],
            ["Desktop design server", "fabplane-mcp comes with the desktop release. It can inspect, create, edit, route and check boards, including with the desktop window closed."],
            ["Read-only inspection", "Start fabplane-mcp with --mode review to let an assistant inspect a saved board without editing it."],
            ["Parts and inventory CLI", "Install @fabplane/cli with npm. This separate command manages parts lists, carts and inventory on fabplane.com and requires sign-in for those account features."],
            ["Browser catalog", <a key="catalog" href="https://fabplane.com/explore/">Explore public boards</a>],
          ]}
        />
        <p>
          With Node.js 20 or newer, install the separate command-line tool and
          check its version:
        </p>
        <pre style={{ overflowX: "auto", whiteSpace: "pre-wrap", fontSize: 13, lineHeight: 1.55 }}>
          <code>{"npm i -g @fabplane/cli\nfabplane version"}</code>
        </pre>
        <p>
          Version 0.3.0 of that package offers 15 MCP tools for organizations,
          purchase destinations, parts carts and inventory. The{" "}
          <code>--desktop</code> option adds three tools that connect to a
          running desktop app. See the{" "}
          <a href="https://fabplane.com/docs/cli/">CLI documentation</a>.
        </p>
      </Panel>

      <section id="fabplane-builds">
        <SectionHeading>Open hardware built with fabPlane</SectionHeading>
        <p>
          Start with the shortcut pad to see a complete small device, including
          its case and firmware. The VAIO P boards show how a larger computer
          can be split across several circuit boards.
        </p>
        <CardGrid
          items={builds.map((p) => ({
            href: "/projects/" + p.slug,
            title: p.name,
            description: p.chips.join(", ") + " · " + p.summary,
            image: cardMedia("/projects/" + p.slug),
          }))}
        />
        <p>
          fabPlane also shows{" "}
          <a href="https://fabplane.com/team/retromidi-55/">RetroMIDI 55</a>, a
          Compute Module 5 sound module whose enclosure was printed before its
          boards were fabricated. Its linked GitHub repository was not publicly
          available when this page was checked.
        </p>
      </section>

      <Panel id="fabplane-licenses" title="What is open source, and what to check">
        <p>
          The desktop app is free to download. Its original source is
          Apache-2.0, and the separate parts CLI is MIT. fab_router is available
          under GPL-3.0 or a commercial license. The public PCB and CAD bridge
          repositories, fab_pcb and fab_cad, have no overall license declared,
          and fabPlane’s third-party notices record this as an open licensing
          gap. The hosted website and accounts have their own terms.
        </p>
        <ul>
          <li>
            The homepage says every change waits for acceptance. The repository
            documents both full and supervised threads, and says supervised
            threads currently work with Claude Code. Check the mode before
            editing, and keep the project in Git.
          </li>
          <li>
            Several published fabPlane boards have passed software checks but
            have not been built. A clean DRC report does not prove that a
            circuit works.
          </li>
          <li>
            The project is early and releases frequently. The mobile companion
            is experimental.
          </li>
          <li>
            ShipAtoms checked the released files and documentation and listed
            the CLI’s MCP tools. The desktop design workflow has not been
            hands-on tested here.
          </li>
        </ul>
        <Table
          stackOnMobile
          headers={["Alternative", "How it differs"]}
          rows={[
            ["Flux", "A hosted, collaborative circuit editor with an AI assistant."],
            ["Quilter", "Focuses on placing and routing a board from an existing circuit."],
            ["KouRoute", "A free command-line autorouter for placed KiCad boards, with optional part placement."],
            ["atopile", "Describes reusable circuits as code and compiles them toward KiCad."],
            ["JITX", "A commercial code-first tool for parametric and high-speed board design."],
          ]}
        />
        <p>
          To route a placed KiCad board without an agent, try the{" "}
          <a href="/software/kouhei1970--kouroute">KouRoute autorouter</a> on
          its demo board.
        </p>
        <CardGrid
          compact
          items={[
            { href: "/blog/ai-pcb-design-tools", title: "AI PCB design tools" },
            { href: "/compare/ai-schematic-generators", title: "Compare AI schematic generators" },
            { href: "/guides/vibe-hardware", title: "Build with an AI hardware agent" },
            { href: "/blog/kicad-tutorial", title: "KiCad for beginners" },
            { href: "/blog/kicad-mcp", title: "KiCad MCP servers" },
          ]}
        />
      </Panel>
    </>
  );
}

const platformBuilds: Record<string, string[]> = {
  "raspberry-pi": ["fabplane--vaio-p-boards", "fabplane--ps1-memory-card-usb"],
  "seeed-studio": ["fabplane--open-stream-pad"],
};

export function FabPlanePlatformNote({ slug }: { slug: string }) {
  if (!platformBuilds[slug]) return null;
  if (slug === "raspberry-pi")
    return (
      <p>
        To see how a carrier board supports a Raspberry Pi Compute Module 5,
        study the <a href="/projects/fabplane--vaio-p-boards">VAIO P replacement boards</a>.
        The <a href="/projects/fabplane--ps1-memory-card-usb">PS1 Memory Card USB</a>{" "}
        uses the same RP2040 chip as the Raspberry Pi Pico.
      </p>
    );
  return (
    <p>
      The <a href="/projects/fabplane--open-stream-pad">Open Stream Pad</a>{" "}
      shows how to put a XIAO nRF52840 on a custom carrier with keys, a display
      and a rotary dial.
    </p>
  );
}
