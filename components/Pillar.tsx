import { WearableMedia } from "./WearableMedia";
import { Scene } from "./Scene";
import { sceneFor } from "@/lib/sceneFor";
import { index } from "@/lib";
import { projects, projectCard } from "@/lib/catalog";
import { pillars, type Pillar } from "@/lib/pillars";
import { wearables, studyFiles } from "@/lib/wearables";
import { Cards } from "./Cards";
import { SectionHeading } from "./LibraryKit";
import { Table } from "./Table";
import styles from "./Pillar.module.css";

export function RelatedPillars({ current }: { current?: string }) {
  return (
    <section id={current ? "other-guides" : "paths"}>
      <SectionHeading>
        {current ? "Related build guides" : "Choose a build path"}
      </SectionHeading>
      <div className={styles.links}>
        {pillars
          .filter((p) => p.href !== current)
          .map((p) => (
            <a href={p.href} key={p.slug}>
              <span className={styles.art}>
                <Scene art={sceneFor(p.href)} />
              </span>
              {p.label}
            </a>
          ))}
      </div>
    </section>
  );
}
export function Workflow({ pillar: p }: { pillar: Pillar }) {
  return (
    <div className={styles.flow}>
      <svg viewBox="0 0 400 68" role="img" aria-label={p.flow.join(" then ")}>
        {p.flow.map((label, i) => (
          <g key={label} transform={`translate(${i * 105 + 1} 1)`}>
            {i > 0 && (
              <path
                d="M-22 33H-4l-5 -5m5 5-5 5"
                fill="none"
                stroke="currentColor"
              />
            )}
            <rect
              width="83"
              height="64"
              rx="12"
              fill={i === 3 ? "#ffdbbb" : "#c5eddb"}
            />
            <text
              x="41"
              y="23"
              fontSize="11"
              textAnchor="middle"
              fill="#385949"
            >
              0{i + 1}
            </text>
            <text
              x="41"
              y="47"
              fontSize="16"
              fontWeight="600"
              textAnchor="middle"
              fill="#13241f"
            >
              {label}
            </text>
          </g>
        ))}
      </svg>
      <p>{p.takeaway}</p>
    </div>
  );
}
function snapshot(slug: string) {
  const count = (fn: (p: (typeof projects)[number]) => unknown) =>
    projects.filter(fn).length;
  const boards = count((p) => p.has_pcb),
    cad = count((p) => p.has_cad),
    both = count((p) => p.has_pcb && p.has_cad);
  const chip = (name: string) =>
    count((p) => p.chips?.some((value) => value === name));
  switch (slug) {
    case "open-source-wearable-hardware":
      return `Of ${wearables.length} wearable entries, ${wearables.filter((w) => w.openness === "Fully open").length} list open hardware, firmware and enclosure files. Compare Taiting Lu’s ring projects below. Check permissions for each archive separately.`;
    case "esp32-and-embedded-hardware":
      return `Project tags include ${chip("ESP32-S3")} ESP32-S3 builds and ${chip("ESP32-C3")} ESP32-C3 builds. A project can support both. Check the board revision before copying a pin map.`;
    case "physical-ai-and-open-robotics":
      return `The catalog lists ${count((p) => p.slug.includes("microduck"))} Microduck repositories and ${count((p) => p.slug.includes("stack-chan"))} with Stack-chan in the repository ID. These include related builds, so check the actuator list before reusing firmware.`;
    case "prompt-to-pcb":
      return `Of ${boards} projects tagged with PCB files, ${count((p) => p.has_pcb && p.has_kicad)} also have a KiCad tag. Look for editable schematic and layout files before choosing a starting point.`;
    case "ai-cad-and-3d-printing":
      return `Of ${cad} projects tagged with CAD, ${both} also list PCB files. Start with a paired design so you can compare the board outline against the mounting holes.`;
    case "prototype-to-manufacturing":
      return `Of ${boards} projects with PCB files, ${boards - both} lack a CAD tag. Ask for a dimensioned drawing before quoting a fixture for those boards.`;
    default:
      return `Across ${projects.length} project records, ${boards} list PCB files and ${cad} list CAD. The ${both} with both tags are good places to trace a connector from schematic to case.`;
  }
}
export function PillarExamples({ pillar: p }: { pillar: Pillar }) {
  const examples = p.examples.map((slug) =>
    projects.find((item) => item.slug === slug)!,
  );
  const rings = wearables.filter((w) =>
    ["VisRing", "OmniRing", "FuSenseRing"].includes(w.name),
  );
  return (
    <>
      <section id="catalog">
        <SectionHeading>What the catalog shows</SectionHeading>
        <p>{snapshot(p.slug)}</p>
        {p.slug === "open-source-wearable-hardware" && (
          <>
            <div className={styles.rings}>
              {rings.map((w) => (
                <div key={w.repo}>
                  <h3>{w.name}</h3>
                  <WearableMedia repo={w.repo} />
                </div>
              ))}
            </div>
            <Table
              id="rings"
              stackOnMobile
              headers={["Ring", "Controller", "Study files"]}
              rows={rings.map((w) => [
                w.name,
                w.chip.join(", "),
                w.name + " files",
              ])}
              renderCell={(v) =>
                v.endsWith(" files") &&
                Object.hasOwn(studyFiles, v.split(" ")[0])
                  ? Object.entries(studyFiles[v.split(" ")[0]]).map(
                      ([k, h]) => (
                        <a href={h} key={k}>
                          {k}{" "}
                        </a>
                      ),
                    )
                  : v
              }
            />
          </>
        )}
        <div className={styles.examples}>
          <Cards items={examples.map(projectCard)} />
          <small>
            Project references ·{" "}
            {examples.map((item, i) => (
              <span key={item.slug}>
                {i > 0 ? " · " : ""}
                <a href={item.url}>{item.repo}</a>
              </span>
            ))}
          </small>
        </div>
      </section>
      <section id="workbench">
        <SectionHeading>Tools and further reading</SectionHeading>
        <div className={styles.links}>
          {p.paths.map((h) => (
            <a key={h} href={h}>
              {index.get(h)!.name}
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
