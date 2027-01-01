import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { createParser } from "@tracespace/parser";
import { plot } from "@tracespace/plotter";
import { unzipSync, strFromU8 } from "fflate";
import sharp from "sharp";
import { board, initial, templates } from "../lib/pcb-art-studio/design";
import { archive } from "../lib/pcb-art-studio/gerber";

const dir = "artifacts/pcb-art-studio";
mkdirSync(dir, { recursive: true });
templates.forEach((name, template) =>
  test("CAM round trip " + name, async () => {
    const b = board({
      ...initial,
      template,
      sample: template === 4 ? 3 : template % 4,
      windows: template === 4,
      hole: true,
    });
    const [w, h] = [
      [85, 55],
      [75, 95],
      [95, 95],
      [150, 150],
      [120, 160],
    ][template];
    const files = unzipSync(archive(b));
    assert.equal(Object.keys(files).length, 9);
    const layers: Record<string, string> = {};
    for (const [file, bytes] of Object.entries(files)) {
      if (file === "README.txt") continue;
      const parser = createParser();
      parser.feed(strFromU8(bytes));
      const tree = parser.result();
      assert.equal(tree.children.at(-1)?.type, "done", file);
      assert.ok(
        tree.children.every(
          (n) => !["error", "unimplemented"].includes(n.type),
        ),
        file,
      );
      const image = plot(tree);
      assert.equal(image.units, "mm");
      if (file === "Edge_Cuts.gm1") {
        assert.equal(image.size.length, 4);
        const [x, y, X, Y] = image.size;
        assert.ok(Math.abs(X - x - w) <= 0.5 && Math.abs(Y - y - h) <= 0.5);
        assert.equal(image.children.length, 1);
        const path = image.children[0];
        assert.ok(path.type === "imagePath");
        assert.deepEqual(path.segments[0].start, path.segments.at(-1)!.end);
        layers.edge =
          '<polygon fill="#172322" points="' +
          path.segments.map((s) => s.start.join(",")).join(" ") +
          '"/>';
        continue;
      }
      if (template === 1 && ["F_Cu.gtl", "B_Cu.gbl"].includes(file)) {
        const pads = image.children.flatMap((n) =>
          n.type === "imageShape" && n.shape.type === "circle" ? [n.shape] : [],
        );
        assert.equal(pads.length, 6);
        for (const [i, pad] of pads.entries()) {
          assert.equal(pad.r, 0.9);
          assert.ok(Math.abs(pad.cx - (9 + (i % 2) * 2.54)) < 0.001);
          assert.ok(Math.abs(pad.cy - (82 - Math.floor(i / 2) * 2.54)) < 0.001);
        }
      }
      if (template === 4 && file === "B_Mask.gbs") {
        const windows = image.children.reduce(
          (area, n) =>
            area +
            (n.type === "imageShape" && n.shape.type === "rectangle"
              ? n.shape.xSize * n.shape.ySize
              : 0),
          0,
        );
        assert.ok(
          windows > 0 && Math.abs(windows - b.counts[4] * 0.04) < 0.001,
        );
      }
      if (file === "drill.drl") {
        const hits = tree.children.filter((n) => n.type === "graphic");
        assert.equal(hits.length, [1, 7, 0, 4, 0][template]);
        if (template === 1) {
          const slot = hits.find((n) => n.graphic === "slot");
          assert.ok(slot && slot.graphic === "slot");
          assert.deepEqual(slot.coordinates, {
            x0: "32.100",
            y0: "89.000",
            x: "42.900",
            y: "89.000",
          });
          const path = image.children[0];
          assert.ok(path.type === "imagePath");
          assert.equal(path.width, 3.2);
          const { start, end } = path.segments[0];
          assert.deepEqual(
            [start, end],
            [
              [32.1, 89],
              [42.9, 89],
            ],
          );
          layers.slot = `<line x1="${start[0]}" y1="${start[1]}" x2="${end[0]}" y2="${end[1]}" stroke="#edf4ef" stroke-width="${path.width}" stroke-linecap="round"/>`;
        }
      }
      if (
        file === "F_Cu.gtl" ||
        file === "F_Mask.gts" ||
        file === "F_Silkscreen.gto" ||
        file === "drill.drl"
      ) {
        const color =
          file === "drill.drl"
            ? "#edf4ef"
            : file.includes("Cu")
              ? "#354741"
              : file.includes("Mask")
                ? "#efbe65"
                : "white";
        layers[file] =
          '<g fill="' +
          color +
          '">' +
          image.children
            .map((n) => {
              if (n.type !== "imageShape") return "";
              const s = n.shape;
              if (s.type === "circle")
                return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}"/>`;
              assert.ok(s.type === "rectangle");
              return `<rect x="${s.x}" y="${s.y}" width="${s.xSize}" height="${s.ySize}"/>`;
            })
            .join("") +
          "</g>";
      }
    }
    if (template < 3)
      await sharp(
        Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 10}" height="${h * 10}" viewBox="0 0 ${w} ${h}"><g transform="translate(0 ${h}) scale(1 -1)">${layers.edge + layers["F_Cu.gtl"] + layers["F_Mask.gts"] + layers["F_Silkscreen.gto"] + layers["drill.drl"] + (layers.slot || "")}</g></svg>`,
        ),
      )
        .png()
        .toFile(dir + "/" + ["card", "badge", "coaster"][template] + ".png");
  }),
);
test("block overlapping QR and permit clear modules", () => {
  assert.throws(() =>
    archive(board({ ...initial, template: 1, corner: "Top left", qr: "test" })),
  );
  assert.doesNotThrow(() =>
    archive(board({ ...initial, qr: "https://shipatoms.com" })),
  );
});

test("overlay keepouts and measured features follow the active board", () => {
  const text = new Uint8Array(425 * 275);
  text[0] = 1;
  assert.throws(() => archive(board(initial, undefined, text)), /Move text/);
  assert.throws(
    () => archive(board({ ...initial, title: "Tiny", size: 1 })),
    /height/,
  );
  assert.throws(() => archive(board({ ...initial, mid: 1 })), /thresholds/);
  const badge = board({ ...initial, template: 1, sao: false });
  assert.equal(badge.holes.length, 1);
  assert.ok(
    badge.copper >= 0.15 && badge.silk >= 0.15 && badge.clearance >= 0.5,
  );
  const wall = board({ ...initial, template: 3, width: 200, height: 191 });
  assert.deepEqual(
    wall.holes.map((p) => [p.x, p.y, p.r]),
    [
      [6.5, 6.5, 1.6],
      [6.5, 184.5, 1.6],
      [193.5, 6.5, 1.6],
      [193.5, 184.5, 1.6],
    ],
  );
  const lamp = board({ ...initial, template: 4, sample: 3, windows: true });
  assert.ok(lamp.cells.includes(4));
  assert.ok(!lamp.cells.slice(-50 * lamp.W).some(Boolean));
});
