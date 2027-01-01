import { type Shot, type XYZ, between, ease } from "./motionCamera";
import { block, steel, bronze, shaft, shell } from "./motionSolid";
import {
  bone,
  ice,
  tau,
  wrap,
  curve,
  stroke,
  glow,
  spark,
  fade,
} from "./motionPaint";
const { sin, cos, PI, round, max, min } = Math;
export const table = 0.266;

function head(q: Shot, center: XYZ) {
  const { c, key, edge } = q;
  const [x, y, z] = center;
  block(q, [0, 3.175, z], [4.75, 0.166, 0.162], steel);
  for (const side of [-1, 1]) {
    block(q, [2.341 * side, 3.184, z], [0.348, 0.312, 0.442], steel);
    block(q, [2.341 * side, 3.183, z + 0.227], [0.289, 0.143, 0.019], bronze);
    q.path(
      [
        [side * 2.341, 3.31, -1.916],
        [side * 2.341, 3.31, z],
      ],
      key,
      1.87,
      0.76,
    );
  }
  q.path(
    [
      [-2.277, 3.161, z + 0.089],
      [2.277, 3.161, z + 0.089],
    ],
    ice,
    1.83,
    0.89,
  );
  for (const d of [-0.126, 0.126]) {
    shaft(q, [x + d, 3.131, z], [x + d, y + 0.394, z], 0.031, steel);
  }
  block(q, [x, 3.178, z], [0.488, 0.305, 0.417], steel);
  block(q, [x, 3.186, z + 0.214], [0.369, 0.152, 0.019], bronze);
  for (let i = -1; i <= 1; i++)
    spark(
      c,
      q.project(x + 0.102 * i, 3.182, z + 0.229),
      i === 0 ? key : ice,
      1.93,
    );
  shaft(q, [x, y + 0.37, z], [x, y + 0.079, z], 0.063, bronze);
  const tip = [
    q.project(x - 0.092, y + 0.151, z),
    q.p(center),
    q.project(x + 0.092, y + 0.151, z),
  ];
  stroke(c, tip, edge, 1, 0.99, "#f39544");
  block(q, [x, y + 0.325, z], [0.481, 0.366, 0.414], steel);
  block(q, [x, y + 0.318, z + 0.214], [0.377, 0.281, 0.022], bronze);
  for (let j = -2; j <= 2; j++)
    q.path(
      [
        [x + 0.048 * j, y + 0.24, z + 0.227],
        [x + 0.048 * j, y + 0.39, z + 0.227],
      ],
      "#2b3339",
      2.2,
    );
  glow(c, q.project(x, table, z), 66, edge, 0.37);
  spark(c, q.p(center), edge, 4.3);
}

function drawProgram(q: Shot) {
  const { c, key, t, edge } = q;
  const count = 3 + (q.scene.seed % 4);
  const path = (u: number): XYZ => {
    const angle = u * tau;
    const r = 1.26 + 0.25 * cos(count * angle + q.v * 3);
    return [
      r * cos(angle) * 1.24,
      table + 0.008,
      0.126 + r * sin(angle) * 0.92,
    ];
  };
  const n = round(4 + q.rand(311) * 4);
  for (let i = 0; i < n; i++) {
    const s = 1 - i * 0.114;
    const shape = curve(108, (u) => {
      const [x, y, z] = path(u);
      return q.project(x * s, y, z * s);
    });
    stroke(c, shape, key, 1.31, 0.67 - i * 0.054);
  }
  const u = wrap(t * 2 + q.v);
  const tip = path(u);
  q.path(
    [[tip[0], table, -1.476], tip, [2.224, table, tip[2]]],
    ice,
    1.3,
    0.82,
  );
  const trail = curve(72, (r) => q.p(path(u - 0.313 * r)));
  stroke(c, trail, edge, 3.6, 0.9);
  stroke(c, trail, bone, 1.29, 0.92);
  head(q, tip);
  q.pin([-2.341, 3.184, tip[2]], "Y travel");
  q.pin([2.224, table, tip[2]], "X travel", true, key);
  return (v: number) =>
    Math.sign(sin(v * tau * 45)) * (0.51 + 0.31 * sin(n * tau * v));
}

