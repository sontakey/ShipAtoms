import { buildPlan, part, type Snapshot } from "./plan";

const housing = "3d_print/ESP32-2432S028/";
const assembly = housing + "ASSEMBLY.md";
const clock = "LTP305_ESP32_CLOCK";
const board = "hardware/" + clock + ".kicad_pcb";
const fabrication = "hardware/gerber/" + clock + "-";
const examples: Snapshot[] = [
  {
    repo: "akuehlewind/ESPHome-touch-display-mount",
    commit: "ccde06bb2924928740909686f94e776b2ae0802d",
    title: "Touch panel",
    variant:
      "Home Assistant desktop control panel with the 2.8-inch Cheap Yellow Display and tilt stand.",
    platform: "ESP32-2432S028",
    reviewed: true,
    parts: [
      part("ESP32-2432S028 display board", "203-L212", 1),
      part("Flathead screws (M4 3.5×16 as listed)", "35", 2, assembly),
      part("JST power lead (included)", "41-L45", 1, assembly),
      part("USB-A cable", "47", 1, assembly),
      part("Solder or small wire connectors", "47", null, assembly),
      part("Printed inner body", "7", 1, assembly),
      part("Printed outer shell", "8", 1, assembly),
      part("Printed locking body", "9", 1, assembly),
      part("Printed desk mount", "10-L16", 1, assembly),
    ],
    files: [
      ...[
        "inner-body",
        "locking-body",
        "outer-body",
        "variants/desk-mount/desk-mount",
      ].map((name) => ({
        kind: "Print" as const,
        path: housing + name + ".stl",
      })),
      {
        kind: "CAD",
        path: housing + "variants/desk-mount/desk-stand-touch-display.f3d",
      },
      { kind: "Print", path: housing + "touch-display.3mf" },
      { kind: "Assembly", path: assembly },
      {
        kind: "Firmware",
        path: "esphome/home-like/cyd-2432s028/home-like.yaml",
      },
    ],
    license: {
      name: "MIT",
      path: "LICENSE",
      credit: "Adrian Kuehlewind (2023)",
      notes:
        "Check separate font and icon terms in the README before redistribution.",
    },
    issues: [
      "Confirm the display controller and screw sizing. Check the VIN / 5V label before connecting power. The 3.3V port looks similar.",
      "Use the four STL files for this stand. Inspect the 3MF contents separately before printing. Configure Home Assistant and ESPHome.",
    ],
  },
  {
    repo: "lmarzen/esp32-weather-epd",
    commit: "c78ad15e7933684fb5af19168f6e2da003e08b84",
    title: "E-paper weather",
    variant:
      "Battery-powered weather station with the recommended 7.5-inch monochrome panel.",
    platform: "FireBeetle 2 ESP32-E",
    reviewed: true,
    parts: [
      part("FireBeetle 2 ESP32-E", "56", 1),
      part("Waveshare 7.5-inch e-paper V2", "75", 1),
      part("DESPI-C02 adapter", "58", 1),
      part("BME280 sensor", "59", 1),
      part("3.7 V LiPo with JST-PH2.0", "60", 1),
      part("Enclosure (choose a design)", "87-L115", 1),
      part("Wires or jumpers", "64"),
      part("Solder and iron unless using headers", "65"),
      part("Computer for flashing", "66", 1),
      part("Optional reset button", "67", 1),
    ],
    files: [
      { kind: "Wiring", path: "showcase/wiring_diagram_despi-c02.png" },
      { kind: "Firmware", path: "platformio/platformio.ini" },
      { kind: "Firmware", path: "platformio/src/main.cpp" },
    ],
    license: {
      name: "GPL-3.0",
      path: "LICENSE",
      credit: "Luke Marzen (2022–2026)",
      notes:
        "Main firmware permits GPL v3 or later. See README lines 254–278 for separate tools, libraries, fonts and icons. External enclosure designs have independent terms.",
    },
    issues: [
      "Select a battery capacity and check polarity, panel revision and adapter wiring. Configure the weather API and Wi-Fi. The README links to external enclosures.",
    ],
  },
  {
    repo: "jnthas/clockwise",
    commit: "9cd4b274eb1a85be97cf4c5415a14bbdbf0f4b92",
    title: "Clockwise",
    variant:
      "A 64 × 64 RGB matrix clock using the scratch-build option without the custom shield.",
    platform: "ESP32 dev board",
    reviewed: true,
    parts: [
      part("64 × 64 RGB matrix (HUB75 or HUB75E)", "34", 1),
      part("ESP32 development board", "35", 1),
      part("5 V, 3 A power supply", "36", 1),
      part("Jumper wires", "37"),
    ],
    files: [
      { kind: "Firmware", path: "firmware/platformio.ini" },
      { kind: "Firmware", path: "firmware/src/main.cpp" },
      { kind: "Firmware", path: "main/main.cpp" },
    ],
    license: {
      name: "MIT",
      path: "LICENSE",
      credit: "Jonathas Amaral Barbosa (2020–present)",
      notes:
        "Clock faces and firmware dependencies include separate submodules. Check their individual terms.",
    },
    issues: [
      "Choose a board and confirm the matrix driver, connector pinout and power budget. Review the firmware submodules before building.",
    ],
  },
  {
    repo: "BasementCircuits/BulletTime",
    commit: "96f432909941769fe61e1c0c0068949eb76a8ed8",
    title: "BulletTime",
    variant:
      "Six LED matrices on a custom KiCad clock board. The upstream parts list is unfinished and conflicts with the layout. Resolve those differences before assembly.",
    platform: "ESP32-WROOM-32D",
    reviewed: true,
    hardwareGuide: { path: "README.md", line: "33" },
    parts: [
      part("ESP32-WROOM-32D", "37", 1),
      part("LTP-305G LED matrices (DS1–DS6)", "2343-L2626", 6, board),
      part("14-position DIP sockets", "45", 6),
      part("HT16K33 LED drivers", "39", 2),
      part("PCA9306 level shifter", "43", 1),
      part("5.2 × 5.2 mm SMD pushbuttons", "44", 4),
      part("U3 USB-UART (revision unresolved)", "1763-L1766", 1, board),
      part("U1 regulator (model unresolved)", "3338-L3341", 1, board),
      part("D2 ESD protection (suffix unresolved)", "2069-L2072", 1, board),
      part("J1 DX07S016JA1R1500 USB-C connector", "1944-L1947", 1, board),
      part("Q1–Q2 MMSS8050-L-TP", "2772-L2808", 2, board),
      part("D1 Schottky diode (model unknown)", "2025-L2028", 1, board),
      part("D3 1N4148", "2110-L2113", 1, board),
      part("D4 yellow LED (model unknown)", "2154-L2157", 1, board),
      part("D5–D8 LEDs (model unknown)", "2192-L2309", 4, board),
      part(
        "0603 resistors (R10 and R11 values unknown)",
        "719-L1334",
        18,
        board,
      ),
      part(
        "0805 resistors (R5, R6, R14, R17 values unknown)",
        "2838-L2949",
        4,
        board,
      ),
      part("0603 capacitors (C1–C11)", "1367-L1730", 11, board),
    ],
    files: [
      { kind: "PCB", path: board },
      { kind: "Schematic", path: "hardware/" + clock + ".sch" },
      { kind: "BOM", path: "README.md" },
      { kind: "Gerber", path: "hardware/gerber.zip" },
      ...[
        "B_Cu",
        "B_Mask",
        "B_Paste",
        "B_SilkS",
        "Edge_Cuts",
        "F_Cu",
        "F_Mask",
        "F_Paste",
        "F_SilkS",
      ].map((layer) => ({
        kind: "Gerber" as const,
        path: fabrication + layer + ".gbr",
      })),
      ...["NPTH", "PTH"].map((layer) => ({
        kind: "Drill" as const,
        path: fabrication + layer + ".drl",
      })),
      { kind: "Firmware", path: "software/LTP_clock/main/main.c" },
    ],
    license: {
      name: "MIT",
      path: "LICENSE",
      credit: "Daniel Quach (2021)",
      notes:
        "Check the bundled Wi-Fi manager license and third-party footprint terms separately.",
    },
    issues: [
      "README lines 38–41 list CP2102N-A02-GQFN24, LDL1117 and SP0503BAHTG. The board labels U3, U1 and D2 as CP2102N-A01-GQFN24, LM1117-3.3 and SP0503BAHT. Confirm the actual parts.",
      "The README leaves passives unfinished. Counts come from footprints. Resolve resistor values marked i2c or R_g, complete the assembly BOM and generate placement data.",
      "The author marks the schematic, PCB and acrylic cover as work in progress. Check Gerbers and drills against the chosen board revision.",
    ],
  },
];
export const plans = examples.map((example) => buildPlan(example));
export function curated(repo: string) {
  return plans.find((p) => p.repo.toLowerCase() === repo.toLowerCase());
}
