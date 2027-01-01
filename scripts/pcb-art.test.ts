import test from "node:test";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import {
  buildPcbArtZip,
  encodeQrMatrix,
  parseAndValidateGerber,
  parseAndValidateExcellon,
  type ToneLayer,
  type BoardShape,
} from "../lib/gerber";

test("image-to-pcb-art generates valid RS-274X Gerbers, Excellon drills and SVG inside ZIP", () => {
  const cols = 40;
  const rows = 40;
  const palette: ToneLayer[] = ["silkscreen", "gold", "copper_mask", "mask_only", "fr4_backlit"];
  const cells: ToneLayer[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push(palette[(r + c) % palette.length]);
    }
  }
  const { zip } = buildPcbArtZip({
    mode: "image",
    title: "Backlit Lamp Test",
    widthMm: 100,
    heightMm: 100,
    cols,
    rows,
    cells,
    shape: "rounded",
    maskColor: "black",
    finish: "enig",
    mountingHoles: true,
    bottomCopperPour: true,
  });

  const entries = unzipSync(zip);
  const expectedFiles = [
    "pcb-art-F_Cu.gtl",
    "pcb-art-B_Cu.gbl",
    "pcb-art-F_Mask.gts",
    "pcb-art-B_Mask.gbs",
    "pcb-art-F_Silkscreen.gto",
    "pcb-art-Edge_Cuts.gm1",
    "pcb-art.drl",
    "pcb-art-preview.svg",
    "README.txt",
  ];
  for (const name of expectedFiles) {
    assert.ok(entries[name], "Missing file in ZIP: " + name);
  }

  for (const gerberName of expectedFiles.slice(0, 6)) {
    const res = parseAndValidateGerber(strFromU8(entries[gerberName]));
    assert.equal(res.valid, true, gerberName + " errors: " + res.errors.join("; "));
    assert.ok(res.bounds, gerberName + " should have geometry");
    assert.ok(res.bounds.minX >= -0.5 && res.bounds.maxX <= 100.5, gerberName + " X bounds out of range");
    assert.ok(res.bounds.minY >= -0.5 && res.bounds.maxY <= 100.5, gerberName + " Y bounds out of range");
  }

  const drill = parseAndValidateExcellon(strFromU8(entries["pcb-art.drl"]));
  assert.equal(drill.valid, true, "Drill errors: " + drill.errors.join("; "));
  assert.equal(drill.holeCount, 4);

  const svg = strFromU8(entries["pcb-art-preview.svg"]);
  assert.match(svg, /^<svg /);
  assert.match(svg, /<\/svg>$/);
});

test("business card builder generates valid Gerbers for all shapes with scannable QR matrix", () => {
  const qr = encodeQrMatrix("https://shipatoms.com/tools/pcb-art");
  assert.ok(qr.length >= 25 && qr.length === qr[0].length);
  // Top-left finder pattern check (7x7 outer ring)
  assert.equal(qr[0][0], true);
  assert.equal(qr[0][6], true);
  assert.equal(qr[6][0], true);
  assert.equal(qr[3][3], true);

  const shapes: BoardShape[] = ["standard", "rounded", "synth", "controller", "hex"];
  for (const shape of shapes) {
    const { zip } = buildPcbArtZip({
      mode: "card",
      name: "Sameer Sontakey",
      title: "Vibe Manufacturing",
      links: "shipatoms.com\n@claw_empire",
      qrUrl: "https://shipatoms.com/guides/pcb-art",
      widthMm: 85,
      heightMm: 55,
      shape,
      maskColor: "black",
      finish: "enig",
      lanyardHole: true,
    });
    const entries = unzipSync(zip);
    for (const g of ["pcb-art-F_Cu.gtl", "pcb-art-F_Mask.gts", "pcb-art-F_Silkscreen.gto", "pcb-art-Edge_Cuts.gm1"]) {
      const v = parseAndValidateGerber(strFromU8(entries[g]));
      assert.equal(v.valid, true, shape + " " + g + ": " + v.errors.join("; "));
    }
    const drill = parseAndValidateExcellon(strFromU8(entries["pcb-art.drl"]));
    assert.equal(drill.valid, true);
    assert.equal(drill.holeCount, 1);
  }
});
