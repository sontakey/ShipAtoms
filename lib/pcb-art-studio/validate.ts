import { createParser } from "@tracespace/parser";
import { plot } from "@tracespace/plotter";
import { unzipSync, strFromU8 } from "fflate";
import { type Board, pitch, COVERED, METAL, GLASS, INK } from "./design";
import { settings } from "./gerber";

const layers: Record<string, number[]> = {
  "F_Cu.gtl": [COVERED, METAL],
  "B_Cu.gbl": [],
  "F_Mask.gts": [METAL, GLASS],
  "B_Mask.gbs": [GLASS],
  "F_Silkscreen.gto": [INK],
  "B_Silkscreen.gbo": [1],
};
const required = [...Object.keys(layers), "Edge_Cuts.gm1", "drill.drl"];
const close = (a: number, b: number) => Math.abs(a - b) < 0.00001;

// Parse and plot the downloaded bytes. Reconstruct every flash in board
// coordinates, including the reverse Y axis, so an equal-area shift fails.
export function validateArchive(bytes: Uint8Array, b: Omit<Board, "edge">) {
  const { w, h, W, H } = b;
  const files = unzipSync(bytes);
  if (
    !files["README.txt"] ||
    !strFromU8(files["README.txt"]).startsWith(settings(b) + "\n")
  )
    throw Error("Missing or incorrect fabrication settings.");
  for (const name of required) {
    function fail(): never {
      throw Error(
        "Could not verify " + name + ". Check the artwork and try again.",
      );
    }
    if (!files[name]) fail();
    const parser = createParser();
    parser.feed(strFromU8(files[name]));
    const tree = parser.result();
    if (
      tree.children.at(-1)?.type !== "done" ||
      tree.children.some(
        (n) =>
          ["error", "unimplemented"].includes(n.type) ||
          (n.type === "loadPolarity" && n.polarity !== "dark"),
      )
    )
      fail();
    const image = plot(tree);
    if (image.units !== "mm") fail();
    if (name === "Edge_Cuts.gm1") {
      if (image.size.length !== 4) fail();
      const [x, y, X, Y] = image.size;
      const path = image.children[0];
      if (
        Math.abs(X - x - w) > 0.1 ||
        Math.abs(Y - y - h) > 0.1 ||
        image.children.length !== 1 ||
        path.type !== "imagePath" ||
        !close(path.width, 0.05) ||
        path.segments.length !== b.outline.length - 1 ||
        path.segments[0].start.some(
          (v, i) => v !== path.segments.at(-1)?.end[i],
        )
      )
        fail();
      for (const [i, line] of path.segments.entries()) {
        const [x0, y0] = b.outline[i],
          [x1, y1] = b.outline[i + 1];
        if (
          line.type !== "line" ||
          !close(line.start[0], x0) ||
          !close(line.start[1], h - y0) ||
          !close(line.end[0], x1) ||
          !close(line.end[1], h - y1)
        )
          fail();
      }
    } else if (name === "drill.drl") {
      // A plot shows drill geometry but omits the Excellon plating attributes.
      // Check each tool's parsed annotation against the intended drill type.
      const tools = new Map(b.holes.map((p) => [2 * p.r, p.pad]));
      for (const [i, node] of tree.children.entries()) {
        if (node.type !== "toolDefinition") continue;
        if (node.shape.type !== "circle") fail();
        const diameter = node.shape.diameter;
        const plated = tools.get(diameter);
        const note = tree.children[i - 1];
        const expected = plated
          ? "Plated,PTH,ComponentDrill"
          : "NonPlated,NPTH,MechanicalDrill";
        if (
          plated === undefined ||
          note?.type !== "comment" ||
          note.comment !== "#@! TA.AperFunction," + expected
        )
          fail();
        tools.delete(diameter);
      }
      if (tools.size) fail();
      const pending = [...b.holes];
      for (const mark of image.children) {
        const index = pending.findIndex(({ x, y, r, slot }) => {
          if (!slot)
            return (
              mark.type === "imageShape" &&
              mark.shape.type === "circle" &&
              close(mark.shape.cx, x) &&
              close(mark.shape.cy, h - y) &&
              close(mark.shape.r, r)
            );
          if (
            mark.type !== "imagePath" ||
            mark.segments.length !== 1 ||
            !close(mark.width, 2 * r)
          )
            return false;
          const { start, end } = mark.segments[0];
          return (
            close(start[0], x - slot / 2) &&
            close(end[0], x + slot / 2) &&
            close(start[1], h - y) &&
            close(end[1], h - y)
          );
        });
        if (index < 0) fail();
        pending.splice(index, 1);
      }
      if (pending.length) fail();
    } else {
      const bitmap = new Uint8Array(W * H);
      const pads = b.holes.filter((p) => p.pad && !name.includes("Silkscreen"));
      const radius = name.includes("Mask") ? 1 : 0.9;
      for (const mark of image.children) {
        if (mark.type !== "imageShape") fail();
        const shape = mark.shape;
        if (shape.type === "circle") {
          const i = pads.findIndex(
            (p) => close(p.x, shape.cx) && close(h - p.y, shape.cy),
          );
          if (i < 0 || !close(shape.r, radius)) fail();
          pads.splice(i, 1);
        } else if (shape.type === "rectangle") {
          const x = Math.round(shape.x / pitch),
            row = Math.round((h - shape.y - shape.ySize) / pitch);
          const n = Math.round(shape.xSize / pitch);
          if (
            !close(x * pitch, shape.x) ||
            !close(row * pitch, h - shape.y - shape.ySize) ||
            !close(shape.ySize, pitch) ||
            !close(n * pitch, shape.xSize) ||
            x < 0 ||
            n < 1 ||
            x + n > W ||
            row < 0 ||
            row >= H
          )
            fail();
          const left = row * W + x;
          for (let i = left; i < left + n; i++) {
            if (bitmap[i]) fail();
            bitmap[i] = 1;
          }
        } else fail();
      }
      if (pads.length) fail();
      const source = name === "B_Silkscreen.gbo" ? b.backInk : b.cells;
      const accept = layers[name];
      for (let i = 0; i < bitmap.length; i++) {
        if (Boolean(bitmap[i]) !== accept.includes(source?.[i] ?? 0)) fail();
      }
    }
  }
}
