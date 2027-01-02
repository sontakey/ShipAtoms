// Original engraving plates. Draw once on the same 0.20 mm grid as the CAM
// writer. Vary brightness within a layer so moving a cutoff reveals fine detail.
import type { Design, Point } from "./design";
import { landmarkPlate } from "./landmarks";

const tau = Math.PI * 2;
const copper = 178,
  silk = 246,
  shade = 86;
type Plate = ReturnType<typeof plate>;

function plate(W: number, H: number, scale: number) {
  const image = new Uint8Array(W * H);
  const k = scale / 100,
    ox = (W - 1) / 2,
    oy = (H - 1) / 2;
  const x = (n: number) => ox + n * k,
    y = (n: number) => oy + n * k;
  function span(row: number, a: number, b: number, tone: number) {
    if (row < 0 || row >= H || b < 0 || a >= W) return;
    image.fill(
      tone,
      row * W + Math.max(0, Math.ceil(a)),
      row * W + Math.min(W, Math.floor(b) + 1),
    );
  }
  function dot(cx: number, cy: number, r: number, tone = copper) {
    const u = x(cx),
      v = y(cy),
      radius = Math.max(0.71, r * k);
    for (let i = Math.ceil(v - radius); i <= v + radius; i++) {
      const dx = Math.sqrt(Math.max(0, radius * radius - (i - v) ** 2));
      span(i, u - dx, u + dx, tone);
    }
  }
  function line(points: Point[], tone = copper, width = 1.6) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        dx = points[i][0] - a,
        dy = points[i][1] - b;
      const count =
        Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * k * 1.4) || 1;
      for (let j = 0; j <= count; j++)
        dot(a + (dx * j) / count, b + (dy * j) / count, width / 2, tone);
    }
  }
  function poly(points: Point[], tone = copper) {
    const p = points.map(([a, b]) => [x(a), y(b)]);
    const ys = p.map((v) => v[1]);
    const end = Math.min(H - 1, Math.max(...ys));
    for (let j = Math.max(0, Math.ceil(Math.min(...ys))); j <= end; j++) {
      const xx: number[] = [];
      for (let a = 0, b = p.length - 1; a < p.length; b = a++) {
        const [x1, y1] = p[a],
          [x2, y2] = p[b];
        if (y1 > j !== y2 > j) xx.push(x1 + ((j - y1) * (x2 - x1)) / (y2 - y1));
      }
      xx.sort((a, b) => a - b);
      for (let i = 1; i < xx.length; i += 2) span(j, xx[i - 1], xx[i], tone);
    }
  }
  function path(n: number, at: (t: number) => Point) {
    return Array.from({ length: n + 1 }, (_, i) => at(i / n));
  }
  function arc(
    cx: number,
    cy: number,
    r: number,
    tone = copper,
    width = 1.8,
    start = 0,
    end = tau,
  ) {
    line(
      path(Math.max(12, Math.ceil((r * Math.abs(end - start)) / 3)), (t) => [
        cx + r * Math.cos(start + (end - start) * t),
        cy + r * Math.sin(start + (end - start) * t),
      ]),
      tone,
      width,
    );
  }
  function star(x: number, y: number, r: number, tone = silk) {
    poly(
      path(8, (t) => {
        const a = t * tau,
          rad = Math.round(8 * t) % 2 ? r * 0.27 : r;
        return [x + Math.cos(a) * rad, y + Math.sin(a) * rad * 1.28];
      }),
      tone,
    );
  }
  let seed = 671;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function stars(w: number, h: number, cy: number, count: number) {
    for (let i = 0; i < count; i++) {
      const x = (random() - 0.5) * w,
        y = (random() - 0.5) * h + cy;
      if (i % 13 === 0) star(x, y, 3 + random() * 4);
      else dot(x, y, 0.6 + random() ** 3 * 1.5, i % 2 ? silk : 195);
    }
  }
  function pin(x: number, y: number, r: number) {
    dot(x, y, r + 1.6, 0);
    dot(x, y, r, copper);
    dot(x, y, r * 0.45, 0);
  }
  return { image, dot, line, poly, path, arc, star, stars, pin, random };
}

