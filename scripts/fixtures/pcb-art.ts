import {
  board,
  presets,
  type Board,
  METAL,
  INK,
} from "../../lib/pcb-art-studio/design";
import type { CheckId } from "../../lib/pcb-art-studio/checks";
import type { Fab } from "../../lib/pcb-art-studio/fabricators";

// Small, known-good masters. Faults below either change the exported bytes
// only, or make the board itself unmanufacturable before export.
function label() {
  const image = new Uint8Array(425 * 275);
  for (let row = 20; row < 25; row++) image[row * 425 + 20] = 255;
  image[20 * 425 + 50] = 175;
  return board({ ...presets[0], title: "I" }, image, undefined, [
    { left: 20, right: 21, top: 20, bottom: 25 },
  ]);
}
const badge = () => board(presets[1]);
const perforated = () => board({ ...presets[0], bites: true });
type Fault = {
  name: string;
  expected: CheckId;
  master: () => Board;
  fab?: Fab;
} & (
  | { file: string; damage: (v: string) => string }
  | { breakBoard: (b: Board) => void }
);

export const brokenBoards: Fault[] = [
  {
    name: "missing plated header hit",
    master: badge,
    file: "drill.drl",
    expected: "drills",
    damage: (v) => v.replace("X9.000Y82.000\n", ""),
  },
  {
    name: "chamfer moved inward",
    master: badge,
    file: "Edge_Cuts.gm1",
    expected: "outline",
    damage: (v) => v.replaceAll("X8000000Y95000000", "X9000000Y95000000"),
  },
  {
    name: "missing G85 slot",
    master: badge,
    file: "drill.drl",
    expected: "slots",
    damage: (v) => v.replace(/^X.*G85.*\n/m, ""),
  },
  {
    name: "shifted routed slot",
    master: badge,
    fab: "Elecrow",
    file: "Edge_Cuts.gm1",
    expected: "slots",
    damage: (v) => v.replaceAll("X42900000Y90600000", "X43100000Y90600000"),
  },
  {
    name: "off-board front silk",
    master: label,
    file: "F_Silkscreen.gto",
    expected: "F_Silkscreen.gto",
    damage: (v) => v.replace("X4100000", "X85100000"),
  },
  {
    name: "short printed glyph",
    master: label,
    file: "F_Silkscreen.gto",
    expected: "lettering",
    damage: (v) => v.replace(/^X4100000Y50[97]00000D03\*\n/gm, ""),
  },
  {
    name: "ink too thin",
    master: label,
    file: "F_Silkscreen.gto",
    expected: "ink",
    damage: (v) => v.replace("R,0.200X0.2", "R,0.100X0.2"),
  },
  {
    name: "copper survives nominal rule but fails after etch",
    master: label,
    file: "F_Cu.gtl",
    expected: "copper",
    damage: (v) => v.replace("R,0.200X0.2", "R,0.120X0.2"),
  },
  {
    name: "silk crosses an exposed opening",
    master: label,
    file: "F_Mask.gts",
    expected: "overlap",
    damage: (v) => v.replace("X10100000", "X4100000"),
  },
  {
    name: "silk inside a drill",
    master: badge,
    expected: "overlap",
    breakBoard: (b) => {
      b.cells[65 * b.W + 45] = INK;
    },
  },
  {
    name: "missing copper clearance to a round hole",
    master: badge,
    expected: "holes",
    breakBoard: (b) => {
      b.cells[65 * b.W + 48] = METAL;
    },
  },
  {
    name: "copper beside middle of the slot",
    master: badge,
    expected: "slotClearance",
    breakBoard: (b) => {
      b.cells[38 * b.W + 187] = METAL;
    },
  },
  {
    name: "ink inside the rounded slot cap",
    master: badge,
    expected: "overlap",
    breakBoard: (b) => {
      b.cells[30 * b.W + 220] = INK;
    },
  },
  {
    name: "ink clips the chamfer",
    master: badge,
    expected: "edge",
    breakBoard: (b) => {
      b.cells[10 * b.W + 10] = INK;
    },
  },
  {
    name: "undersized plated ring after etch",
    master: badge,
    expected: "ring",
    breakBoard: (b) => {
      b.holes[1].r = 0.62;
    },
  },
  {
    name: "close copper pads",
    master: badge,
    expected: "gaps",
    breakBoard: (b) => {
      b.holes[2].x = 10.82;
    },
  },
  {
    name: "slot too narrow for a router",
    master: badge,
    expected: "slotSize",
    breakBoard: (b) => {
      b.holes[0].r = 0.3;
    },
  },
  {
    name: "undersized tab drill",
    master: perforated,
    expected: "drillSize",
    breakBoard: (b) => {
      b.holes[0].r = 0.1;
    },
  },
  {
    name: "perforations too close",
    master: perforated,
    expected: "toolSpacing",
    breakBoard: (b) => {
      b.holes[1].x = b.holes[0].x + 0.6;
    },
  },
  {
    name: "drill too close to edge",
    master: perforated,
    expected: "toolEdge",
    breakBoard: (b) => {
      b.holes[0].y = 0.32;
    },
  },
];
