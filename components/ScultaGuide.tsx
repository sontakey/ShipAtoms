import { Panel, CardGrid, Specs } from "@/components/LibraryKit";
import { Table } from "@/components/Table";

export function ScultaGuide() {
  return (
    <>
      <figure className="my-5">
        <img
          src="/card-media/wrong-nebula--sculta.webp"
          alt="Sculta four-view studio showing a flange with five holes from the front, right, top and an angle, beside its semantic edge selectors and check report"
          width={2400}
          height={1260}
          className="w-full rounded-xl"
        />
        <figcaption>
          Image from the Sculta README: the flange example rendered from four directions, with the named edges an agent can select and the watertight check report.
        </figcaption>
      </figure>
      <Panel id="first-part" title="Make a first part in one command">
        <p>
          Sculta turns a short text script into a checked solid. You do not need
          Blender, a GPU or a desktop app. With Node.js 18 or newer, save this
          as a script or paste it after the command:
        </p>
        <pre style={{ overflowX: "auto", whiteSpace: "pre-wrap", fontSize: 12, lineHeight: 1.55 }}>
          <code style={{ overflowWrap: "break-word", wordBreak: "normal" }}>{String.raw`npx -y sculta-3d eval --render flange.png <<'EOF'
units("mm")
flange = box(4, 2, 0.4)
  | mat("steel",
      color=(0.55, 0.68, 0.85),
      metallic=0.9)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[
      (-1.4, -0.5, 0),
      (-1.4, 0.5, 0),
      (1.4, -0.5, 0),
      (1.4, 0.5, 0)
    ])
EOF`}</code>
        </pre>
        <p>
          Add <code>--out</code> with a GLB filename to save the model. We ran the README version of this example with sculta-3d 0.6.0 on
          December 29, 2026. It reported a watertight solid with no broken
          edges, five holes, and a size of 4 by 2 by 0.4, in about 64 ms. The
          same script also exported STEP, 3MF and STL with{" "}
          <code>eval --out</code>.
        </p>
        <p>
          Add <code>units("mm")</code> before printing. Sculta treats plain
          numbers as meters by default, so a 4-unit plate would otherwise
          become 4 meters wide in a slicer.
        </p>
      </Panel>
      <Panel id="ideas" title="B-rep, mesh, STEP and STL in plain words">
        <Specs
          rows={[
            ["B-rep versus mesh", "A boundary representation (B-rep) describes a solid by its faces, edges and surfaces, while a mesh describes only the triangles on its skin."],
            ["How Sculta stores shapes", "Sculta works on precise flat-faced solids that it keeps watertight, and its STEP export turns tagged round features, such as the holes in the flange, back into true curved surfaces."],
            ["STEP versus STL", "STEP is the CAD exchange file that keeps exact faces and units for other CAD tools and machine shops, while STL is a triangle mesh that slicers use for 3D printing."],
            ["3MF", "A newer print file that can also store units, colors and several parts, and that many slicers now prefer over STL."],
          ]}
        />
      </Panel>
      <Panel id="agent" title="Connect Claude Code or Cursor">
        <p>
          Sculta includes an MCP server, a small local service that lets an AI
          assistant build, measure, undo and export models. In Claude Code, run
          this from your project folder:
        </p>
        <pre style={{ overflowX: "auto", whiteSpace: "pre-wrap", fontSize: 12, lineHeight: 1.55 }}>
          <code style={{ overflowWrap: "break-word", wordBreak: "normal" }}>{String.raw`claude mcp add sculta -- \
  npx -y -p sculta-3d \
  sculta-mcp --root .`}</code>
        </pre>
        <p>
          In Cursor, open Cursor Settings, search for MCP, and add a new
          server with the name <code>sculta</code>, the command <code>npx</code>
          and the arguments <code>-y -p sculta-3d sculta-mcp --root</code>
          followed by your project folder. You can also paste the JSON block
          from the{" "}
          <a href="https://github.com/wrong-nebula/sculta/blob/main/docs/how-to/connect-ai-agents.md">Sculta agent guide</a>{" "}
          into <code>.mcp.json</code> or <code>.cursor/mcp.json</code>.
        </p>
        <p>
          <code>--root</code> keeps the agent's file reads and writes inside
          that folder. The server offers four tools: <code>eval</code>,{" "}
          <code>inspect</code>, <code>tx</code> and <code>export</code>. Ask the
          agent to render a preview and report the size and volume before it
          exports a print file. There is also an agent skill,{" "}
          <code>npx skills add wrong-nebula/sculta</code>, and a JavaScript
          library with no dependencies.
        </p>
      </Panel>
      <Panel id="choose" title="Sculta or another CAD tool?">
        <Table
          stackOnMobile
          headers={["Tool", "Best for", "Watch out for"]}
          rows={[
            ["Sculta", "An agent quickly drafting and checking a single part or small scene, with no install.", "STEP files can be written but not read without the separate sculta-cad tool. Not built around assemblies or sketch constraints."],
            ["build123d", "Python mechanical CAD with exact solids, STEP import and export.", "Needs Python and OpenCascade installed."],
            ["CadQuery", "Python parametric CAD with a large set of examples.", "Needs Python and OpenCascade installed."],
            ["OpenSCAD", "Simple scripted shapes for printing.", "Mesh output, weaker for STEP-based mechanical work."],
            ["SolidCraft", "Sketching by hand, then letting an agent edit the same parametric design.", "A full CAD app rather than a tiny engine."],
          ]}
        />
        <p>
          Start with Sculta when an agent should make a bracket, flange, spacer
          or simple case and show you a preview. Move to build123d, CadQuery or
          SolidCraft when the part must fit a board imported from a STEP file.
        </p>
      </Panel>
      <Panel id="limits" title="Checks before you trust a result">
        <p>
          <strong>Download source.</strong> Only download Sculta from GitHub
          Releases, npm or the repository. The README warns that other sites,
          such as sculta.cc, are not theirs.
        </p>
        <p>
          <strong>Benchmark.</strong> The README reports that in the
          maintainers' own tests of an earlier version, across 12 AI models,
          Sculta scripts passed 95.5% of tasks within three tries, against 79.1%
          for Blender's Python API, with 3.5 times fewer tokens. The{" "}
          <a href="https://github.com/wrong-nebula/sculta/blob/main/docs/BENCHMARKS.md">benchmark notes</a>{" "}
          say these results cover versions up to v0.5.0, were not rerun for
          v0.6.0, and used a script language tuned after a first run. Treat them
          as a vendor benchmark.
        </p>
        <p>
          <strong>Earlier versions.</strong>{" "}
          <a href="/projects/mfranzon--print3d">print3d</a> accepts only Sculta
          0.5.1 as an optional engine and notes that version could return a
          wrong size without an error on some shapes. Measure exported parts
          before printing.
        </p>
        <p>
          Related tools from the same organization: Clipen (2D vector CAD),
          Hullyeah (mesh cleanup), BoneDry (rigging and animation), Jolteon
          (rendering) and Planner, which runs them together. Pull requests are
          turned off; bugs go to GitHub Issues.
        </p>
        <CardGrid
          compact
          items={[
            { href: "/directory/body", title: "CAD and enclosures" },
            { href: "/blog/text-to-cad", title: "Text to CAD" },
            { href: "/compare/zoo-kittycad-vs-build123d", title: "Zoo vs build123d" },
            { href: "/software/solidcraft", title: "SolidCraft" },
          ]}
        />
      </Panel>
    </>
  );
}
