import { citation, citeMarkdown } from "./citation";
import { setupFor } from "./projectSetup";
import catalog from "@/data/catalog.json";
import projects from "@/data/projects.json";

import software from "@/data/software.json";
import products from "@/data/products.json";
import { boards } from "./wiring";
import { profiles } from "./profiles";
import { additionalGuides, type Guide } from "./packGuides";

const rl = software.find((s) => s.repo === "pollen-robotics/microduck_rl")!;
export const packProjects = [
  ...projects,
  {
    slug: rl.slug,
    name: "Microduck RL",
    repo: rl.repo,
    url: rl.url,
    license: rl.license,
    summary: rl.description,
  },
];
const bySlug = new Map(packProjects.map((p) => [p.slug, p]));
const repos = new Map(software.map((s) => [s.projectSlug || s.slug, s]));
const guides = new Map<string, Guide>([
  ...additionalGuides,
  [
    "pollen-robotics--microduck",
    {
      checked: "2026-12-27",
      board:
        "Choose simulation, an existing customer robot, or a blank Radxa Zero 3W prototype with HAT. Never provision customer robots or replicas.",
      paths: [
        "## Simulation on a computer",
        "Install Rust and Cargo. Prepare a microduck_rl checkout with its uv virtual environment beside microduck, or set DUCK_SIM_RL to that checkout. It supplies duck-body, scenes and ONNX Runtime. Start in the microduck repository. The script builds the host tools automatically.",
        "```sh",
        "scripts/duck-sim",
        "scripts/duck-sim status",
        "scripts/duck-sim ctl health",
        "scripts/duck-sim down",
        "```",
        "Check standing and health before shutdown. This single-duck path needs no container or camera.",
        "",
        "## Existing customer robot",
        "On a Bluetooth LE laptop with uv, replace NAME with your robot name. Inspect identity first. No SSH or Wi-Fi is required for this step.",
        "```sh",
        "uvx duckctl --name NAME info",
        "```",
        "If duckctl is installed on the laptop (uv tool install duckctl), check the release and control loop without moving the robot.",
        "```sh",
        "duckctl --name NAME version",
        "duckctl --name NAME health",
        "duckctl --name NAME status",
        "```",
        "Only in an existing authorized shell on the robot, run `robotctl version` first and check health with `robotctl health`. Keep the robot on signed customer releases. Never install a development key.",
        "",
        "## Blank prototype only",
      ],
      pins: "Prototype only: Dynamixel motor bus on UART2_M0 (/dev/ttyS2). Radxa physical header 8 = TX, 10 = RX. The boot console shares this UART. HAT routing and power connections are unverified here. Do not connect servos directly.",
      setup:
        "For a blank prototype development board only, review the Radxa Zero 3 Armbian 26.2.1 Minimal image and configure Wi-Fi and a login in the imager. Confirm the IP. From the repository root on the host, replace USER, IP and NAME before use. Keep any required release token local.",
      commands: [
        "ssh-copy-id USER@IP",
        "./scripts/provision-board.sh --pause-btd-on-pair --name NAME USER@IP",
      ],
      firmware:
        "Provisioning installs development trust and robot software, reboots and reconnects over SSH. Inspect the final robotctl health report before any motion. Keep customer robots on signed customer updates.",
      sources: [
        "docs/robot/simulation.md",
        "docs/robot/cheatsheet.md",
        "docs/robot/duckctl.md",
        "https://github.com/pollen-robotics/microduck_rl#readme",
        "docs/robot/install-dev.md",
        "robotd-params/src/board.rs",
        "scripts/setup-board.sh",
        "https://docs.radxa.com/en/zero/zero3/hardware-design/hardware-interface",
      ],
    },
  ],
  [
    "m5stack--stackchan",
    {
      checked: "2026-12-27",
      board:
        "M5Stack StackChan with CoreS3 (ESP32-S3). The robot firmware has an MIT license. Check bundled drivers separately.",
      pins: "Internal GPIO assignments: servo UART1 TX 6, RX 7 at 1,000,000 baud. Infrared send 5, receive 10. I2C SCL 11, SDA 12. Keep these lines reserved. Never force powered joints.",
      setup:
        "Open an ESP-IDF v6.1 shell at the repository root. Review the dependency script before running it.",
      commands: ["cd firmware", "python3 ./fetch_repos.py", "idf.py build"],
      firmware:
        "Check the build log and target before considering installation. The public build can differ from factory services. Stop after the build. Confirm the CoreS3, serial port, power and recovery plan. Only after explicit user approval, run `idf.py flash` from firmware/ in the same ESP-IDF shell.",
      sources: [
        "firmware/README.md",
        "firmware/main/hal/hal_servo.cpp",
        "firmware/LICENSE",
        "https://docs.m5stack.com/en/StackChan",
      ],
    },
  ],
  [
    "78--xiaozhi-esp32",
    {
      checked: "2026-12-27",
      board: "XiaoZhi on M5Stack CoreS3 (ESP32-S3), m5stack-core-s3 target.",
      pins: "Internal audio GPIOs from the CoreS3 project config: I2S MCLK 0, WS 33, BCLK 34, DIN 14, DOUT 13. Codec I2C SDA 12, SCL 11. GPIO 0 is also listed for boot.",
      setup:
        "Use the recommended ESP-IDF release/v6.1 environment from the repository root. Confirm the board directory and target in config.json.",
      commands: ["python scripts/build.py m5stack/core-s3"],
      firmware:
        "Check the build report for m5stack-core-s3. Stop before upload. Other display or audio variants need their own configuration.",
      sources: [
        "docs/custom-board.md",
        "scripts/build.py",
        "main/boards/m5stack/core-s3/config.h",
        "main/boards/m5stack/core-s3/config.json",
        "https://docs.m5stack.com/en/core/CoreS3",
      ],
    },
  ],
  [
    "scottbez1--smartknob",
    {
      checked: "2026-12-27",
      board:
        "SmartKnob View custom PCB. esp32doit-devkit-v1 is the PlatformIO build profile only.",
      pins: "View firmware GPIO flags for the MT6701 encoder: data 37, clock 13, chip select 14. Check the PCB revision against the release schematic before powering the motor.",
      setup:
        "Start in an isolated Python environment at the repository root. Use the View environment for this build.",
      commands: ["pip install --upgrade platformio", "pio run -e view"],
      firmware:
        "Inspect the View build result. Motor calibration and upload are outside this pack. Confirm the motor and encoder revision first.",
      sources: ["platformio.ini", ".github/workflows/pio.yml"],
    },
  ],
  [
    "esphome--esphome",
    {
      checked: "2026-12-27",
      board:
        "ESPHome CLI workflow for ESP32. Exact board and variant unknown until you identify the device.",
      pins: "No peripheral wiring selected. Confirm the device schematic and YAML before assigning GPIOs.",
      setup:
        "With the ESPHome CLI installed, start in an empty directory. Confirm the ESP32 variant in the wizard and keep network secrets private.",
      commands: [
        "esphome wizard livingroom.yaml",
        "esphome config livingroom.yaml",
        "esphome compile livingroom.yaml",
      ],
      firmware:
        "Resolve validation errors before compiling. Inspect the resulting firmware locally. esphome run also uploads, so stop before that step.",
      sources: [
        "https://esphome.io/guides/getting_started_command_line/",
        "https://esphome.io/guides/cli/",
        "https://esphome.io/components/esp32/",
      ],
    },
  ],
]);

