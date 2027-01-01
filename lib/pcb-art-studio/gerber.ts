import { zipSync, strToU8 } from "fflate";
import {
  type Board,
  templates,
  METAL,
  COVERED,
  GLASS,
  INK,
  pitch,
} from "./design";
export function settings({
  w,
  h,
  thickness,
  d,
}: Pick<Board, "w" | "h" | "thickness" | "d">) {
  return (
    templates[d.template] +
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
    " silk / 5 copies (3 at OSH Park)"
  );
}
export function archive(b: Omit<Board, "edge">) {
  if (b.errors.length) throw Error(b.errors.join(" "));
  const { cells, W, H, h, holes, outline } = b;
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
  layer("B_Cu.gbl", [], 1.8);
  layer("F_Mask.gts", [METAL, GLASS], 2);
  layer("B_Mask.gbs", [GLASS], 2);
  layer("F_Silkscreen.gto", [INK]);
  layer("B_Silkscreen.gbo", b.backInk ? [1] : [], 0, b.backInk);
  save(
    "Edge_Cuts.gm1",
    head +
      "%ADD10C,0.05*%\nD10*\nG01*\n" +
      outline
        .map(([x, y], i) => coord(x, y) + (i ? "D01*" : "D02*"))
        .join("\n") +
      "\nM02*",
  );
  const tools = [...new Set(holes.map((p) => p.r))];
  const drill = (x: number, y: number) =>
    "X" + x.toFixed(3) + "Y" + (h - y).toFixed(3);
  save(
    "drill.drl",
    [
      "M48",
      "METRIC,TZ",
      ...tools.flatMap((r, i) => [
        holes.some((p) => p.r === r && p.pad)
          ? "; #@! TA.AperFunction,Plated,PTH,ComponentDrill"
          : "; #@! TA.AperFunction,NonPlated,NPTH,MechanicalDrill",
        "T0" + (i + 1) + "C" + (2 * r).toFixed(3),
      ]),
      "M95",
      "G90",
      ...tools.flatMap((r, i) => [
        "T0" + (i + 1),
        ...holes
          .filter((p) => p.r === r)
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
      settings(b),
      "Review drill plating with CAM. Header 1.00 mm plated, other holes and G85 slot non-plated. No electrical routing.",
      "Mask files are openings. Keep both faces clear at translucent windows. Check layer registration and optical contrast in a proof.",
      ...(b.d.bites
        ? [
            "Confirm 0.50 mm non-plated perforations and 1.20 mm radius tab notches with the panel supplier.",
          ]
        : []),
      ...b.warnings,
    ].join("\n"),
  );
  return zipSync(files);
}