export function fabrication(q: Shot) {
  if (q.has("digital")) return drawProgram(q);
  const { t, c, key, scene } = q;
  const curved = scene.cues.some((c) => c.label === "Non-planar layers");
  const material = scene.cues.some((c) => c.label === "Material change");
  const height = 1.58 + 0.43 * q.rand(7),
    twist = 0.54 + q.rand(114) * 1.26;
  const petals = 3 + (scene.seed % 7),
    turns = 7 + (scene.seed % 3);
  const phase = wrap(t + 0.318 + 0.087 * q.rand(123));
  const time = fade((phase - 0.091) / 0.713);
  const rise = 0.02 + 0.98 * time;
  const visible = ease((1 - phase) * 12) * ease(phase * 20);
  const form = (u: number, v: number): XYZ => {
    const a = u * tau;
    const r =
      0.869 +
      0.194 * sin(v * tau + q.rand(32) * 2.3) +
      0.097 * cos(petals * (a - twist * v)) +
      0.06 * sin(a * 2 + v * 2.84);
    const y =
      table +
      height * v +
      (curved ? 0.172 * sin(a * 3 + v * 4) * ease(v * 5) : 0);
    return [r * cos(a), y, 0.121 + r * sin(a)];
  };
  // Fade to the empty bed after inspection. The nozzle then travels back
  // above the starting point without erasing a part in reverse.
  const contact = form(turns * time, rise);
  const lift = ease((phase - 0.806) * 16);
  const start = form(0, 0.02);
  const park: XYZ = [1.696, 2.411, -0.867];
  let tip = between(contact, park, lift);
  if (phase < 0.091) tip = between(park, start, ease(phase / 0.091));
  if (q.has("probe")) {
    const u = wrap(phase + 0.046);
    if (u < 0.137) {
      const pad: XYZ = [
        1.738 * cos((u / 0.137) * tau),
        table + 0.036 + 0.326 * sin((PI * u) / 0.137) ** 2,
        1.3 * sin((u / 0.137) * tau),
      ];
      tip = between(tip, pad, ease(min(u, 0.137 - u) * 61));
    }
  }
  if (q.has("stream")) {
    q.stream(
      (u) => [
        -3.114 + 1.73 * u,
        1.777 - 1.44 * u + 0.179 * sin(u * PI),
        -1.909 + 2.152 * u,
      ],
      ice,
      0.38 + 0.61 * q.active("stream"),
      t * 3,
      3,
    );
  }
  const shadow = q.project(0, table + 0.003, 0.121);
  c.save();
  c.translate(...shadow);
  c.scale(1, sin(q.tilt));
  glow(c, [0, 0], q.unit * 1.69, "#021418", visible * 0.91);
  c.restore();
  for (let j = 0; j <= 8; j++) {
    const v = j / 8;
    if (v >= rise)
      stroke(
        c,
        curve(88, (u) => q.p(form(u, v))),
        key,
        1.07,
        0.15 + 0.19 * q.active("profile"),
      );
  }
  for (let j = 0; j < 13; j++)
    stroke(
      c,
      curve(42, (u) => q.p(form(j / 13, u))),
      ice,
      0.88,
      0.24,
    );
  const rows = max(1, Math.ceil(40 * rise));
  shell(
    q,
    (u, v) => form(u, min((v * rows) / 40, rise)),
    rows,
    76,
    Math.floor(q.rand(31) * 5),
    visible,
    material,
  );
  for (let i = 0; i < 3; i++) {
    const ring = curve(96, (u) => q.p(form(u, rise - 0.007 * i)));
    stroke(
      c,
      ring,
      i === 0 ? bone : key,
      i === 0 ? 1.51 : 3.17,
      visible * (i === 0 ? 0.98 : 0.62),
    );
  }
  if (q.has("scan") || q.has("probe")) {
    const s = sin(tau * t * 2) * 1.419;
    const level = 0.19 + 0.68 * q.active("scan", "probe");
    const rect: XYZ[] = [
      [-1.467, table, s],
      [-1.467, 2.31, s],
      [1.467, 2.31, s],
      [1.467, table, s],
      [-1.467, table, s],
    ];
    q.path(rect, ice, 1.33, level, ice + "1b");
    q.path([rect[3], rect[4]], bone, 1.7, level);
  }
  head(q, tip);
  q.pin([-2.34, 3.175, tip[2]], "Gantry");
  q.pin(
    form(0, rise),
    material ? "Material" : curved ? "Curved layer" : "Layer",
    true,
    key,
  );
  return (v: number) =>
    0.72 * sin((v + q.v) * tau * turns) + 0.21 * cos(v * tau * turns * 2);
}