// The mountain's two flanks have different hatch directions. The foreground
// is a negative silhouette cut out of the reflections on the lake.
function afterglow(p: Plate) {
  const { dot, line, poly, path, arc, star, stars, pin, random } = p;
  stars(393, 104, -67, 58);
  const cx = 47,
    cy = -42;
  for (let i = 0; i <= 56; i++) {
    const a = Math.PI * (1 + i / 56),
      end = 72 + (i % 2 ? 1 : 7) + random() * 6;
    const ray = (r: number): Point => [
      cx + r * Math.cos(a),
      cy + r * Math.sin(a),
    ];
    line(
      [ray(55), ray(end)],
      i % 4 === 0 ? silk : 153,
      i % 4 === 0 ? 1.5 : 1.1,
    );
  }
  arc(cx, cy, 51, 202, 1.8);
  dot(cx, cy, 46);
  for (let i = 0; i < 10; i++)
    line(
      [
        [-2, -47 + i * 5],
        [96, -47 + i * 5],
      ],
      0,
      1.75 + i * 0.2,
    );
  for (let i = 0; i < 7; i++) {
    const y = -64 + i * 6,
      x = -160 + i * 8;
    line(
      [
        [x, y],
        [x + 30 + random() * 28, y],
      ],
      shade,
      2.2,
    );
  }
  star(-104, -86, 8);
  star(145, -95, 5);
  function ridge(peaks: Point[], color: number, base: number) {
    const top: Point[] = [];
    for (let n = 1; n < peaks.length; n++) {
      const [x, y] = peaks[n - 1],
        [xx, yy] = peaks[n];
      const count = Math.ceil((xx - x) / 3);
      for (let j = 0; j < count; j++) {
        const t = j / count;
        top.push([
          x + (xx - x) * t,
          y + (yy - y) * t + (j ? (random() - 0.5) * 6 : 0),
        ]);
      }
    }
    top.push(peaks.at(-1)!);
    poly([...top, [220, base], [-220, base]], color);
    return top;
  }
  const far = ridge(
    [
      [-220, -40],
      [-179, -58],
      [-137, -34],
      [-94, -48],
      [-40, -14],
      [11, -25],
      [52, -3],
      [98, -38],
      [110, -32],
      [139, -57],
      [179, -37],
      [220, -51],
    ],
    shade,
    47,
  );
  line(far, 154, 1.55);
  for (let i = 2; i < far.length; i += 2) {
    const [x, y] = far[i];
    line(
      [
        [x, y + 2],
        [x - 7, y + 13],
        [x - 18, y + 19 + random() * 16],
      ],
      i % 4 ? 102 : 0,
      1.35,
    );
  }
  const peaks: Point[] = [
    [-220, -12],
    [-180, 5],
    [-153, -13],
    [-130, -5],
    [-98, -31],
    [-87, -29],
    [-54, -67],
    [-34, -49],
    [-26, -49],
    [6, -16],
    [21, -13],
    [54, 9],
    [91, -5],
    [123, -29],
    [162, 1],
    [185, -14],
    [220, -2],
  ];
  const near = ridge(peaks, 0, 48);
  line(near, 202, 2.6);
  for (let i = 1; i < near.length - 1; i++) {
    const [x, y] = near[i],
      [nx, ny] = near[i + 1];
    const lit = ny < y || (x > -101 && x < -54);
    const l = Math.min(37 - y, 9 + random() * (lit ? 42 : 26));
    const v = lit ? -1 : 1;
    poly(
      [
        [x, y],
        [nx, ny],
        [x + v * l * 0.34, y + l * 0.58],
        [x + v * l * 0.65, y + l],
        [x + v * l * 0.16, y + l * 0.46],
      ],
      lit ? (i % 3 ? copper : silk) : i % 4 ? shade : 160,
    );
  }
  poly(
    [
      [-54, -67],
      [-69, -42],
      [-64, -44],
      [-80, -24],
      [-66, -33],
      [-62, -30],
      [-54, -49],
      [-48, -40],
      [-37, -34],
    ],
    silk,
  );
  for (let j = 0; j < 3; j++) {
    const t = ridge(
      [
        [-220, 8 + j * 11],
        [-149, 25 + j * 6],
        [-90, 10 + j * 9],
        [-35, 29 + j * 6],
        [17, 12 + j * 12],
        [70, 24 + j * 8],
        [128, 9 + j * 10],
        [220, 17 + j * 8],
      ],
      j % 2 ? 0 : shade,
      47,
    );
    line(t, j === 1 ? 154 : 108, 1.6);
  }
  for (let i = 0; i < 130; i++) {
    const y = 46 + random() * 80,
      x = random() * 400 - 200;
    line(
      [
        [x, y],
        [x + 3 + random() * 34, y],
      ],
      i % 4 ? shade : 156,
      1.4,
    );
  }
  for (let j = 0; j < 19; j++) {
    const r = (1 - j / 24) * (7 + random() * 39),
      y = 45 + j * 4;
    line(
      [
        [cx - r - 7 * random(), y],
        [cx + r + random() * 10, y],
      ],
      j % 5 ? 201 : silk,
      1 + random() * 1.4,
    );
  }
  for (const sign of [-1, 1]) {
    const bank = path(42, (t) => [
      sign * (214 - t * 148),
      9 + 76 * t + (random() - 0.5) * 6,
    ]);
    poly([...bank, [sign * 22, 135], [sign * 220, 135]], 0);
    for (let j = 0; j < bank.length; j++) {
      const [x, y] = bank[j],
        h = (1 - j / 54) * (16 + random() * 43);
      fir(p, x, y + 5, h, 0);
      if (j % 4 === 0) fir(p, x, y + 22, h * 0.95, shade);
    }
    for (const t of [0, 1, 2]) {
      const x = sign * (196 - t * 5),
        y = 120 - t * 5;
      line(
        [
          [x, -83 + t * 11],
          [x, -110 + t * 5],
          [x - sign * 10, -y],
          [x - sign * (49 - t * 9), -y],
        ],
        t === 0 ? copper : shade,
        1.5,
      );
      line(
        [
          [x, 70 + t * 10],
          [x, y - 11],
          [x - sign * 11, y],
          [x - sign * (60 - t * 12), y],
        ],
        t === 0 ? copper : shade,
        1.6,
      );
    }
    pin(sign * 196, -83, 3.6);
    pin(sign * 136, 120, 3.5);
    pin(sign * 196, 70, 3.6);
    pin(sign * 147, -120, 3.5);
  }
  line(
    [
      [-135, 120],
      [-67, 120],
      [-58, 111],
      [-25, 111],
    ],
    copper,
  );
  line(
    [
      [135, 120],
      [93, 120],
      [84, 111],
      [74, 111],
    ],
    copper,
  );
  star(-14, 111, 5.5);
}

