import { Panel, CardGrid, Specs } from "@/components/LibraryKit";
import { Table } from "@/components/Table";

export function ScultaGuide() {
  return (
    <>
      <Panel id="first-part" title="Make a first part in one command">
        <p>
          Sculta turns a short script into a checked solid. You need Node.js 18
          or newer, and no Blender or GPU:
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
          Add <code>--out</code> and a GLB name to save it. On December 29,
          2026, sculta-3d 0.6.0 built this README example as a watertight 4 by 2 by 0.4 solid
          with five holes in about 64 ms, and exported STEP, 3MF and STL with{" "}
          <code>eval --out</code>.
        </p>
        <p>
          Keep <code>units("mm")</code>. Without it, numbers are meters and
          this plate is 4 meters wide.
        </p>
      </Panel>
      <Panel id="ideas" title="B-rep, mesh, STEP and STL in plain words">
        <Specs
          rows={[
            ["B-rep versus mesh", "A boundary representation (B-rep) stores exact faces and edges. A mesh stores only surface triangles."],
            ["How Sculta stores shapes", "Watertight flat-faced solids. STEP export turns tagged round features, like the holes, into true curves."],
            ["STEP versus STL", "STEP keeps exact faces and units for CAD and machine shops. STL is a triangle mesh for slicers."],
            ["3MF", "A newer print file with units, colors and several parts. Many slicers prefer it."],
          ]}
        />
      </Panel>
      <Panel id="agent" title="Connect Claude Code or Cursor">
        <p>
          Sculta's MCP server lets an AI assistant build, measure, undo and
          export models. In Claude Code, run this in your project folder:
        </p>
        <pre style={{ overflowX: "auto", whiteSpace: "pre-wrap", fontSize: 12, lineHeight: 1.55 }}>
          <code style={{ overflowWrap: "break-word", wordBreak: "normal" }}>{String.raw`claude mcp add sculta -- \
  npx -y -p sculta-3d \
  sculta-mcp --root .`}</code>
        </pre>
        <p>
          In Cursor Settings, search for MCP and add a server named{" "}
          <code>sculta</code> with command <code>npx</code> and arguments{" "}
          <code>-y -p sculta-3d sculta-mcp --root</code> plus your project
          folder, or paste the JSON from the{" "}
          <a href="https://github.com/wrong-nebula/sculta/blob/main/docs/how-to/connect-ai-agents.md">Sculta agent guide</a>{" "}
          into <code>.mcp.json</code> or <code>.cursor/mcp.json</code>.
        </p>
        <p>
          <code>--root</code> keeps the agent inside that folder. Tools:{" "}
          <code>eval</code>, <code>inspect</code>, <code>tx</code> and{" "}
          <code>export</code>. Ask for a preview with size and volume before
          export. There is also a skill,{" "}
          <code>npx skills add wrong-nebula/sculta</code>, and a
          zero-dependency JavaScript library.
        </p>
      </Panel>
      <Panel id="choose" title="Sculta or another CAD tool?">
        <Table
          stackOnMobile
          headers={["Tool", "Best for", "Watch out for"]}
          rows={[
            ["Sculta", "An agent drafting one part or small scene, no install.", "Reads STEP only with the separate sculta-cad tool. No assemblies or sketch constraints."],
            ["build123d", "Python CAD with exact solids, STEP in and out.", "Needs Python and OpenCascade installed."],
            ["CadQuery", "Python parametric CAD, many examples.", "Needs Python and OpenCascade installed."],
            ["OpenSCAD", "Simple scripted shapes to print.", "Mesh output, weak for STEP mechanical work."],
            ["SolidCraft", "Sketch by hand, then have an agent edit it.", "A full CAD app."],
          ]}
        />
        <p>
          Use Sculta for a quick bracket, flange, spacer or case. Use build123d,
          CadQuery or SolidCraft when the part must fit a STEP board.
        </p>
      </Panel>
      <Panel id="limits" title="Checks before you trust a result">
        <p>
          <strong>Download source.</strong> Use GitHub Releases, npm or the
          repository. The README says sites like sculta.cc are not theirs.
        </p>
        <p>
          <strong>Benchmark.</strong> In the maintainers' tests across 12 AI
          models, Sculta passed 95.5% of tasks within three tries versus 79.1%
          for Blender's Python API, using 3.5 times fewer tokens.
        </p>
        <p>
          The{" "}
          <a href="https://github.com/wrong-nebula/sculta/blob/main/docs/BENCHMARKS.md">benchmark notes</a>{" "}
          say it covers up to v0.5.0, wasn't rerun for v0.6.0 and used a
          language tuned after a first run. It is a vendor benchmark.
        </p>
        <p>
          <strong>Earlier versions.</strong>{" "}
          <a href="/projects/mfranzon--print3d">print3d</a> accepts only Sculta
          0.5.1 as an optional engine and notes it could silently return wrong sizes. Measure
          exports before printing.
        </p>
        <p>
          Sibling tools: Clipen (2D vector CAD), Hullyeah (mesh cleanup),
          BoneDry (rigging and animation), Jolteon (rendering) and Planner, which runs them
          together. Pull requests are off; report bugs in GitHub Issues.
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
