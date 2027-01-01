import { lessons } from "@/lib/chip-lessons";
import catalog from "@/data/projects.json";
import hub from "@/data/flash-hub.json";
import { products } from "./bench";
import { flashBoards } from "./flash-boards";
import { methods, projects } from "./flash";

export const boards = flashBoards
  .map((b) => {
    const spec = products.find((p) => p.slug === b.product);
    const apps = hub.entries
      .filter(
        (e) =>
          e.board === b.slug && methods[e.mode] && e.url.startsWith("https://"),
      )
      .map((e) => ({
        ...projects[e.project],
        method: methods[e.mode],
        install: e.url,
      }))
      .filter(
        (p) =>
          p.name &&
          p.license &&
          p.slug &&
          p.repo?.startsWith("https://github.com/"),
      );
    return { ...b, spec, apps, href: "/how-to-flash/" + b.slug };
  })
  .filter(
    (b) =>
      b.chip &&
      b.name &&
      b.note &&
      b.image &&
      b.source &&
      b.officialUrl?.startsWith("https://") &&
      b.apps.length,
  );
export type Board = (typeof boards)[number];
export const qualifies = (b: Board) =>
  new Set(b.apps.map((p) => p.slug)).size >= 3;
export const guides = boards.filter(qualifies);
export const chipReady = (rows: typeof catalog) =>
  new Set(rows.map((p) => p.repo)).size >= 5;
export const chips = Array.from(new Set(catalog.flatMap((p) => p.chips)))
  .filter((chip) => /^[a-z0-9-]+$/i.test(chip))
  .map((chip) => {
    const rows = catalog
      .filter(
        (p) =>
          p.chips.some((x) => x === chip) &&
          p.slug &&
          p.name &&
          p.category &&
          p.summary &&
          p.url.startsWith("https://github.com/"),
      )
      .sort((a, b) => b.stars - a.stars);
    return {
      chip,
      rows,
      href: "/chips/" + chip.toLowerCase(),
      matches: boards.filter((b) => b.chip === chip),
    };
  })
  .filter((c) => chipReady(c.rows))
  .sort((a, b) => b.rows.length - a.rows.length);

const decisions = [
  ["m5stack-cardputer", "t-deck", "a handheld messaging terminal"],
  [
    "m5stack-cardputer",
    "m5stack-cardputer-adv",
    "a keyboard project that depends on the scanner wiring",
  ],
  ["m5stack-cores3", "m5stack-core2", "a stackable touch controller"],
  ["m5stack-cores3", "m5stack-tab5", "a touch dashboard"],
  ["m5stack-atoms3", "xiao-esp32s3", "a compact S3 sensor"],
  [
    "m5stack-atoms3",
    "m5stack-atoms3r",
    "a small display with a history buffer",
  ],
  ["t-display-s3", "t-display-s3-amoled", "a narrow status display"],
  [
    "xiao-esp32s3",
    "xiao-esp32c3",
    "a portable sensor with limited board space",
  ],
  ["xiao-esp32c3", "xiao-esp32c6", "a wireless sensor node"],
  ["generic-esp32-s3", "generic-esp32-c3", "a USB prototype"],
  ["generic-esp32-s3", "generic-esp32-c6", "a connected display prototype"],
  [
    "m5stack-atom-lite-esp32-iot",
    "m5stack-atom-echo",
    "a button-operated desktop device",
  ],
];
function comparable(slug: string) {
  const b = boards.find((b) => b.slug === slug),
    s = b?.spec;
  if (
    b &&
    s?.docsUrl?.startsWith("https://") &&
    s.cpu &&
    s.flash &&
    s.psram &&
    s.gpioAndInterfaces &&
    s.summary
  )
    return { ...b, spec: s };
}
export const pairs = decisions.flatMap(([left, right, use]) => {
  const a = comparable(left),
    b = comparable(right);
  return a && b
    ? [{ a, b, use, href: "/compare/" + left + "-vs-" + right }]
    : [];
});
export const programPages = [
  ...guides.map((b) => ({
    href: b.href,
    name: "How to flash " + b.name,
    summary:
      b.chip +
      " setup for " +
      b.name +
      ". " +
      b.note +
      " Compare " +
      b.apps.length +
      " firmware options.",
    section: "flashing-guides",
  })),
  ...pairs.map(({ a, b, use, href }) => ({
    href,
    name: a.name + " vs " + b.name,
    summary:
      "Choose between " +
      a.name +
      " and " +
      b.name +
      " for " +
      use +
      ". Compare memory, interfaces and firmware targets.",
    section: "board-comparisons",
  })),
  ...chips.map(({ chip, rows, href, matches }) => ({
    href,
    name: lessons[href]?.name ?? "Best projects for " + chip,
    summary: lessons[href]?.summary ??
      "Browse " +
      rows.length +
      " " +
      chip +
      " repositories by license and project type. Check firmware for " +
      matches.length +
      " matching board targets before building.",
    section: "chips",
  })),
  {
    href: "/newsletter/pack",
    name: "Field Notes Build-Guide Pack",
    summary:
      "Choose a board, check the firmware target and read the source before your first USB flash.",
    section: "newsletter",
  },
];
export function steps(b: Board) {
  return [
    b.note + " Back up factory firmware and settings before writing.",
    ...(b.slug === "waveshare-amoled18" ? [
      "App Pixels sketches detect the V1 (SH8601 and FT3168) and V2 (CO5300 and CST816) panels. AmoledOS was tested on V2 with CO5300 and CST820. Check its hardware guide before trying V1.",
      "Select one app. Prepare its microSD files before starting. For a merged ShipAtoms build the browser writes from 0x0, including the partition table and the app at 0x10000. Do not use this file for an over-the-air update.",
    ] : []),
    "Connect the " +
      b.name +
      " directly with a USB data cable. Close serial monitors and any other tabs using the port.",
    "Open the flasher in desktop Chrome or Edge. Select the port that appears when you connect the board. This tool uses Web Serial over USB.",
    ...(b.spec?.usb
      ? [
          "Check the programming connection on this revision. " +
            b.spec.usb +
            ".",
        ]
      : []),
    "If " +
      b.chip +
      " does not connect automatically, check the manufacturer’s download procedure. On boards with BOOT and RESET, hold BOOT, tap RESET, then release BOOT. Select the port again.",
    "Check the detected chip against " +
      b.chip +
      " and confirm flash size. Use the listed install method. For an esptool install, follow the release instructions for the exact files and offsets. Stop if the layout is missing.",
    "Wait for verification, press RESET if needed and reopen the serial monitor at the project’s documented baud rate. Check the startup log before attaching peripherals.",
  ];
}
export function questions(b: Board, other?: Board): [string, string][] {
  return other
    ? [
        [
          "Can I use the same binary on both boards?",
          "Check the release targets separately. " + b.note + " " + other.note,
        ],
        [
          "Which has more firmware choices here?",
          b.name +
            " has " +
            b.apps.length +
            " listed options and " +
            other.name +
            " has " +
            other.apps.length +
            ". Check the install method before choosing.",
        ],
      ]
    : [
        [
          "Why is the port missing?",
          "Try a known data cable, close other serial sessions and reconnect in download mode. Check the USB driver in the " +
            b.name +
            " documentation.",
        ],
        [
          "Why does the board restart after flashing?",
          "Check the startup log for partition or flash errors. Verify the " +
            b.chip +
            " build and restore the backup if needed. " +
            b.note,
        ],
      ];
}
