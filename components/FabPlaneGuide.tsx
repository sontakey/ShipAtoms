import { Panel, CardGrid, Specs, SectionHeading } from "@/components/LibraryKit";
import { Table } from "@/components/Table";
import { cardMedia } from "@/lib/cardMedia";
import projects from "@/data/projects.json";
import { pcbTools } from "@/lib/pcb";

export const fabPlaneHardware: Record<string, { href: string; title: string; description: string }> = {
  "fabplane--vaio-p-boards": {
    href: "/platforms/raspberry-pi",
    title: "Raspberry Pi platform",
    description: "The carrier holds a Compute Module 5. Compare other Raspberry Pi and Pico boards.",
  },
  "fabplane--open-stream-pad": {
    href: "/products/seeed-studio-xiao-nrf52840-sense",
    title: "Seeed Studio XIAO nRF52840 Sense",
    description: "Same family. The pad uses the standard XIAO nRF52840, so check the differences first.",
  },
  "fabplane--ps1-memory-card-usb": {
    href: "/products/raspberry-pi-pico",
    title: "Raspberry Pi Pico",
    description: "Try the same RP2040 chip the memory card puts on its custom board.",
  },
  "fabplane--playbridge-ps1-wireless-adapter": {
    href: "/chips/esp32",
    title: "ESP32 projects",
    description: "More projects on the ESP32 family this adapter uses.",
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
          fabPlane (formerly Fabdesk) ships its own build of KiCad, the free
          circuit and board editor, and hooks it to a coding agent such as
          Claude Code or Codex. The agent edits the design through named tools
          and runs KiCad’s command-line checks.
        </p>
        <ol>
          <li>
            <strong>Describe the board.</strong> Give a sketch or brief with
            voltage, main chips, connectors and size, or open a copy of an
            existing .kicad_pro project.
          </li>
          <li>
            <strong>Review the proposed changes.</strong> Compare parts,
            nets and copper before and after. Supervised mode asks before
            writing; full mode doesn’t.
          </li>
          <li>
            <strong>Route and check.</strong> Route with Freerouting,
            fabPlane’s fab_router or another autorouter. Run ERC (electrical
            rules) for wiring and DRC (design rules) for spacing, unconnected
            copper and fab limits.
          </li>
          <li>
            <strong>Prepare the case and files.</strong> Fit a case in FreeCAD.
            Check the fab files and bill of materials yourself.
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
          fabPlane has two Model Context Protocol (MCP) servers, which let an
          AI assistant call tools. Each does a different job.
        </p>
        <Specs
          rows={[
            ["Delivery", tool.delivery.join(", ")],
            ["Platforms", "macOS on Apple Silicon, Windows x64 and Linux x64"],
            ["Latest release", tool.maintenance],
            ["Desktop design server", "fabplane-mcp ships with the desktop app. It inspects, creates, edits, routes and checks boards, window open or not."],
            ["Read-only inspection", "fabplane-mcp --mode review lets an assistant inspect a saved board without editing."],
            ["Parts and inventory CLI", "@fabplane/cli on npm manages parts lists, carts and inventory on fabplane.com (sign-in required)."],
            ["Browser catalog", <a key="catalog" href="https://fabplane.com/explore/">Explore public boards</a>],
          ]}
        />
        <p>
          With Node.js 20 or newer, install the CLI and check it:
        </p>
        <pre style={{ overflowX: "auto", whiteSpace: "pre-wrap", fontSize: 13, lineHeight: 1.55 }}>
          <code>{"npm i -g @fabplane/cli\nfabplane version"}</code>
        </pre>
        <p>
          Version 0.3.0 has 15 MCP tools for organizations, purchase
          destinations, carts and inventory. <code>--desktop</code> adds three
          for a running desktop app. See the{" "}
          <a href="https://fabplane.com/docs/cli/">CLI documentation</a>.
        </p>
      </Panel>

      <section id="fabplane-builds">
        <SectionHeading>Open hardware built with fabPlane</SectionHeading>
        <p>
          The shortcut pad is a full small device with case and firmware. The
          VAIO P boards split a laptop across several boards.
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
          Compute Module 5 sound module whose case was printed before the
          boards were made. Its GitHub repository was not public when we checked.
        </p>
      </section>

      <Panel id="fabplane-licenses" title="What is open source, and what to check">
        <p>
          The desktop app is free and its own source is Apache-2.0. The parts
          CLI is MIT. fab_router is GPL-3.0 or commercial. The fab_pcb and
          fab_cad bridges have no overall license, which fabPlane’s notices
          list as an open gap. The website and accounts have their own terms.
        </p>
        <ul>
          <li>
            The homepage says every change waits for approval, but the repo
            also has full threads, and supervised ones need Claude Code for
            now. Check the mode and keep the project in Git.
          </li>
          <li>
            Several published boards pass checks but were never built. A clean
            DRC does not prove a circuit works.
          </li>
          <li>
            The project is early and releases often. The mobile app is
            experimental.
          </li>
          <li>
            We checked the release files and docs and listed the CLI’s MCP
            tools. We have not tested the desktop design workflow by hand.
          </li>
        </ul>
        <Table
          stackOnMobile
          headers={["Alternative", "How it differs"]}
          rows={[
            ["Flux", "Hosted team circuit editor with AI."],
            ["Quilter", "Places and routes a board from an existing circuit."],
            ["KouRoute", "Free CLI autorouter for placed KiCad boards, optional placement."],
            ["atopile", "Reusable circuits as code, compiled toward KiCad."],
            ["JITX", "Commercial code-first tool for parametric and high-speed boards."],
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
        For a Raspberry Pi Compute Module 5 carrier, see the <a href="/projects/fabplane--vaio-p-boards">VAIO P replacement boards</a>.
        The <a href="/projects/fabplane--ps1-memory-card-usb">PS1 Memory Card USB</a>{" "}
        uses the same RP2040 chip as the Raspberry Pi Pico.
      </p>
    );
  return (
    <p>
      The <a href="/projects/fabplane--open-stream-pad">Open Stream Pad</a>{" "}
      puts a XIAO nRF52840 on a custom carrier with keys, a display and a
      rotary dial.
    </p>
  );
}
