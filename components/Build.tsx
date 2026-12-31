import { OpenEarable } from "./OpenEarable";
import { ProjectMotion } from "./ProjectMotion";
import { Observatory } from "./Observatory";
import { InlineNotes } from "@/components/Subscribe";
import { setupFor } from "@/lib/projectSetup";
import { ReadingLayout, ReadingLinks } from "./ReadingKit";
import { guidesFor } from "@/lib/reading";
import { SectionNav } from "@/components/PageKit";
import { logs } from "@/lib/build-logs";
import { BuildLogs } from "./BuildLogs";
import { DailyLinks } from "./DailyTeaser";
import { Connections, ProjectPaths } from "./Connections";
import { ShareKit } from "./ShareKit";
import { Avatar } from "./Avatar";
import {
  SectionHeading,
  Questions,
  type Destination,
} from "@/components/LibraryKit";
import { sdkByProject, software, products, productPath } from "@/lib/bench";
import { Icon } from "./Icon";
import { profiles } from "@/lib/profiles";
import { RichProfile } from "./RichProfile";
import { projects } from "@/lib/catalog";
import { sources, neighbors, owner, accountsBySlug } from "@/lib/source";
import { index } from "@/lib";
type Project = (typeof projects)[number];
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
export function Build({
  p,
  children,
  compatible,
  resources,
  introduction,
  references,
}: {
  p: Project;
  compatible: typeof products;
  children: React.ReactNode;
  resources: React.ReactNode;
  introduction: React.ReactNode;
  references: Destination[];
}) {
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
      : [p.url, kind, s.sha, ...path.split("/").map(encodeURIComponent)].join(
          "/",
        );
  const files = Object.entries(f).filter(([k]) => k !== "License");
  const refs = guides(p);
  const account = accountsBySlug.get(owner(p));
  const earable = p.slug === "openearable--open-earable-2";
  const observatory = p.slug === "keven-crick--esp32-space-observatory";
  const overview = n?.[0] || firstCheck(p);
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
        ["animation", "Animation"],
        ...(earable ? [["bench", "Inside the earphone"], ["requirements", "Licenses"], ["setup", "Study the boards"], ["build-pack", "Build and use"]] : observatory ? [["bench", "Try the demo"], ["hardware", "What you need"], ["getting-started", "First reception"], ["build-pack", "Field notes"]] : [
        ["bench", "Overview"],
        [profile ? "requirements" : "hardware", "What you need"],
        [profile ? "setup" : "getting-started", "How to build"],
        profile && setupFor(p.slug)
          ? ["troubleshooting", "Troubleshooting"]
          : ["build-pack", "Build pack"]]),
        ...(logs.some((log) => log.project === p.slug)
          ? [["build-logs", "Build logs"]]
          : []),
        ["files", "Resources"],
        ["similar", "Related"],
        ["record", "Credits & license"],
      ]}
    >
      <ProjectMotion project={p} />
      {earable ? <OpenEarable /> : observatory ? <Observatory repo={p.url} /> : profile ? (
        <RichProfile profile={profile} slug={p.slug} />
      ) : (
        <section id="bench">
          <SectionHeading>Overview</SectionHeading>
          {overview && <p>{overview}</p>}
          {Object.keys(s.features).length > 0 && (
            <div className="topicList">
              <h3>Features discussed in the README</h3>
              <dl>
                {Object.entries(s.features).map(([label, values]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{values.join(" · ")}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          <div className="bench">
            <div id="hardware">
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
            <div id="getting-started">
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
      {introduction}
      {!observatory && !earable && children}
      <BuildLogs project={p.slug} />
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
        <SectionHeading>Resources</SectionHeading>
        {resources}
        <details className="supplement">
          <summary>Design &amp; source files</summary>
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
                    : /board|Gerber|Placement|KiCad|Schematic|EasyEDA/.test(
                          type,
                        )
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
        </details>
      </section>
      {faq.length > 0 && (
        <section id="faq">
          <SectionHeading>Frequently asked questions</SectionHeading>
          <Questions items={faq.map(({ q, a }) => [q, a])} />
        </section>
      )}
      <ReadingLinks
        compact="summary"
        id="workshop"
        title="Workshop references"
        items={refs.map((h) => ({
          href: h,
          title: index.get(h)!.name,
          description: index.get(h)!.summary,
          meta: h.split("/")[1],
        }))}
      />
      <Connections
        embedded
        href={"/projects/" + p.slug}
        references={references}
        builds={neighbors(p).map(({ q, why }) => ({
          href: "/projects/" + q.slug,
          title: q.repo,
          description: q.summary,
          meta: why,
        }))}
        hardware={compatible.map((b) => ({
          href: productPath(b),
          title: b.brand + " " + b.name,
          meta: "Compatible hardware",
        }))}
      >
        <DailyLinks path={"/projects/" + p.slug} />
      </Connections>
      <section>
        <SectionHeading id="record" tabIndex={-1}>Credits &amp; license</SectionHeading>
        <div className="project-credit">
          {account && (
            <div className="credit-owner">
              <Avatar name={account.name} url={account.avatar_url} lazy />
              <div>
                <a href={account.href}>
                  {account.name} · @{account.login}
                </a>
                <small>
                  {p.groups.includes("Additive") ? p.category : account.field}
                </small>
              </div>
            </div>
          )}
          {account?.bio && <p>{account.bio}</p>}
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
            {account && (
              <>
                <a href={account.href}>
                  <Icon kind="author" /> Author profile
                </a>
                <a href={account.html_url}>
                  <Icon kind="github" /> GitHub
                </a>
              </>
            )}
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
            <a href="/authors">
              <Icon kind="map" />
              Author Map
            </a>
          </div>
          <ShareKit slug={p.slug} />
        </div>
      </section>
      <ProjectPaths href={"/projects/" + p.slug} />
      <InlineNotes />
    </ReadingLayout>
  );
}