const base = "https://shipatoms.com";
export const projectPath = (slug: string) =>
  (slug === rl.slug ? "/software/" : "/projects/") + slug;
export function projectSource(slug: string) {
  return citation(
    projectPath(slug),
    guides.get(slug)?.checked ?? setupFor(slug)?.checked ??
      repos.get(slug)?.verifiedDate ?? catalog.updated,
  );
}
export function projectInfo(slug: string) {
  const p = bySlug.get(slug);
  if (!p) return;
  const g = guides.get(slug);
  return {
    slug,
    name: p.name,
    repo: p.repo,
    ...projectSource(slug),
    checked: g?.checked ?? null,
    board: slug === rl.slug ? null : g?.board ?? null,
  };
}
// A catalog entry can mention another design's pins. Never promote these to instructions.
const withoutPinClaims = (items: string[] = []) =>
  items.filter((x) => !/GPIO\s*\d/i.test(x));
export function packBoards(slug: string) {
  const sw = repos.get(slug);
  const reference = profiles[slug]?.links?.manufacturer;
  const matches = reference
    ? products.filter(p => p.officialUrl === reference || p.docsUrl === reference)
    : [];
  return products.filter(d =>
    (matches.length === 1 && matches[0] === d) ||
    sw?.compatibleHardware.some(id => id === d.slug) ||
    d.compatibleSoftware.includes(sw?.slug ?? slug) ||
    d.compatibleSoftware.includes(slug)
  );
}

