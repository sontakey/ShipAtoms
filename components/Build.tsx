import { setupFor } from "@/lib/projectSetup";
import { ReadingLayout, ReadingLinks } from "./ReadingKit";
import { guidesFor } from "@/lib/reading";
import { SectionNav } from "@/components/PageKit";
import { BuildLogs } from "./BuildLogs";
import { logs } from "@/lib/build-logs";
import { SectionHeading, CardGrid, Questions } from "@/components/LibraryKit";
import { sdkByProject, software, products, productPath } from "@/lib/bench";
import { Icon } from "./Icon";
import { profiles } from "@/lib/profiles";
import { RichProfile } from "./RichProfile";
import { projects } from "@/lib/catalog";
import { sources, neighbors, owner } from "@/lib/source";
import { index } from "@/lib";
type Project = (typeof projects)[number];
export function Connections({
  p,
  other = false,
}: {
  p: Project;
  other?: boolean;
}) {
  const links = neighbors(p, other);
  return (
    <section id="similar">
      <SectionHeading>
        {other ? "Connected through " + p.name : "Related builds"}
      </SectionHeading>
      <CardGrid compact="summary"
        items={links.map(({ q, why }) => ({
          href: "/projects/" + q.slug,
          title: q.repo,
          description: q.summary,
          meta: why,
        }))}
      />
    </section>
  );
}
const field: Record<string, string> = {
  "ai-agents-voice":
    "integrating an assistant or local processing into a device",
  "eink-displays-smarthome": "building a connected display or home control",
  "wearables-health": "prototyping a wearable or sensor interface",
  "wireless-mesh-rf-security": "testing radio links on equipment you control",
  "retro-gaming-keyboards": "building game systems or custom input devices",
  "robotics-cameras-audio":
    "connecting embedded controls to motion, cameras or sound",
  "energy-automotive-industrial":
    "working with embedded instrumentation and control",
  "creative-viral": "adapting a single-purpose electronics build",
  "PCB design": "designing or reviewing printed circuit boards",
  "Mechanical CAD": "modeling parts and checking how they fit",
  "Parts & fabrication":
    "matching components or design files to a fabrication process",
  "Firmware & robotics": "connecting software to physical hardware",
  "Printers & firmware": "configuring printer hardware and motion control",
  "Parametric CAD": "adapting a model to a new set of dimensions",
  "Slicers & toolpaths": "turning a model into printer moves",
  "Hybrid hardware": "fitting printed parts around hardware",
};
function firstCheck(p: Project) {
  const s = sources[p.slug],
    f = s.files,
    topics = Object.values(s.features).flat();
  if (s.boards.length)
    return (
      "Check the pin map for " +
      s.boards[0] +
      " in " +
      f.PlatformIO +
      " before connecting peripherals."
    );
  if (f["KiCad board"] && f.Schematic)
    return "Compare the schematic and board revision before transferring footprints or routing changes.";
  if (f.STEP && f.STL)
    return "Check dimensions in the STEP model before slicing a mesh. The two files may cover different parts.";
  if (topics.includes("MQTT"))
    return "For an MQTT setup, confirm the broker address and topic names before connecting automations.";
  if (topics.includes("MCP server"))
    return "Check which operations can modify files before connecting your MCP client.";
  if (topics.includes("G-code"))
    return "Preview the toolpath and check the machine profile before running G-code.";
  if (topics.includes("deep sleep"))
    return "Check which pins can wake your board before assigning the sleep controls.";
  if (topics.includes("I2C"))
    return "Compare device addresses and pull-up voltages before sharing an I2C bus.";
  if (topics.includes("SPI"))
    return "Check chip-select assignments before putting multiple devices on the SPI bus.";
  if (topics.includes("touchscreen"))
    return "Confirm the touch controller and display driver separately before mapping screen coordinates.";
  if (topics.includes("Bluetooth"))
    return "Check the expected Bluetooth profile against the host device before pairing.";
  if (f.STL)
    return "Check the mesh scale and part orientation in your slicer before printing.";
  if (f.Gerber)
    return "Inspect the copper and drill layers together before submitting a fabrication order.";
  if (s.folders.length)
    return "Look in " + s.folders[0] + " for revision-specific material.";
  return "";
}
const notes: Record<string, [string, string, string, string]> = {
  "peng-zhihui--holocubic": [
    "A beam splitter reflects a 240 × 240 ST7789 display into the cube. The firmware uses the MPU6050 motion sensor as an encoder input for the LVGL interface.",
    "Choose the case before ordering the board. The Ironman layout changes the outline and drops the ambient light sensor. Open the matching board design and check its mounting points against the enclosure.",
    "Which board has the light sensor?",
    "The Naive board includes it. The metal enclosure can block incoming light, so the Ironman revision omits it.",
  ],
  "dustinwatts--freetouchdeck": [
    "A touchscreen sends shortcuts over Bluetooth LE to a Windows, macOS or Linux computer.",
    "For the first flash, follow the ESP Web Tools installer in the README using Chrome, Edge or Opera. For a local build, check the ESP32 Arduino core version before compiling.",
    "Do I need the Arduino IDE?",
    "The web installer works without it. The older manual procedure uses a data upload tool that requires Arduino IDE 1.x.",
  ],
  "mixelpixx--kicad-mcp-server": [
    "This server connects an MCP client to KiCad through Python and TypeScript.",
    "Check your KiCad version against the compatibility table. Review both package manifests and the platform guide before pointing the client at a copy of your design.",
    "Is this the native Konnect-EDA plugin?",
    "No. This repository contains the MIT-licensed MCP server for KiCad 9 and 10. The README compares it with the separate native plugin.",
  ],
};
export function faqFor(p: Project) {
  const profile = profiles[p.slug];
  if (profile) return profile.faqs;
  const pair = sourceQuestion(p);
  return pair ? [{ q: pair[0], a: pair[1] }] : [];
}
function sourceQuestion(p: Project) {
  const n = notes[p.slug],
    s = sources[p.slug];
  if (n) return [n[2], n[3]];
  if (s.boards.length)
    return [
      "Which board IDs appear in the PlatformIO configuration?",
      s.boards.join(", ") +
        ". Check the environment and pin definitions against your board revision.",
    ];
}
function guides(p: Project) {
  const s = sources[p.slug],
    routes = guidesFor(p.slug);
  if (p.chips.some((c) => c.includes("ESP32")))
    routes.push(
      "/tools/esp32-pinout",
      s.mentions.includes("Home Assistant")
        ? "/blog/esp32-home-assistant-projects"
        : "/blog/esp32-projects-for-beginners",
    );
  if (
    s.files["KiCad board"] ||
    s.files.Gerber ||
    p.category === "PCB design" ||
    s.files["Altium board"]
  )
    routes.push(
      "/glossary/gerbers",
      "/tools/fab-estimator",
      s.mentions.includes("KiCad") && s.mentions.includes("MCP")
        ? "/blog/kicad-mcp"
        : "/blog/how-to-order-pcb-from-jlcpcb",
    );
  if (
    s.files.STL ||
    s.files.STEP ||
    p.groups.includes("Additive") ||
    p.category.includes("CAD")
  )
    routes.push(
      "/blog/3d-printed-enclosure",
      "/tools/heat-set-insert-calculator",
      "/charts/3d-print-tolerance-chart",
    );
  if (p.groups.includes("MCP")) routes.push("/guides/fab-mcps-and-apis");
  if (p.category === "Parts & fabrication")
    routes.push("/glossary/dfm-dfa", "/blog/how-to-order-pcb-from-jlcpcb");
  return [...new Set(routes)].filter((h) => index.has(h));
}
export function Build({ p, children, compatible }: { p: Project; children: React.ReactNode; compatible: typeof products }) {
  const repo = software.find((item) => item.projectSlug === p.slug);
  const boards = products.filter((board) =>
    repo?.compatibleHardware.includes(board.slug),
  );
  const s = sources[p.slug],
    n = notes[p.slug],
    profile = profiles[p.slug],
    faq = faqFor(p),
    f = s.files;
  const url = (path: string, kind = "blob") =>
    /^https?:\/\//i.test(path)
      ? path
      : [p.url, kind, s.sha, ...path.split("/").map(encodeURIComponent)].join("/");
  const files = Object.entries(f).filter(([k]) => k !== "License");
  const refs = guides(p);
  const workflow = field[p.category_slug] || field[p.category];
  const entry = [
    f["Setup guide"],
    f.PlatformIO,
    f["ESP-IDF config"],
    f["Arduino sketch"],
    f["Python package"],
    f["Node package"],
    f["Rust package"],
    f["Build rules"],
    f["KiCad board"],
    f.OpenSCAD,
    f.STEP,
    f.STL,
  ].find(
    (x) =>
      x &&
      !/(^|\/)(examples?|demo|tests?|fixtures|libraries|templates)(\/|$)/i.test(
        x,
      ),
  );
  return (
    <ReadingLayout
        items={[
          ["build-pack","Build pack"],
          ...(logs.some(l=>l.project===p.slug) ? [["build-logs","Build logs"]] : []),
          ["bench", profile ? "Overview" : "Build notes"],
          ...(profile
            ? [
                ["features", "Features"],
                ["architecture", "Architecture"],
                ["requirements", "Requirements"],
                ["setup", "Setup"],
                ...(setupFor(p.slug) ? [["troubleshooting", "Troubleshooting"]] : []),
                ["uses", "Use cases"],
                ["alternatives", "Alternatives"],
                ["limitations", "Limitations"],
              ]
            : []),
          ...(repo ? [["software-setup","Software setup"]] : []),
          ["files", "Source files"],
          ["record", "License & record"],
          ...(faq.length ? [["faq", "FAQ"]] : []),
          ["similar", "Related builds"],
          ...(refs.length ? [["workshop","Workshop references"]] : []),
          ...(compatible.length ? [["devices","Compatible hardware"]] : []),
        ]}
      >
      {children}
      <BuildLogs project={p.slug} />
      {profile ? (
        <RichProfile profile={profile} slug={p.slug} />
      ) : (
        <section id="bench">
          <small>01 / On the bench</small>
          <SectionHeading>Working with {p.name}</SectionHeading>
          <p>
            {workflow
              ? "For builders " + workflow + ". "
              : "For builders exploring " + p.category.toLowerCase() + ". "}
            {n?.[0] || firstCheck(p)}
          </p>
          {Object.keys(s.features).length > 0 && (
            <div className="topicList">
              <h3>Features discussed in the README</h3>
              {Object.entries(s.features).map(([label, values]) => (
                <div key={label}>
                  <b>{label}</b>
                  <span>{values.join(" · ")}</span>
                </div>
              ))}
            </div>
          )}
          <div className="bench">
            <div>
              <h3>
                <Icon kind="chip" />
                Hardware & software
              </h3>
              {p.chips.length > 0 && (
                <p>Catalog targets · {p.chips.join(", ")}</p>
              )}
              {!s.language && !p.chips.length && !s.mentions.length && (
                <p>
                  No software stack identified. Check the upstream files for
                  version and part requirements.
                </p>
              )}
              {s.language && <p>Primary language · {s.language}</p>}
              {s.boards.length > 0 && (
                <p>PlatformIO boards · {s.boards.join(", ")}</p>
              )}
              {s.mentions.length > 0 && (
                <>
                  <small>
                    README mentions · check version and optional dependencies
                  </small>
                  <div className="tags">
                    {s.mentions.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div>
              <h3>
                <Icon kind="docs" />
                Getting started
              </h3>
              <p className="entry">
                {n?.[1] ||
                  (entry
                    ? "Start with "
                    : "Open the pinned revision and check the upstream instructions before choosing parts or installing dependencies.")}
                {!n && entry && (
                  <>
                    <a href={url(entry)}>{entry}</a>.{" "}
                    {entry === f.PlatformIO
                      ? "Match the build environment to your board and check the upload port before flashing."
                      : entry === f["Arduino sketch"]
                        ? "Check the sketch includes and pin assignments against your wiring before compiling."
                        : entry === f["Setup guide"]
                          ? "Follow the setup sequence for this revision."
                          : entry === f["KiCad board"]
                            ? "Open the layout in KiCad and check the board outline and design rules."
                            : entry === f.STEP || entry === f.STL
                              ? "Measure the mating surfaces in your CAD viewer before making a part."
                              : "Check the version constraints and dependencies for this revision."}
                  </>
                )}
              </p>
              <div className="actions">
                {s.readme && (
                  <a href={url(s.readme)}>
                    <Icon kind="docs" />
                    README
                  </a>
                )}
                <a href={p.url + "/tree/" + s.sha}>
                  <Icon kind="github" />
                  {s.sha.slice(0, 7)}
                </a>
              </div>
            </div>
          </div>
        </section>
      )}
      {repo && (
        <section id="software-setup">
          <SectionHeading>Software setup</SectionHeading>
          <p>{repo.usage}</p>
          {repo.compatibilityNote && <p>{repo.compatibilityNote}</p>}
          <SectionNav label="Related resources">
            <a href={repo.url + "#readme"}>Upstream README</a>
            {sdkByProject[p.slug] && (
              <a href={"/software/" + sdkByProject[p.slug]}>
                <Icon kind="docs" />{" "}
                {software.find((s) => s.slug === sdkByProject[p.slug])?.repo}
              </a>
            )}
            {boards.map((board) => (
              <a key={board.slug} href={productPath(board)}>
                {board.name}
              </a>
            ))}
          </SectionNav>
        </section>
      )}
      <section id="files">
        <SectionHeading>Design & source files</SectionHeading>
        <p>
          {files.length
            ? "One path per file type from this revision. Check that the board and enclosure variants match before ordering."
            : profile
              ? "Start with the README and source revision below. This review does not inventory fabrication files."
              : "No matching design or build files were identified by the file scan."}
        </p>
        <div className="actions">
          {profile && s.readme && (
            <a href={url(s.readme)}>
              <Icon kind="docs" />
              README
            </a>
          )}
          {profile && (
            <a href={p.url + "/tree/" + s.sha}>
              <Icon kind="github" />
              {s.sha.slice(0, 7)}
            </a>
          )}
          {s.folders.map((d) => (
            <a key={d} href={url(d, "tree")}>
              <Icon kind="external" />
              {d}
            </a>
          ))}
        </div>
        {files.map(([type, file]) => (
          <a className="fileline" href={url(file)} key={type}>
            <Icon
              kind={
                /STL|STEP|3MF|CAD|Fusion/.test(type)
                  ? "model"
                  : /board|Gerber|Placement|KiCad|Schematic|EasyEDA/.test(type)
                    ? "pcb"
                    : "docs"
              }
            />
            <b>{type}</b>
            <span>{file}</span>
          </a>
        ))}
        <div className="actions">
          <a href={p.url + "/archive/" + s.sha + ".zip"}>
            <Icon kind="download" />
            Source ZIP
          </a>
        </div>
      </section>
      <section id="record">
        <SectionHeading>License & record</SectionHeading>
        <p>
          {s.archived ? "GitHub marks this repository as archived. " : ""}
          {s.limited && s.limited + ". Setup details may be incomplete. "}
          {s.licenseReview
            ? s.licenseReview.note
            : s.license && s.license !== "NOASSERTION"
              ? "The repository lists " +
                s.license +
                ". Check the terms for hardware and software separately."
              : "No standard license identified by GitHub. Confirm permission before redistributing files."}
        </p>
        <div className="actions">
          {Object.entries(s.licenseReview?.references || {}).map(
            ([name, path]) => (
              <a href={url(path)} key={path}>
                <Icon kind="license" />
                {name}
              </a>
            ),
          )}
          {f.License && (
            <a href={url(f.License)}>
              <Icon kind="license" />
              Read license
            </a>
          )}
          <a href={"/authors/" + owner(p)}>{s.owner}</a>
          <a href="/authors">
            <Icon kind="map" />
            Author Map
          </a>
        </div>
        <small>
          {p.stars.toLocaleString("en-US")} stars · Catalog push date {p.pushed}{" "}
          · {p.groups.join(" / ")}
        </small>
      </section>
      {faq.length > 0 && (
        <section id="faq">
          <SectionHeading>Frequently asked questions</SectionHeading>
          <Questions expanded items={faq.map(({ q, a }) => [q, a])} />
        </section>
      )}
      <Connections p={p} />
      <ReadingLinks compact="summary" id="workshop" title="Workshop references" items={refs.map(h=>({
        href:h,title:index.get(h)!.name,description:index.get(h)!.summary,meta:h.split("/")[1]
      }))}/>
      {compatible.length > 0 && <>
        <ReadingLinks id="devices" title="Hardware for this repository" compact items={compatible.map(b=>({
          href:productPath(b),title:b.brand+" "+b.name,meta:"Compatible hardware"
        }))}/>
        <a href="/software">Browse software and firmware</a>
      </>}
    </ReadingLayout>
  );
}
