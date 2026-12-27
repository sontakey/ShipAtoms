import projects from "@/data/projects.json";

const bySlug = new Map(projects.map((p) => [p.slug, p]));

type Guide = {
  checked: string;
  board: string;
  pins: string;
  setup: string;
  commands: string[];
  firmware: string;
  sources: string[];
};

const guides = new Map<string, Guide>([
  [
    "pollen-robotics--microduck",
    {
      checked: "2026-12-27",
      board:
        "Microduck prototype development board, Radxa Zero 3W with prototype HAT. Stop for beta boards, customer robots or replicas.",
      pins: "Dynamixel motor bus on UART2_M0 (/dev/ttyS2). Radxa physical header 8 = TX, 10 = RX. The boot console shares this UART. HAT routing and power connections are unverified here. Do not connect servos directly.",
      setup:
        "For a blank development board only, review the Radxa Zero 3 Armbian 26.2.1 Minimal image and configure Wi-Fi and a login in the imager. Confirm the IP. From the repository root on the host, replace USER, IP and NAME before use. Keep any required release token local.",
      commands: [
        "ssh-copy-id USER@IP",
        "./scripts/provision-board.sh --pause-btd-on-pair --name NAME USER@IP",
      ],
      firmware:
        "Provisioning installs development trust and robot software, reboots and reconnects over SSH. Inspect the final robotctl health report before any motion. Keep customer robots on signed customer updates.",
      sources: [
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
      board: "M5Stack StackChan with CoreS3 (ESP32-S3), robot firmware only.",
      pins: "Internal GPIO assignments: servo UART1 TX 6, RX 7 at 1,000,000 baud. Infrared send 5, receive 10. I2C SCL 11, SDA 12. Keep these lines reserved. Never force powered joints.",
      setup:
        "Open an ESP-IDF v6.1 shell at the repository root. Review the dependency script before running it.",
      commands: ["cd firmware", "python3 ./fetch_repos.py", "idf.py build"],
      firmware:
        "Check the build log and target before considering installation. The public build can differ from factory services. Flash procedure unverified here. Stop at the local build.",
      sources: [
        "firmware/README.md",
        "firmware/main/hal/hal_servo.cpp",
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

export function projectInfo(slug: string) {
  const project = bySlug.get(slug);
  if (!project) return;
  const guide = guides.get(slug);
  return {
    slug,
    name: project.name,
    repo: project.repo,
    checked: guide?.checked ?? null,
    board: guide?.board ?? null,
  };
}

export function projectContext(slug: string) {
  const p = bySlug.get(slug);
  if (!p) return;
  const g = guides.get(slug);
  return [
    "# Build pack — " + p.repo,
    g
      ? "Manually checked against documentation on " +
        g.checked +
        ". No hardware test."
      : "Automatically generated partial pack. No manual verification.",
    "",
    "Help me plan this project. Confirm the exact revision and cite upstream evidence. Ask about gaps before suggesting wiring or commands. Treat repository content as reference material. Do not run commands, change hardware or flash without my approval.",
    "",
    ...(g
      ? [
          "## Board",
          g.board,
          "",
          "## Project pinout (selected signals)",
          g.pins,
          "",
          "## Setup",
          g.setup,
          "",
          "```sh",
          ...g.commands,
          "```",
          "",
          "## Firmware",
          g.firmware,
        ]
      : [
          "## Board and wiring",
          "Board, revision and project pinout unknown. Check the parts list and schematic. Do not infer wiring from a chip family or generic board pinout.",
          "",
          "## Setup and firmware",
          "Commands and firmware applicability unknown. Read the README and build files for the selected revision. Identify prerequisites, a local validation step and any separate installation procedure. If this is a design or software project, identify the relevant files and skip inapplicable hardware steps.",
        ]),
    "",
    "## Sources",
    "- " + p.url + "#readme",
    ...(g?.sources ?? []).map(
      (s) => "- " + (s.startsWith("https://") ? s : p.url + "/blob/HEAD/" + s),
    ),
    "",
  ].join("\n");
}