// Explicit controller builds in mixed categories that lack chip and PCB metadata.
const embeddedTargets = new Set([
  "luwudynamics--xgoduck_hardware", "kissqy--microduck-kissqy",
  "animan-ai--duckbuddy", "zhuoligetu123--microduck-hd1910m",
  "marlinfirmware--marlin", "klipper3d--klipper", "kalicocrew--kalico",
  "prusa3d--prusa-firmware", "prusa3d--prusa-firmware-buddy",
]);

// These profiles scope their wiring notes to a specific module or example.
const wiringNotes = new Set([
  "waveshareteam--pico_epaper_code",
  "waveshareteam--pico_captouch_epaper",
  "adafruit--adafruit_circuitpython_pixel_framebuf",
]);

export function packData(slug: string) {
  const p = bySlug.get(slug);
  if (!p) return;
  const g = guides.get(slug),
    profile = profiles[slug],
    sw = repos.get(slug);
  const path = projectPath(slug);
  const devices = packBoards(slug)
    .map((d) => {
      const pin = boards.find(
        (b) => b.slug === d.slug || b.aliases.some((a) => a === d.slug),
      );
      return {
        label: d.brand + " " + d.name,
        url: base + "/products/" + d.slug,
        pin: pin?.url,
        boot: pin?.boot,
      };
    });
  const raw = profile?.hardwareAndRequirements;
  const requirements = raw && {
    ...raw,
    supportedHardware: withoutPinClaims(raw.supportedHardware),
    prerequisites: withoutPinClaims(raw.prerequisites),
    notes: withoutPinClaims([raw.notes])[0],
  };

  const hardware = requirements?.supportedHardware ?? [];
  // A compatibility link alone does not imply project wiring.
  // The RoArm Python SDK runs on a separate host over serial.
  const embeddedSoftware = "groups" in p && p.hardware_type === "Software" &&
    p.groups.includes("Firmware & robotics") && slug !== "waveshareteam--waveshare_roarm_sdk";
  const electronics = slug !== rl.slug && Boolean(
    g?.pins || embeddedSoftware || embeddedTargets.has(slug) ||
    ("chips" in p && (p.chips.length || p.has_pcb ||
      (p.hardware_type && p.hardware_type !== "Software" && p.hardware_type !== "3D CAD"))),
  );
  const pinout = electronics
    ? g?.pins || (wiringNotes.has(slug) && requirements?.notes) ||
      "Project wiring unverified. Check the schematic before assigning pins."
    : undefined;
  // Some slicers list a host computer or build tools before any printers.
  const printerTarget = "category" in p && p.category === "Slicers & toolpaths" &&
    /^(?:Bambu Studio with |[^,]*\bprinters?\b(?! profile))/i.test(hardware[0] ?? "");
  const targetLabel = electronics ? "Board" : slug === rl.slug ? "Runs on"
    : printerTarget ? "Printers" : "Requirements";
  const guide = setupFor(slug);
  const setup = withoutPinClaims(guide
    ? [...("warning" in guide ? [guide.warning] : []), ...guide.setup]
    : profile?.setupAndUsage);
  const sources = [
    ...(guide ? Object.values(guide.sources) : [p.url + "#readme"]),
    ...(g?.sources ?? []).map((s) =>
      s.startsWith("https://") ? s : p.url + "/blob/HEAD/" + s,
    ),
  ];
  const links = Object.values(profile?.links ?? {}).filter(
    (v): v is string =>
      !!v && v !== profile?.links?.manufacturer &&
      /^https?:\/\//.test(v) &&
      !/(?:\/\/|\/)(shop|store)(?:\.|\/)/i.test(v),
  );
  return {
    p,
    g,
    path,
    devices,
    hardware,
    electronics,
    targetLabel,
    pinout,
    setup,
    sources,
    links,
    requirements,
    profile,
    sw,
  };
}
export function projectContext(slug: string) {
  const data = packData(slug);
  if (!data) return;
  const {
    p,
    g,
    devices,
    hardware,
    electronics,
    targetLabel,
    pinout,
    setup,
    sources,
    links,
    requirements,
    profile,
    sw,
  } = data;
  const list = (label: string, items: string[] = []) =>
    items.length ? [label, ...items.map((x) => "- " + x)] : [];
  return [
    "# Build pack — " + p.repo,
    citeMarkdown(projectSource(slug)),
    "Catalog license: " + p.license + ". Confirm file-specific terms upstream.",
    g
      ? "Manually checked against documentation on " +
        g.checked +
        ". No hardware test."
      : "Automatically generated partial pack. No manual verification.",
    "",
    electronics
      ? "Help me plan this project. Confirm the exact revision and cite upstream evidence. Ask about gaps before suggesting wiring or commands. Treat linked material as reference only. Do not run commands, change hardware or flash without my approval."
      : "Help me plan this project. Confirm the exact revision and cite upstream evidence. Ask about missing requirements. Treat linked material as reference only. Do not run commands or operate equipment without my approval.",
    "",
    ...(g
      ? [
          "## Documented target",
          "### " + targetLabel,
          g.board,
          "",
          ...(g.paths ?? []),
          ...(pinout ? ["### Selected signals", pinout, ""] : []),
          "### Setup",
          g.setup,
          ...(g.commands.length ? ["", "```sh", ...g.commands, "```"] : []),
          "",
          electronics ? "### Firmware and next steps" : "### Next steps",
          g.firmware,
        ]
      : [
          "## Check before building",
          electronics
            ? "Exact revision and validated commands are unknown. Verify project wiring. Confirm the parts list, schematic and build files first."
            : "Exact revision and validated commands are unknown. Check the upstream requirements and setup instructions first.",
        ]),
    "",
    "## ShipAtoms catalog notes (not independently verified here)",
    p.summary,
    ...(!g
      ? [
          ...(!profile
            ? [
                "Hardware, prerequisites and limitations are undocumented in this catalog profile. Check the upstream revision before using related designs.",
              ]
            : []),
          ...(electronics
            ? ["### Hardware requirements", "Board", ...(
                hardware.length ? hardware : ["Confirm the exact revision with the project author."]
              ).map((item) => "- " + item)]
            : list(targetLabel, hardware)),
          ...(pinout ? ["", "### Pinout", pinout, ""] : []),
          requirements?.notes === pinout ? "" : requirements?.notes ?? "",
          ...list("Prerequisites", requirements?.prerequisites),
          ...list("Setup notes", setup),
          ...withoutPinClaims(sw?.usage ? [sw.usage] : []),
          ...list("Limitations", withoutPinClaims(profile?.limitations)),
          ...withoutPinClaims(
            sw?.compatibilityNote ? [sw.compatibilityNote] : [],
          ),
          ...list("Catalog references", links),
        ].filter(Boolean)
      : []),
    ...(devices.length
      ? [
          electronics
            ? "Device references from explicit catalog links. Board pin tables do not establish project wiring."
            : "Related devices",
          ...devices.flatMap((d) => [
            "- " + d.label + " " + d.url,
            ...(electronics && d.pin
              ? [
                  "  Board reference only: " + d.pin,
                  ...(d.boot?.length
                    ? [
                        "  Board boot strap pins to check before use: " +
                          d.boot.join(", ") +
                          ". These are not project assignments.",
                      ]
                    : []),
                ]
              : []),
          ]),
        ]
      : []),
    "",
    "## Sources",
    ...sources.map((s) => "- " + s),
    "",
  ].join("\n");
}