function fir(
  { poly, line, random }: Plate,
  x: number,
  y: number,
  h: number,
  color: number,
) {
  line(
    [
      [x, y - h],
      [x, y],
    ],
    color,
    Math.min(3, h * 0.034),
  );
  for (let i = 0; i < 8; i++) {
    const top = y - h + h * i * 0.092,
      w = h * (0.04 + i * 0.02);
    poly(
      [
        [x, top],
        [x + w, top + h * 0.24],
        [x, top + h * (0.16 + random() * 0.05)],
        [x - w, top + h * 0.24],
      ],
      color,
    );
  }
}

// Paired moth wings, with a cutout around the badge's plated header.
function luna(p: Plate) {
  const { dot, line, poly, path, arc, star, stars, pin } = p;
  stars(337, 400, 5, 116);
  arc(0, 16, 148, shade, 2.5);
  arc(0, 16, 155, 150, 1.8);
  for (let i = 0; i < 72; i++) {
    const a = (i * tau) / 72;
    dot(
      162 * Math.cos(a),
      16 + 162 * Math.sin(a),
      i % 3 ? 1.2 : 2.5,
      i % 3 ? shade : copper,
    );
  }
  dot(0, -104, 33, copper);
  dot(11, -115, 30, 0);
  star(9, -108, 9);
  star(-35, -148, 6);
  star(29, -151, 4);
  for (const s of [-1, 1]) {
    const mirror = (points: Point[]) =>
      points.map(([x, y]): Point => [x * s, y]);
    const top: Point[] = [
      [9, 0],
      [20, -18],
      [46, -40],
      [73, -56],
      [105, -67],
      [146, -75],
      [158, -72],
      [150, -37],
      [144, -23],
      [133, -8],
      [132, 2],
      [120, 14],
      [110, 14],
      [103, 23],
      [74, 24],
      [43, 17],
      [12, 9],
      [9, 0],
    ];
    const bottom: Point[] = [
      [12, 9],
      [46, 13],
      [102, 21],
      [117, 37],
      [119, 56],
      [112, 69],
      [95, 76],
      [80, 74],
      [66, 86],
      [55, 90],
      [47, 119],
      [50, 137],
      [33, 122],
      [23, 88],
      [14, 58],
      [12, 9],
    ];
    for (const wing of [bottom, top]) {
      poly(mirror(wing), 0);
      line(mirror(wing), copper, 5);
    }
    for (let j = 0; j < 10; j++) {
      const x = 133 - j * 5,
        y = -64 + j * 8.2;
      const path1 = path(28, (t) => [
        14 + (x - 14) * t,
        3 + (y - 3) * t - 58 * t * (1 - t) * (1 - j / 8),
      ]);
      const path2 = path(28, (t) => [
        14 + (x - 14) * t,
        3 +
          (y - 3) * t -
          58 * t * (1 - t) * (1 - j / 8) +
          Math.sin(t * Math.PI) * 5.1,
      ]);
      poly(
        mirror([...path1, ...path2.reverse()]),
        j % 3 === 0 ? copper : shade,
      );
      line(mirror(path1), j % 3 === 0 ? 205 : 149, 1.45);
      dot(s * (x + 9), y, 2.5 + j * 0.12, j % 2 ? silk : copper);
    }
    for (let j = 0; j < 11; j++) {
      const a = (j + 1) * 0.124;
      line(
        mirror(
          path(36, (t) => [
            15 + t * Math.cos(a) * 85 + 6 * Math.sin(t * 3),
            14 + t * Math.sin(a) * (j > 8 ? 84 : 59),
          ]),
        ),
        j % 2 ? shade : copper,
        j % 2 ? 4 : 2,
      );
    }
    for (const [x, y, r] of [
      [86, -23, 15],
      [68, 44, 18],
    ]) {
      dot(s * x, y, r + 5, 0);
      arc(s * x, y, r, 189, 3);
      dot(s * x, y, r - 4, shade);
      star(s * x, y, r * 0.62, silk);
    }
    for (let j = 0; j < 6; j++)
      dot(
        s * (100 - j * 9),
        60 + Math.sin(j * 0.77) * 9,
        2.6,
        j % 3 ? silk : copper,
      );
    line(
      mirror([
        [5, -10],
        [15, -42],
        [33, -58],
        [42, -61],
      ]),
      183,
      2,
    );
    pin(42 * s, -61, 4);
    line(
      mirror([
        [3, 57],
        [10, 79],
        [10, 125],
        [0, 146],
      ]),
      copper,
      2.6,
    );
    for (const offset of [0, 7]) {
      const u = 170 - offset;
      line(
        mirror([
          [u, -38],
          [u, -84],
          [138 - offset, -116],
          [138 - offset, -150],
          [108 - offset, -180],
          [79, -180],
        ]),
        shade,
        2.6,
      );
      line(
        mirror([
          [u, 46],
          [u, 151],
          [134 - offset, 187],
          [56, 187],
          [44, 199],
          [27, 199],
        ]),
        offset ? shade : copper,
        2.2,
      );
    }
    pin(s * 170, 46, 5);
    pin(s * 27, 199, 4);
    pin(s * 79, -180, 4);
  }
  dot(0, -10, 11, copper);
  dot(0, -12, 6, silk);
  for (let i = 0; i < 9; i++)
    dot(0, 6 + i * 8, 9 - i * 0.76, i % 2 ? 158 : 207);
  star(0, 153, 14);
  arc(0, 199, 11, copper, 2);
  dot(0, 199, 5, silk);
}

