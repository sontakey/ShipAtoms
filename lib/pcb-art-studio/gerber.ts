import { zipSync, strToU8 } from "fflate";
import {
  type Board,
  type Point,
  formatName,
  METAL,
  COVERED,
  GLASS,
  INK,
  pitch,
} from "./design";
import {
  copiesFor,
  defaultFab,
  processFor,
  serviceFor,
  rulesVersion,
  type Fab,
  type Batch,
} from "./fabricators";
export type JobBoard = Omit<Board, "edge">;

export function settings(
  { w, h, thickness, d }: Pick<Board, "w" | "h" | "thickness" | "d">,
  fab: Fab = defaultFab,
  batch?: Batch,
) {
  return (
    formatName(d) +
    " / " +
    w +
    " x " +
    h +
    " mm / FR-4 / 2 layers / 1 oz / " +
    thickness +
    " mm / " +
    d.mask +
    " mask / " +
    d.finish +
    " / " +
    (d.mask === "White" ? "black" : "white") +
    " silk / " +
    copiesFor(fab, batch) +
    " copies / " +
    fab +
    (serviceFor(fab, d) === "advanced" ? " Advanced PCB" : "")
  );
}
// The router follows the centre of the thin stroke. Two semicircles
// and two straight sides make one closed, non-plated slot cutout.
function slotOutline({ x, y, slot, r }: Board["holes"][number]): Point[] {
  const path: Point[] = [];
  for (const side of [1, -1])
    for (let i = 0; i <= 48; i++) {
      const angle = Math.PI * (i / 48 - 0.5);
      path.push([
        x + side * (slot / 2 + r * Math.cos(angle)),
        y + side * r * Math.sin(angle),
      ]);
    }
  return [...path, path[0]];
}
export function archive(b: JobBoard, fab: Fab = defaultFab, batch?: Batch) {
  if (b.errors.length) throw Error(b.errors.join(" "));
  const { cells, W, H, h, holes, outline } = b;
  const routed = processFor(fab, b.d.mask, b.d).slotFile === "outline";
  const cuts = holes.filter((p) => p.slot && routed);
  const drills = holes.filter((p) => !p.slot || !routed);
  const files: Record<string, Uint8Array> = {};
  function save(name: string, body: string) {
    files[name] = strToU8(body + "\n");
  }
  const coord = (x: number, y: number) =>
    "X" + Math.round(x * 1e6) + "Y" + Math.round((h - y) * 1e6);
  const head = "%FSLAX46Y46*%\n%MOMM*%\n%LPD*%\n";
  function layer(name: string, accept: number[], pad = 0, layerCells = cells) {
    const runs = new Map<number, string[]>();
    if (accept.length)
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W;) {
          if (!accept.includes(layerCells[j * W + i])) {
            i++;
            continue;
          }
          const start = i++;
          while (i < W && accept.includes(layerCells[j * W + i])) i++;
          const len = i - start;
          if (!runs.has(len)) runs.set(len, []);
          runs
            .get(len)!
            .push(coord(((i + start) * pitch) / 2, (j + 0.5) * pitch) + "D03*");
        }
    let defs = "%ADD10C," + (pad || 0.2) + "*%\n",
      body = "D10*\n",
      tool = 10;
    if (pad)
      for (const p of holes) if (p.pad) body += coord(p.x, p.y) + "D03*\n";
    for (const [len, points] of runs) {
      defs +=
        "%ADD" +
        ++tool +
        "R," +
        (len * pitch).toFixed(3) +
        "X" +
        pitch +
        "*%\n";
      body += "D" + tool + "*\n" + points.join("\n") + "\n";
    }
    save(name, head + defs + body + "M02*");
  }
  layer("F_Cu.gtl", [METAL, COVERED], 1.8);
  layer("B_Cu.gbl", [METAL, COVERED], 1.8, b.backCells);
  layer("F_Mask.gts", [METAL, GLASS], 2);
  layer("B_Mask.gbs", [METAL, GLASS], 2, b.backCells);
  layer("F_Silkscreen.gto", [INK]);
  layer("B_Silkscreen.gbo", b.backInk ? [1] : [], 0, b.backInk);
  save(
    "Edge_Cuts.gm1",
    head +
      "%ADD10C,0.05*%\nD10*\nG01*\n" +
      [outline, ...cuts.map(slotOutline)]
        .map((path) =>
          path
            .map(([x, y], i) => coord(x, y) + (i ? "D01*" : "D02*"))
            .join("\n"),
        )
        .join("\n") +
      "\nM02*",
  );
  // PTH and NPTH can have the same diameter. Never collapse them onto a
  // single Excellon tool because that would lose the plating instruction.
  const tools = drills.filter(
    (p, i) => drills.findIndex((q) => q.r === p.r && q.pad === p.pad) === i,
  );
  const drill = (x: number, y: number) =>
    "X" + x.toFixed(3) + "Y" + (h - y).toFixed(3);
  save(
    "drill.drl",
    [
      "M48",
      "METRIC,TZ",
      ...tools.flatMap(({ r, pad }, i) => [
        pad
          ? "; #@! TA.AperFunction,Plated,PTH,ComponentDrill"
          : "; #@! TA.AperFunction,NonPlated,NPTH,MechanicalDrill",
        "T0" + (i + 1) + "C" + (2 * r).toFixed(3),
      ]),
      "M95",
      "G90",
      ...tools.flatMap(({ r, pad }, i) => [
        "T0" + (i + 1),
        ...drills
          .filter((p) => p.r === r && p.pad === pad)
          .map(
            (p) =>
              drill(p.x - p.slot / 2, p.y) +
              (p.slot ? "G85" + drill(p.x + p.slot / 2, p.y) : ""),
          ),
      ]),
      "M30",
    ].join("\n"),
  );
  save(
    "README.txt",
    [
      settings(b, fab, batch),
      "ShipAtoms PCB Art Studio / rule set " + rulesVersion,
      "Bare board only. No electrical routing or assembly.",
      ...(holes.some((p) => p.pad)
        ? ["Six 1.00 mm plated header holes. Confirm plating with CAM."]
        : []),
      ...(holes.some((p) => !p.pad && !p.slot)
        ? ["All round holes outside the header are non-plated."]
        : []),
      ...(holes.some((p) => p.slot)
        ? [
            "Non-plated lanyard slot in " +
              (routed
                ? "Edge_Cuts.gm1 only (closed cutout)."
                : "drill.drl only (G85)."),
          ]
        : []),
      "Mask files are openings. Keep both faces clear at translucent windows. Check layer registration and optical contrast in a proof.",
      ...(b.d.bites
        ? [
            "Confirm 0.50 mm non-plated perforations and 1.20 mm radius tab notches with the panel supplier.",
          ]
        : []),
      ...b.warnings,
    ].join("\n"),
  );
  // Receipt time is stored separately. Fixed local ZIP timestamps make
  // a repeated export of unchanged manufacturing data byte-identical.
  return zipSync(files, { mtime: new Date(2000, 0, 1) });
}
