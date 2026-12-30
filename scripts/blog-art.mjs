import { screen, plate } from "./letterpress.mjs";
// Draw each technical plate in orthographic projection, then screen it with a phosphor dot mask.
import sharp from "sharp";
import fs from "node:fs";
const meta = JSON.parse(fs.readFileSync("lib/blog/meta.json"));
const width = 1200,
  height = 630,
  raw = { width, height, channels: 3 };
for (const { id, slug } of meta) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(id)) continue;
  let art = "",
    angle = 0.61,
    scale = 1,
    cy = 320;
  const point = ([x, y, z]) => [
    600 + scale * (x * Math.cos(angle) - y * Math.sin(angle)),
    cy +
      scale * ((x * Math.sin(angle) + y * Math.cos(angle)) * 0.52 - z * 0.854),
  ];
  const tone = (v) => (v === "none" ? v : "rgb(" + [v, v, v].join(",") + ")");
  function draw(path, fill = "none", stroke = 220, w = 4, close = true) {
    art +=
      '<path d="M' +
      path.map((p) => point(p).join(",")).join(" ") +
      (close ? "Z" : "") +
      '" fill="' +
      tone(fill) +
      '" stroke="' +
      tone(stroke) +
      '" stroke-width="' +
      w +
      '" stroke-linejoin="round" stroke-linecap="round"/>';
  }
  const line = (v, w, ...points) => draw(points, "none", v, w, false);
  function box(x, y, z, w, d, h, t = 64) {
    const a = x + w,
      b = y + d,
      c = z + h;
    draw(
      [
        [a, y, z],
        [a, b, z],
        [a, b, c],
        [a, y, c],
      ],
      t * 0.77,
      165,
      3,
    );
    draw(
      [
        [x, b, z],
        [a, b, z],
        [a, b, c],
        [x, b, c],
      ],
      t * 0.38,
      135,
      3,
    );
    draw(
      [
        [x, y, c],
        [a, y, c],
        [a, b, c],
        [x, b, c],
      ],
      t,
      243,
      4,
    );
  }
  function ring(x, y, z, r, v = 245, fill = 8, w = 6) {
    const p = point([x, y, z]);
    art +=
      '<ellipse cx="' +
      p[0] +
      '" cy="' +
      p[1] +
      '" rx="' +
      scale * r +
      '" ry="' +
      scale * r * 0.52 +
      '" stroke="' +
      tone(v) +
      '" stroke-width="' +
      w +
      '" fill="' +
      tone(fill) +
      '"/>';
  }
  function post(x, y, z, h, r = 24) {
    for (let a = 0; a < h; a += 4)
      ring(x, y, z + a, r, 106 + (a / h) * 65, 16, 3);
    ring(x, y, z + h, r, 245, 137, 5);
    ring(x, y, z + h, r * 0.48, 220, 4, 3);
  }
  function pcb(z, w = 590, d = 330) {
    box(-w / 2, -d / 2, z - 13, w, d, 13, 33);
    for (const x of [-1, 1])
      for (const y of [-1, 1]) ring(x * (w / 2 - 24), y * (d / 2 - 24), z, 12);
  }
  function ic(x, y, z, r = 86) {
    for (let i = -r + 9; i < r; i += 13)
      for (const sign of [-1, 1]) {
        line(
          220,
          6,
          [x + i, y + sign * (r + 18), z],
          [x + i, y + sign * r, z + 9],
        );
        line(
          220,
          6,
          [x + sign * (r + 18), y + i, z],
          [x + sign * r, y + i, z + 9],
        );
      }
    box(x - r, y - r, z, r * 2, r * 2, 23, 49);
    ring(x - r * 0.7, y + r * 0.7, z + 23, 6, 220, 220, 2);
  }
  function traces(z, v = 201) {
    for (const k of [-1, 1])
      for (let j = -4; j <= 4; j++) {
        const x = k * 252,
          y = j * 27;
        line(
          v,
          4,
          [0, j * 14, z],
          [k * (128 - Math.abs(j) * 6), j * 14, z],
          [k * (128 + Math.abs(j) * 7), y, z],
          [x, y, z],
        );
        ring(x, y, z, 7, v, 7, 4);
      }
  }
  function walls(z, h) {
    box(-273, -157, z, 546, 314, 16, 46);
    box(-273, -157, z, 546, 17, h);
    box(-273, -140, z, 17, 280, h);
    for (const x of [-220, 220])
      for (const y of [-103, 103]) post(x, y, z + 17, h * 0.72);
    box(256, -140, z, 17, 280, h);
    box(-273, 140, z, 546, 17, h * 0.36);
    box(-273, 140, z + h * 0.36, 192, 17, h * 0.64);
    box(18, 140, z + h * 0.36, 255, 17, h * 0.64);
  }
  switch (id) {
    case "benchmarks":
      angle = 0.38;
      box(-230, -140, -155, 460, 280, 22, 64);
      for (const x of [-195, 195])
        for (const y of [-105, 105]) {
          box(x - 8, y - 8, -133, 16, 16, 120, 145);
          line(180, 3, [x, y, -13], [x, y, 154]);
        }
      box(-210, -120, -12, 420, 240, 14, 44);
      ic(-70, 0, 2, 62);
      box(95, -45, 2, 115, 90, 36, 146);
      box(-230, -140, 154, 460, 280, 18, 90);
      break;
    case "proof": {
      angle = 0.46;
      scale = 1.15;
      // Sliding caliper around a capped pen.
      box(-320, -70, 0, 698, 52, 17, 100);
      for (let i = 0; i < 48; i++)
        line(
          242,
          3,
          [-108 + i * 10, -70, 18],
          [-108 + i * 10, i % 5 ? -56 : -39, 18],
        );
      for (const [x, direction] of [
        [-234, 1],
        [-134, -1],
      ]) {
        draw(
          [
            [x, -57, 18],
            [x, 187, 18],
            [x - direction * 26, 142, 18],
            [x - direction * 55, -54, 18],
          ],
          103,
          255,
          5,
        );
        draw(
          [
            [x, -66, 18],
            [x, -185, 18],
            [x - direction * 42, -127, 18],
            [x - direction * 42, -66, 18],
          ],
          82,
        );
      }
      box(-145, -98, 20, 167, 110, 37, 76);
      box(-118, -81, 57, 111, 72, 8, 15);
      for (let i = -139; i < 18; i += 12)
        line(228, 3, [i, 13, 25], [i, 13, 52]);
      box(-234, 64, 22, 100, 118, 53, 124);
      box(-224, 182, 22, 80, 182, 53, 45);
      box(-224, 199, 75, 80, 10, 4, 185);
      box(-199, 81, 75, 30, 135, 12, 180);
      break;
    }
    case "deck":
      box(-245,-150,-22,490,300,44);
      box(-198,-130,22,396,128,8,25);
      for(let i=0;i<4;i++) for(let j=0;j<12;j++)
        box(-210+j*35,16+i*30,22,29,24,10,115);
      break;
    case "practice":
    case "demand":
      angle = 0.32;
      scale = 0.94;
      for (let n = 3; n <= 5; n++) {
        const y = (n - 4) * 238 - 96;
        box(-286, y, -40, 572, 192, 10, 30);
        box(-286, y, -30, 572, 12, 68, 85);
        for (let i = 0; i <= n; i++)
          box(-286 + (i * 560) / n, y + 12, -30, 12, 168, 68, 109);
        box(-286, y + 180, -30, 572, 12, 68, 60);
      }
      break;
    case "repair":
      angle = 0.47;
      box(-307, -95, -157, 614, 190, 27, 48);
      box(-307, 47, -130, 614, 40, 24, 90);
      for (const x of [-215, 215]) line(146, 3, [x, 64, -104], [x, 64, 142]);
      box(-254, -95, -36, 508, 26, 38, 116);
      for (const x of [-254, 228]) box(x, -69, -36, 26, 150, 38, 72);
      box(-254, 81, -36, 508, 26, 38, 110);
      box(-237, -81, 123, 474, 172, 5, 162);
      for (const y of [-31, 2, 35])
        line(25, 10, [-190, y, 130], [y === 35 ? 55 : 170, y, 130]);
      break;
    case "release":
      angle = 0.54;
      scale = 1;
      pcb(-129, 516, 292);
      for (const x of [-1, 1])
        for (const y of [-1, 1]) {
          ring(x * 97, y * 64, -129, 16);
          line(
            196,
            5,
            [x * 97, y * 64, -113],
            [x * 97, y * 64, 1],
            [x * 66, y * 64, 1],
          );
          line(
            225,
            6,
            [x * 114, y * 64, -128],
            [x * 145, y * 64, -128],
            [x * 180, y * 33, -128],
            [x * 241, y * 33, -128],
          );
        }
      box(-76, -76, -4, 152, 152, 64, 44);
      box(-78, -78, 60, 156, 156, 10, 134);
      for (const x of [-57, 57]) for (const y of [-57, 57]) ring(x, y, 70, 9);
      post(0, 0, 71, 53, 42);
      ring(0, 0, 125, 36, 190, 110);
      line(230, 4, [0, 0, 127], [0, 0, 185]);
      box(-112, -112, 187, 224, 224, 48, 72);
      ring(0, 0, 236, 64, 240, 86);
      break;
    case "device":
      angle = 0.35;
      scale = 1.08;
      box(-320, -124, -163, 640, 248, 326, 60);
      for (const x of [-204, 0, 204])
        for (const z of [-102, 0, 102]) {
          const lit = x === 0 && z === 0;
          box(x - 98, 124, z - 47, 196, 18, 94, lit ? 143 : 46);
          box(x - 60, 143, z - 6, 90, 29, 19, 110);
          if (lit) {
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 4)
              line(
                255,
                5,
                ...[23, 37].map((r) => [
                  x + 62 + Math.cos(a) * r,
                  147,
                  z + Math.sin(a) * r,
                ]),
              );
            box(x + 49, 143, z - 12, 26, 12, 26, 250);
          } else box(x + 53, 143, z - 8, 18, 7, 18, 30);
        }
      break;
    case "idea":
      scale = 0.92;
      walls(-160, 78);
      pcb(10, 489, 265);
      ic(0, 0, 10, 60);
      for (let i = -6; i <= 6; i++)
        for (const s of [-1, 1]) ring(i * 27, 100 * s, 10, 6);
      box(-275, -157, 136, 550, 314, 22, 55);
      for (let x = -100; x < 120; x += 26)
        line(9, 10, [x, -74, 158], [x, 74, 158]);
      break;
    case "first":
      scale = 1.17;
      pcb(0, 594, 275);
      for (let i = -9; i <= 9; i++)
        for (const s of [-1, 1]) ring(i * 28, 111 * s, 0, 9, 231, 2, 5);
      for (const x of [-202, -140, -73])
        for (let y = -72; y <= 72; y += 35) box(x, y, 1, 32, 20, 12, 144);
      box(-318, -52, 0, 104, 104, 36, 131);
      ic(-130, 0, 9, 40);
      box(-8, -92, 0, 309, 184, 7, 51);
      box(0, -86, 7, 198, 172, 32, 114);
      for (let i = 0; i < 6; i++)
        line(
          242,
          6,
          [225, i * 25 - 68, 7],
          [285, i * 25 - 68, 7],
          [285, i * 25 - 56, 7],
          [225, i * 25 - 56, 7],
          [225, i * 25 - 43, 7],
        );
      break;
    case "home":
      angle = 0.47;
      cy = 396;
      box(-250, -114, -58, 500, 226, 28, 55);
      box(-55, -30, -48, 110, 60, 77);
      box(-281, -26, 0, 562, 52, 294, 58);
      draw(
        [
          [-251, 27, 28],
          [251, 27, 28],
          [251, 27, 264],
          [-251, 27, 264],
        ],
        9,
        213,
      );
      line(
        250,
        7,
        [-210, 28, 140],
        [-173, 28, 140],
        [-173, 28, 195],
        [-115, 28, 195],
        [-115, 28, 81],
        [-46, 28, 81],
        [-46, 28, 140],
        [7, 28, 140],
      );
      for (const r of [32, 64, 96])
        line(
          245,
          10,
          ...Array.from({ length: 31 }, (_, i) => [
            131 + Math.sin(i / 15 - 1) * r,
            28,
            102 + Math.cos(i / 15 - 1) * r,
          ]),
        );
      break;
    case "ai":
      scale = 1.13;
      pcb(0);
      traces(0);
      for (let i = -3; i <= 3; i++)
        for (const s of [-1, 1])
          line(180, 6, [i * 19, s * 87, 0], [i * 19, s * 147, 0]);
      ic(0, 0, 0, 89);
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          box(
            i * 20 - 7,
            j * 20 - 7,
            23,
            13,
            13,
            4,
            Math.abs(i) + Math.abs(j) > 2 ? 87 : 212,
          );
      break;
    case "fixture":
      angle = 0.36;
      scale = 1.2;
      pcb(0, 543, 312);
      for (const s of [1, -1]) box(s * 205 - 33, -124, 0, 66, 248, 42, 63);
      for (const i of [-3, -1, 1, 3]) {
        const y = i * 30;
        for (const s of [-1, 1]) post(s * 205, y, 42, 28, 15);
        const b = Math.abs(i) === 1 ? -y : y;
        line(
          i === 1 ? 130 : 251,
          9,
          [-171, y, 0],
          [-45, y, 0],
          [45, b, 0],
          [171, b, 0],
        );
        ring(-135, y, 0, 9);
        ring(135, b, 0, 9);
      }
      break;
    case "order":
      scale = 0.94;
      for (const z of [-143, -50, 43, 136]) {
        pcb(z);
        traces(z, 165);
        if (z > 100) ic(0, 0, z, 55);
      }
      break;
    case "cad":
      angle = 0.49;
      cy = 363;
      scale = 1.11;
      box(-261, -144, -54, 522, 288, 54, 86);
      for (const x of [-201, 201])
        for (const y of [-86, 86]) ring(x, y, 0, 23, 255, 10, 7);
      for (const x of [-130, 75]) box(x, -144, 0, 55, 288, 160, 124);
      for (const x of [-75, 75]) line(154, 2, [x, 144, 161], [x, 226, 242]);
      line(253, 4, [-75, 201, 218], [75, 201, 218]);
      break;
    case "print":
      cy = 356;
      for (let i = -90; i < 0; i += 10) box(-206, -132, i, 412, 264, 9, 36);
      for (let j = 0; j < 6; j++)
        draw(
          [
            [-196 + j * 9, -122 + j * 9, 0],
            [196 - j * 9, -122 + j * 9, 0],
            [196 - j * 9, 122 - j * 9, 0],
            [-196 + j * 9, 122 - j * 9, 0],
          ],
          "none",
          180,
          4,
        );
      line(251, 6, [-140, 66, 0], [0, 66, 0], [0, 0, 0], [0, 0, 39]);
      for (let z = 28; z <= 136; z += 4) ring(0, 0, z, z * 0.65, 155, 28, 4);
      box(-114, -85, 136, 228, 170, 80, 81);
      post(0, 0, 216, 60, 58);
      break;
    case "shell":
      angle = 0.53;
      scale = 1.16;
      cy = 322;
      walls(-94, 172);
      break;
    case "agent":
      angle = 0.26;
      scale = 1.06;
      for (const y of [-240, 0, 240]) {
        line(214, 7, [-203, 0, 0], [-102, 0, 0], [55, y, 0], [212, y, 0]);
        box(110, y - 81, -8, 185, 162, 26, 38);
        ic(202, y, 18, 47);
      }
      box(-315, -132, -12, 253, 264, 32, 39);
      ic(-189, 0, 20, 89);
      break;
  }
  const svg =
    '<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="black"/>' +
    art +
    "</svg>";
  const src = await sharp(Buffer.from(svg)).greyscale().raw().toBuffer();
  const pix = await screen(src, width, height);
  for (const size of [480, 800])
    await sharp(pix, { raw })
      .resize(size)
      .webp({ quality: 82 })
      .toFile("public/blog/" + slug + "-" + size + ".webp");
  await plate("public/blog/" + slug, pix, width, height);
}