function helios(p: Plate) {
  const { dot, line, poly, path, arc, star } = p;
  const radial = (a: number, r: number): Point => [
    Math.cos(a) * r,
    Math.sin(a) * r,
  ];
  [48, 54, 61, 73, 145, 149, 187, 193, 216].forEach((r, i) =>
    arc(0, 0, r, i % 3 ? copper : shade, i === 7 ? 3 : 1.7),
  );
  for (let i = 0; i < 120; i++) {
    const a = (i * tau) / 120;
    line(
      [radial(a, 197), radial(a, i % 5 ? 202 : 211)],
      i % 5 ? shade : silk,
      i % 5 ? 1.6 : 2.8,
    );
    if (i % 5) dot(...radial(a, 210), 1.6, copper);
    line([radial(a, 63), radial(a, 69)], i % 2 ? shade : copper, 1.6);
    if (i % 2) line([radial(a, 150), radial(a, 182)], shade, 2.1);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16;
    const leaf = (r: number, b: number) =>
      path(64, (t) => {
        const radius = 76 + (r - 76) * (0.5 - 0.5 * Math.cos(t * tau));
        return radial(a + b * Math.sin(t * tau), radius);
      });
    const r = i % 2 ? 129 : 177;
    poly(leaf(r, 0.139), 0);
    line(leaf(r, 0.139), copper, 2.6);
    line(leaf(r - 10, 0.094), i % 2 ? shade : copper, 2.2);
    poly(leaf(r - 20, 0.052), i % 2 ? copper : shade);
    line([radial(a, 77), radial(a, r - 20)], copper, 1.8);
    if (i % 2) {
      const [x, y] = radial(a, 161);
      dot(x, y, 16, 0);
      arc(x, y, 12);
      star(x, y, 7.8);
    }
    dot(...radial(a + 0.196, 137), 4.2, silk);
    arc(...radial(a + 0.196, 137), 8.1, copper, 1.8);
    poly(
      [
        radial(a + 0.196, 80),
        radial(a + 0.147, 115),
        radial(a + 0.196, 129),
        radial(a + 0.245, 115),
      ],
      i % 2 ? 178 : shade,
    );
  }
  dot(0, 0, 45, copper);
  for (let j = 0; j < 12; j++) {
    const y = (j - 5.5) * 6.6,
      x = Math.sqrt(43 ** 2 - y * y);
    line(
      [
        [-x, y],
        [x, y],
      ],
      0,
      1.7,
    );
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    poly(
      [
        radial(a - 0.57, 14),
        radial(a, i % 2 ? 24 : 39),
        radial(a + 0.57, 14),
        [0, 0],
      ],
      0,
    );
  }
  star(0, 0, 20, silk);
}

