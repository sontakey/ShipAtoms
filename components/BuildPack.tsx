import { packData } from "@/lib/buildPacks";
import { Panel } from "./LibraryKit";
import { Copy } from "./Copy";
import { PackPreview } from "./PackPreview";
export function BuildPack({ slug }: { slug: string }) {
  const data = packData(slug);
  if (!data) return null;
  const { g, hardware, setup, sw, sources, links, devices } = data;
  const url = "/api/context/projects/" + slug;
  const items = [
    [
      data.targetLabel,
      g?.paths
        ? "Simulation, customer robot or Radxa Zero 3W prototype"
        : g?.board ||
          hardware[0] ||
          "Confirm the exact revision with the project author.",
    ],
    ...(data.electronics
      ? [
          [
            "Pinout",
            g?.pins ||
              "Project wiring unverified. Check the schematic before assigning pins.",
          ],
        ]
      : []),
    [
      "Setup",
      g?.paths
        ? "Start with scripts/duck-sim on a computer, or inspect an existing robot with duckctl. See the preview for all three paths."
        : g?.setup ||
          setup[0] ||
          sw?.usage ||
          "Check the upstream setup instructions for your revision.",
    ],
  ];
  return (
    <div className="hub project-pack">
      <Panel id="build-pack" title="Project build pack" art="featured-projects">
        <div className="pack-status">
          <strong>
            {g
              ? "Documentation checked · " + g.checked
              : "Partial · Catalog notes"}
          </strong>{" "}
          <span>{g ? "No hardware test" : "Requires verification"}</span>
        </div>
        <dl>
          {items.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="controls">
          <Copy url={url} label="Copy prompt for Cursor or Claude" />
          <a href={url} download={slug + "-build-pack.md"}>
            Download .md
          </a>
          {slug === "pollen-robotics--microduck" && (
            <a href="/software/pollen-robotics--microduck_rl#build-pack">
              Microduck RL pack
            </a>
          )}
          <a href="/build-packs">All build packs</a>
        </div>
        <PackPreview url={url} />
        <div className="pack-links">
          <span>Sources</span>
          {[...new Set([...sources, ...(g ? [] : links)])]
            .slice(0, 5)
            .map((href, i) => (
              <a key={href} href={href}>
                {i === 0
                  ? "Project README"
                  : href.includes("/blob/HEAD/")
                    ? href.split("/HEAD/")[1]
                    : new URL(href).hostname}
              </a>
            ))}
          {devices.slice(0, 2).map((d) => (
            <a key={d.url} href={d.url}>
              {d.label}
            </a>
          ))}
        </div>
      </Panel>
    </div>
  );
}