// Two fish in an eddy. Each scale follows the tangent of its spine.
function current(p: Plate) {
  const { line, poly, arc, path, dot, pin, random } = p;
  for (let j = 0; j < 38; j++) {
    const r = 41 + j * 9;
    line(
      path(250, (t) => [
        Math.cos(t * tau) * r + Math.sin(t * tau * 4 + j * 0.08) * 18,
        Math.sin(t * tau) * r + Math.cos(t * tau * 5 + j * 0.1) * 11,
      ]),
      j % 6 === 1 ? 158 : shade,
      j % 6 === 1 ? 2.2 : 3,
    );
  }
  for (const sign of [-1, 1]) {
    const xy = (a: number, b: number): Point => [sign * a, sign * b];
    const spine = (t: number, n: number): Point => {
      const a = 3.39 + t * 2.62,
        r = 166 + 44 * Math.sin(t * 3.17) + n;
      return xy(r * Math.cos(a), r * Math.sin(a));
    };
    const width = (t: number) =>
      18 + 46 * Math.sin(t * Math.PI) ** 0.72 - 12 * t;
    for (const f of [-1, 1]) {
      const tail = path(55, (t) =>
        spine(0.87 + 0.36 * t, f * (6 + t * 67 + Math.sin(t * Math.PI) * 11)),
      );
      const inner = path(55, (t) =>
        spine(0.87 + 0.36 * t, f * (7 + t * 67 - Math.sin(t * Math.PI) * 29)),
      );
      poly([...tail, ...inner.reverse()], copper);
      for (let j = 0; j < 5; j++)
        line(
          path(45, (t) =>
            spine(
              0.87 + 0.36 * t,
              f * (7 + t * 67 + Math.sin(t * Math.PI) * (9 - j * 8)),
            ),
          ),
          0,
          2.4,
        );
      const fin = path(40, (t) =>
        spine(0.17 + 0.17 * t, f * (47 + t * 67 + Math.sin(t * Math.PI) * 19)),
      );
      poly([...fin, spine(0.34, f * 72), spine(0.29, f * 40)], silk);
      for (let j = 0; j < 5; j++)
        line(
          path(30, (t) =>
            spine(
              0.17 + (0.17 - j * 0.018) * t,
              f *
                (48 + t * (63 - j * 6) + Math.sin(t * Math.PI) * (15 - j * 6)),
            ),
          ),
          0,
          2.5,
        );
    }
    const flank = (f: number) => path(100, (t) => spine(t, width(t) * f));
    const body = [...flank(1), ...flank(-1).reverse()];
    dot(...spine(0.035, 0), 31, 0);
    poly(body, 0);
    line(body, copper, 4.3);
    arc(
      ...spine(0.035, 0),
      30,
      copper,
      4,
      sign > 0 ? 0.25 : Math.PI + 0.25,
      sign > 0 ? 3.5 : Math.PI + 3.5,
    );
    for (let i = 0; i < 15; i++) {
      const t = 0.19 + 0.046 * i;
      for (let j = -3; j <= 3; j++) {
        const offset = j * 14 + (i % 2 ? 7 : 0);
        if (Math.abs(offset) > width(t) - 8) continue;
        const scale = path(16, (k) =>
          spine(t + Math.sin(k * Math.PI) * 0.022, offset + k * 15 - 7.5),
        );
        if (Math.sin(t * 19 + offset / 23 + sign) + random() > 0.92)
          poly([...scale, spine(t - 0.03, offset)], sign === 1 ? copper : silk);
        line(scale, i % 3 ? 154 : silk, 2.2);
      }
    }
    line(
      path(50, (t) =>
        spine(0.155 + Math.sin(t * Math.PI) * 0.017, (t - 0.5) * 76),
      ),
      copper,
      4,
    );
    for (const s of [-1, 1]) {
      const [x, y] = spine(0.075, s * 26);
      dot(x, y, 10, copper);
      dot(x, y, 6, 0);
      dot(x + 2, y - 2, 2.2, silk);
      line(
        path(42, (t) =>
          spine(0.05 - t * 0.12, s * (21 + 27 * Math.sin(4 * t))),
        ),
        copper,
        2.8,
      );
    }
    for (let i = 0; i < 17; i++)
      arc(
        ...xy(202 + random() * 103, -235 + random() * 135),
        3 + random() * 8,
        i % 3 ? silk : copper,
        2.6,
      );
    for (const s of [-1, 1]) {
      const mirror = (arr: Point[]) =>
        arr.map(([x, y]): Point => [x * s, y * sign]);
      line(
        mirror([
          [135, 341],
          [275, 341],
          [341, 275],
          [341, 135],
        ]),
        copper,
        4,
      );
      pin(...mirror([[135, 341]])[0], 6);
      pin(...mirror([[341, 135]])[0], 6);
    }
  }
}

function nocturne(p: Plate) {
  const { poly, line, dot, arc, stars, star, path, random } = p;
  stars(537, 488, -105, 410);
  arc(0, -92, 239, copper, 4, Math.PI, 2 * Math.PI);
  arc(0, -92, 253, shade, 7, Math.PI, 2 * Math.PI);
  for (let i = 0; i < 57; i++) {
    const a = Math.PI + (i * Math.PI) / 56;
    line(
      [
        [243 * Math.cos(a), -92 + 243 * Math.sin(a)],
        [252 * Math.cos(a), -92 + 252 * Math.sin(a)],
      ],
      207,
      2,
    );
  }
  dot(0, -127, 132, 0);
  arc(0, -127, 119, copper, 2.7);
  dot(0, -127, 105, silk);
  dot(35, -160, 91, 0);
  star(21, -141, 25, silk);
  star(82, -163, 14, copper);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = s * (239 + 10 * i);
      line(
        [
          [x, -92],
          [x, 269 - i * 5],
          [x - s * 33, 302 - i * 5],
          [s * 96, 302 - i * 5],
        ],
        i === 0 ? copper : shade,
        3,
      );
      dot(s * 96, 302 - i * 5, 3.7, copper);
    }
  }
  for (let i = 0; i < 4; i++) {
    const top = path(92, (t) => [
      t * 600 - 300,
      41 +
        i * 48 +
        Math.sin(11 * t + i * 3) * 53 +
        Math.cos(19 * t) * 16 +
        random() * 16,
    ]);
    poly([...top, [300, 271], [-300, 271]], i % 2 === 0 ? shade : 0);
    line(top, i % 2 === 0 ? copper : silk, i === 1 ? 7 : 4);
    for (let j = 1; j < 92; j += 2) {
      const [x, y] = top[j];
      fir(p, x, y + 23, 30 + random() * (27 + i * 11), i % 2 === 0 ? shade : 0);
    }
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = s * (187 - j * 52),
        h = 391 - j * 83;
      fir(p, x, 270, h, 0);
      fir(p, x, 257, h - 15, shade);
      fir(p, x, 270, h - 27, 0);
      for (let i = 0; i < 6; i++) {
        const y = 270 - h * 0.78 + i * h * 0.11,
          r = h * (0.055 + i * 0.014);
        line(
          [
            [x - r, y + 21],
            [x, y],
            [x + r, y + 21],
          ],
          i % 3 === 0 ? silk : copper,
          3,
        );
      }
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = 30 + random() * 43;
    line(
      [
        [-x, 165 + 11 * i],
        [x, 165 + 11 * i],
      ],
      i % 3 === 0 ? silk : copper,
      4,
    );
  }
  star(0, 296, 19);
}

const prints = [afterglow, luna, helios, current, nocturne];
export function engraving(d: Design, W: number, H: number) {
  if (d.sample >= 9) return landmarkPlate(d, W, H);
  const draw = prints[d.sample - 4];
  if (!draw) return;
  const [w, h] = [
    [425, 275],
    [375, 475],
    [475, 475],
    [750, 750],
    [600, 800],
  ][d.sample - 4];
  const fit = d.fit === "Contain" ? Math.min : Math.max;
  const p = plate(W, H, d.scale * fit(W / w, H / h));
  draw(p);
  return p.image;
}
