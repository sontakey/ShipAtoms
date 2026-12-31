// Coordinates here are measured on the 960 × 540 projection of each Vork
// set. Keep the contacts fixed to the terrain, dome and individual plinths.
import type { Cue, Illustration } from "./motionArt";
import {
  type Point,
  type Context,
  mint,
  ice,
  ember,
  bone,
  tau,
  wrap,
  bell,
  fade,
  curve,
  dot,
  ring,
  glow,
  stroke,
  spark,
  gradient,
} from "./motionPaint";

const { sin, cos, PI, abs, sqrt } = Math;
const coral = "#ff8276";
const gold = "#ffd177";

function pulse(c: Context, p: Point, t: number, color: string, size = 80) {
  for (let i = 0; i < 3; i++) {
    const k = wrap(t + i / 3);
    ring(c, p, 6 + size * k, 0.44, color, 2.7, (1 - k) ** 1.45);
  }
  spark(c, p, color, 6 + sin(t * tau) * 1.4);
}

function arc(
  c: Context,
  p: Point,
  q: Point,
  h: number,
  k: number,
  color: string,
  alpha = 1,
) {
  const at = (u: number): Point => [
    p[0] + (q[0] - p[0]) * u,
    p[1] + (q[1] - p[1]) * u - sin(PI * u) * h,
  ];
  const points = curve(55, at);
  stroke(c, points, color, 10, 0.09 * alpha);
  stroke(c, points, color, 1.9, 0.76 * alpha);
  for (let i = 0; i < 11; i++) dot(c, at(i / 10), 1.8, bone, 0.58 * alpha);
  if (k < 0 || k > 1) return;
  const trail = curve(18, (u) => at(Math.max(0, k - 0.27 * u)));
  stroke(
    c,
    trail,
    gradient(c, trail[0], trail[18], [color, color + "00"]),
    5,
    alpha,
  );
  spark(c, at(k), color, 6);
}

export function projection(
  c: Context,
  scene: Illustration,
  t: number,
  visibility: number,
) {
  const { rhythm, set, seed } = scene;
  const a = t * tau;
  const home = set === "home";
  const y = home ? 365 : set === "bench" ? 343 : 337;
  const tint = set === "lab" ? ice : mint;
  const strength = 0.51 + 0.13 * cos(a * 3) + 0.36 * (1 - visibility);
  c.save();
  c.translate(480, y);
  if (home) c.rotate(0.233);
  c.scale(1, home ? 0.34 : 0.41);
  glow(c, [0, 0], 238, tint, 0.29 * strength);
  for (let i = 0; i < 4; i++)
    ring(
      c,
      [0, 0],
      99 + 12 * i + 4 * sin(a * 2 + i * 0.56),
      1,
      tint,
      i === 3 ? 2.6 : 1.5,
      0.68 * strength,
    );
  for (let i = 0; i < 64; i++) {
    const angle = (tau * i) / 64 + a;
    const j = i % rhythm.length;
    const height =
      rhythm[j] * (0.5 + 0.5 * cos(angle * 4 + a)) * (2.9 - visibility);
    const start: Point = [119 * cos(angle), 119 * sin(angle)];
    const end: Point = [
      (122 + height) * cos(angle),
      (122 + height) * sin(angle),
    ];
    stroke(c, [start, end], i % 7 === 0 ? ember : tint, 2, 0.69 * strength);
  }
  c.restore();
  for (let i = 0; i < 112; i++) {
    const theta = 2.4 * i + 0.51 * (seed % 31) + a;
    const z = sin(theta);
    const v = wrap(i * 0.618 + 2 * t);
    const r = 80 + rhythm[i % rhythm.length] * 8 + 27 * sin(v * PI);
    const x = cos(theta) * r;
    const p: Point = [
      480 + x,
      y + 0.36 * r * z + (home ? x * 0.23 : 0) - v * (115 + 101 * visibility),
    ];
    dot(
      c,
      p,
      0.98 + (i % 3) * 0.34,
      i % 11 ? ice : ember,
      (0.31 + 0.22 * z) * sin(v * PI),
    );
  }
  if (home) {
    const left: Point = [244, 272],
      right: Point = [647, 371];
    arc(c, left, [470, 292], 68, wrap(t * 3), ice, 0.58);
    arc(c, [495, 293], right, 35, wrap(t * 3 + 0.4), mint, 0.58);
    pulse(c, left, t * 3, ice, 64);
    pulse(c, right, t * 3, mint, 64);
  }
}

const cabins: Point[] = [
  [339, 328],
  [595, 345],
  [632, 370],
];
const peaks: Point[] = [
  [255, 155],
  [351, 127],
  [676, 171],
  [758, 256],
  [205, 315],
  [490, 265],
];
export function relay(
  c: Context,
  kind: Cue["kind"],
  t: number,
  v: number,
  rhythm: number[],
) {
  if (kind === "route" || kind === "locate" || kind === "weather")
    return position(c, kind, t, v);
  const mesh = kind === "mesh" || kind === "reroute";
  const nodes = mesh
    ? kind === "mesh"
      ? [cabins[0], peaks[1], peaks[2], cabins[1], cabins[2]]
      : [cabins[0], peaks[0], peaks[5], peaks[3], cabins[2]]
    : [peaks[1], peaks[2], cabins[1], peaks[4]];
  const hop = wrap(t + 0.074 + v * 0.11) * (nodes.length - 1);
  if (mesh) {
    for (let i = 1; i < nodes.length; i++)
      arc(
        c,
        nodes[i - 1],
        nodes[i],
        25 +
          rhythm[i % rhythm.length] * 2.5 +
          Math.abs(nodes[i - 1][0] - nodes[i][0]) * 0.13,
        hop - i + 1,
        i <= hop + 1 ? mint : ice,
        i <= hop + 1 ? 1 : 0.42,
      );
  } else {
    const origin = nodes[0];
    for (let i = 0; i < (kind === "radio" ? 6 : 2); i++) {
      const r = wrap(i / 6 + t + v * 0.36) * 473;
      const alpha = (1 - r / 473) * 0.83;
      ring(c, origin, r, 0.456, ice, 10, alpha * 0.14);
      ring(c, origin, r, 0.456, mint, 2.1, alpha);
    }
    for (const [i, p] of nodes.slice(1).entries())
      arc(
        c,
        origin,
        p,
        54 + 21 * v,
        wrap(t * 2 + i * 0.27),
        i === 1 ? ember : ice,
        kind === "radio" ? 0.36 : 1,
      );
  }
  nodes.forEach((point, i) => {
    const amp = mesh
      ? bell((hop - i) * 2.5)
      : 0.5 + 0.5 * cos(tau * (t * 2 - i * 0.21));
    const color = mesh && i > hop ? ember : mint;
    const post: Point = [point[0], point[1] - 22];
    ring(c, point, 17 + amp * 17, 0.38, color, 2, 0.82);
    stroke(c, [point, post], color, 2, 0.8);
    glow(c, post, 38 + amp * 31, color, 0.55);
    dot(c, point, 6 + amp * 5, color);
    dot(c, point, 3.6, bone);
    dot(c, post, 3.4, bone);
    pulse(c, point, t * 2 - i * 0.123, color, 42 + amp * 37);
  });
}

export function observatory(
  c: Context,
  kind: Cue["kind"],
  t: number,
  v: number,
  cycle: number,
) {
  const origin: Point = [483, 311];
  const dome = (az: number, alt: number): Point => [
    483 + 329 * cos(alt) * cos(az),
    311 + 83 * cos(alt) * sin(az) - 217 * sin(alt),
  ];
  for (let i = 0; i < 161; i++) {
    const x = wrap(i * 0.75487766 + v) * 960;
    const y = 26 + wrap(i * 0.578379) * 206;
    const alpha =
      (0.65 + 0.35 * cos(cycle * tau * 3 + i * 7)) * fade((215 - y) / 54);
    dot(c, [x, y], i % 9 === 0 ? 1.8 : 1.05, bone, alpha);
    if (i % 19 === 0) glow(c, [x, y], 9, ice, alpha * 0.62);
  }
  if (kind === "ground") {
    const sites: Point[] = [
      [311, 249],
      [684, 271],
      [755, 358],
    ];
    sites.forEach(([x, y], i) => {
      const top: Point = [x, y - 52];
      stroke(c, [[x - 10, y], top, [x + 10, y]], ice, 2.4);
      arc(c, top, origin, 53, wrap(t * 2.0 + i * 0.3), i === 0 ? ember : ice);
      pulse(c, top, t * 2 + 0.16 * i, ice, 53);
    });
  } else {
    for (let i = 0; i < 6; i++)
      stroke(
        c,
        curve(84, (u) => dome(tau * u, (i * PI) / 12)),
        mint,
        1.45,
        i ? 0.31 : 0.74,
      );
    for (let i = 0; i < 24; i++)
      stroke(
        c,
        curve(42, (u) => dome((i * tau) / 24, (u * PI) / 2)),
        mint,
        1.18,
        0.21,
      );
    for (let i = 0; i < (kind === "pass" ? 1 : 3); i++) {
      const path = (u: number) =>
        dome(
          0.25 + v * 0.29 + i * 0.87 + PI * u,
          (1.24 - 0.24 * i) * sin(u * PI),
        );
      const progress = wrap(0.1 + t + i * 0.31);
      const color = i === 0 ? ember : ice;
      const p = path(progress);
      stroke(c, curve(96, path), color, 2.1, 0.72);
      stroke(c, [origin, p], color, 1.6, 0.65);
      stroke(
        c,
        curve(24, (u) => path(Math.max(0, progress - 0.18 * u))),
        color,
        4,
        0.92,
      );
      for (let j = 0; j < 4; j++) {
        const f = wrap(t * 5 + j / 4);
        dot(
          c,
          [p[0] * (1 - f) + origin[0] * f, p[1] * (1 - f) + origin[1] * f],
          2.9,
          color,
        );
      }
      spark(c, p, color, i === 0 ? 9 : 5);
    }
  }
  pulse(c, origin, t * 2, mint, 61);
}

function network(
  c: Context,
  kind: Cue["kind"],
  a: number,
  scene: Illustration,
) {
  const t = a / tau;
  const origin: Point = [480, 361];
  const centers: Point[] =
    kind === "local"
      ? [[480, 239]]
      : kind === "choice" || kind === "hybrid"
        ? [
            [300, 221],
            [650, 195],
          ]
        : [[480, 211]];
  for (const [i, center] of centers.entries()) {
    const local = kind === "local",
      server = kind === "server" || (centers.length === 2 && i === 0);
    const tone = local ? mint : server ? ice : gold;
    const [x, y] = center;
    const k = centers.length === 1 ? 1 : 0.78;
    arc(
      c,
      origin,
      [x, y + 63 * k],
      centers.length > 1 ? 68 : 4,
      wrap(t * 2 + i * 0.5),
      tone,
      0.88,
    );
    glow(c, center, 198 * k, tone, 0.14);
    if (server) {
      for (let layer = 0; layer < 4; layer++) {
        const dy = (1.52 - layer) * (43 + 5 * cos(a));
        const corners: Point[] = [
          [0, -44],
          [147, 0],
          [0, 44],
          [-147, 0],
          [0, -44],
        ];
        const row = (h: number) =>
          corners.map(([u, w]): Point => [x + u * k, y + (w + dy + h) * k]);
        stroke(c, row(22), tone, 2, 0.9, "#0b2a33");
        for (const j of [0, 1, 2, 3])
          stroke(c, [row(0)[j], row(22)[j]], tone, 2, 0.75);
        stroke(c, row(0), tone, 2, 0.94, "#194550");
        for (let j = 0; j < 15; j++) {
          const f = j / 16;
          const p: Point = [x + (7 + 136 * f) * k, y + (52 + dy - f * 39) * k];
          dot(
            c,
            p,
            2.9,
            j % 6 === 0 ? ember : mint,
            0.51 + 0.46 * cos(a * 3 + j * 6 + layer),
          );
        }
      }
    } else {
      // A cloud is a group of curved bands. A local computation keeps them
      // on one orbit and circulates a single point inside it.
      const orbs = local
        ? [[0, 0, 97]]
        : [
            [-102, 11, 53],
            [-39, -9, 77],
            [34, -39, 88],
            [110, 14, 60],
            [4, 28, 76],
          ];
      for (const [j, [cx, cy, r]] of orbs.entries()) {
        const point = (u: number, h: number): Point => {
          const w = sqrt(1 - h * h) * r;
          const depth = w * sin(u + a * 0.97);
          return [
            x + (cx + w * cos(u + a * 0.97)) * k,
            y + (cy + h * r * 0.9 + 0.28 * depth + sin(a * 2 + j) * 6) * k,
          ];
        };
        for (let row = 1; row < 14; row++) {
          const h = row / 7 - 1;
          stroke(
            c,
            curve(44, (u) => point(tau * u, h)),
            tone,
            1.35,
            0.44,
          );
          for (let j = 0; j < 11; j++)
            dot(c, point((tau * j) / 11, h), 2.1, bone, 0.67);
        }
      }
      if (local)
        for (let j = 0; j < 3; j++) {
          c.save();
          c.translate(x, y);
          c.rotate((PI * j) / 3 + a * 0.2);
          ring(c, [0, 0], 162, 0.39, mint, 2, 0.86);
          spark(c, [162 * cos(a * 2), 63 * sin(a * 2)], ember, 6);
          c.restore();
        }
    }
  }
  pulse(c, origin, 2 * t, mint, 98);
  const rhythm = scene.rhythm;
  for (let i = 0; i < rhythm.length; i++) {
    const x = 480 + (i - (rhythm.length - 1) / 2) * 14;
    const h = 6 + rhythm[i] * 3.4 * (0.6 + 0.4 * cos(a * 2 - i * 0.75));
    stroke(
      c,
      [
        [x, 412],
        [x, 412 - h],
      ],
      mint,
      5,
      0.78,
    );
  }
}

function dial(c: Context, kind: Cue["kind"], a: number, v: number) {
  const center: Point = [480, 264];
  const steps = 8 + Math.floor(v * 7);
  const end = kind === "stops";
  const theta =
    kind === "clock"
      ? a - PI / 2
      : kind === "press"
        ? -PI / 2
        : kind === "detents"
          ? ((Math.round((a * steps) / tau) + 0.09 * sin(a * steps)) * tau) /
            steps
          : end
            ? Math.min(2.02, Math.max(-2.02, 2.8 * sin(a))) - PI / 2
            : a;
  const r = 157;
  const at = (t: number, radius: number): Point => [
    480 + radius * cos(t),
    264 + radius * sin(t),
  ];
  const n = kind === "clock" ? 60 : steps * 5;
  const pressure = 0.5 + 0.5 * cos(a * 2);
  ring(c, center, r, 1, ice, 2, 0.48);
  ring(c, center, r - 28, 1, mint, 2, 0.84);
  for (let i = 0; i < n; i++) {
    const angle = (i * tau) / n;
    const active = cos(angle - theta);
    const major = i % 5 === 0;
    const h = major ? 25 : 11;
    stroke(
      c,
      [at(angle, r - h), at(angle, r)],
      major ? mint : ice,
      major ? 4 : 2,
      0.7,
    );
    if (major && kind === "detents")
      dot(c, at(angle, 162), 5, active > 0.95 ? ember : bone);
  }
  if (end)
    for (const angle of [-PI / 2 + 2.02, -PI / 2 - 2.02])
      stroke(c, [at(angle, 104), at(angle, 180)], coral, 12);
  if (kind === "clock") stroke(c, [center, at(-0.53 + a / 12, 84)], mint, 7);
  if (kind === "press") {
    ring(c, center, 89 - pressure * 22, 1, mint, 8, 0.92);
    glow(c, center, 160, mint, pressure * 0.7);
    ring(c, center, 110 + pressure * 115, 1, ice, 2, 1 - pressure);
  } else {
    stroke(c, [center, at(theta, 118)], ember, 6);
    spark(c, at(theta, 118), gold, 9);
    stroke(
      c,
      curve(45, (u) => at(theta - u * 1.22, 177)),
      mint,
      4,
      0.61,
    );
  }
  spark(c, center, mint, 8);
}

function gyroscope(c: Context, a: number) {
  const basis = (x: number, y: number, z: number): Point => {
    const u = 0.61 * sin(a),
      v = 0.6 * cos(a);
    const X = cos(u) * x + sin(u) * z,
      Z = cos(u) * z - sin(u) * x;
    return [
      480 + X * cos(v) - y * sin(v),
      264 + 0.88 * (X * sin(v) + y * cos(v)) - 0.48 * Z,
    ];
  };
  const tones = [ice, coral, mint];
  for (let i = 0; i < 3; i++) {
    const point = (t: number) => {
      const x = 157 * cos(t),
        y = 157 * sin(t);
      return i === 0
        ? basis(x, y, 0)
        : i === 1
          ? basis(0, x, y)
          : basis(y, 0, x);
    };
    stroke(
      c,
      curve(96, (u) => point(tau * u)),
      tones[i],
      3,
      0.78,
    );
    const p = point(a * 2);
    stroke(c, [[480, 264], p], tones[i], 1.6, 0.65);
    spark(c, p, tones[i], 8);
    for (let j = 0; j < 36; j++) dot(c, point((tau * j) / 36), 2.8, bone, 0.85);
  }
  spark(c, [480, 264], bone, 10);
}

function readings(c: Context, kind: Cue["kind"], a: number, v: number) {
  if (kind === "tilt") return gyroscope(c, a);
  const t = a / tau;
  if (kind === "pulse") {
    const beat = 1 + 0.145 * bell((wrap(3 * t) - 0.27) * 9);
    const heart = (u: number): Point => [
      480 + beat * 132 * sin(u) ** 3,
      247 -
        beat *
          8.1 *
          (13 * cos(u) - 5 * cos(2 * u) - 2 * cos(3 * u) - cos(4 * u)),
    ];
    glow(c, [480, 251], 240, coral, 0.26);
    stroke(
      c,
      curve(140, (u) => heart(u * tau)),
      coral,
      3,
      0.88,
    );
    for (let k = 0; k < 32; k++) {
      const angle = (tau * k) / 32;
      stroke(
        c,
        curve(56, (u) => {
          const [x, y] = heart(u * tau);
          return [
            480 + (x - 480) * cos(angle),
            250 + (y - 250) * 0.97 + sin(angle) * sin(u) ** 3 * 33,
          ];
        }),
        coral,
        1.05,
        0.31,
      );
    }
    const path = (u: number): Point => {
      const f = wrap(u * 3 - t * 3) - 0.5;
      return [
        84 + u * 792,
        275 -
          10 * cos(u * 32 - a * 3) -
          79 * bell(27 * f) +
          47 * bell(35 * (f - 0.06)),
      ];
    };
    stroke(c, curve(360, path), bone, 3.2);
    spark(c, path(wrap(t)), mint, 7);
    return;
  }
  if (kind === "sun") {
    const p: Point = [480, 257];
    glow(c, p, 247, ember, 0.83);
    for (let i = 0; i < 54; i++) {
      const angle = (i * tau) / 54 + a * 0.33;
      const point = (r: number): Point => [
        480 + r * cos(angle),
        257 + r * sin(angle),
      ];
      stroke(
        c,
        [point(113), point(135 + 22 * cos(i * 3 + a * 3))],
        gold,
        4,
        0.89,
      );
    }
    for (let i = 0; i < 22; i++)
      ring(c, p, 23 + i * 3.3 + 6 * cos(i * 0.31 + a), 1, gold, 1.65, 0.88);
    return;
  }
  if (kind === "charge") {
    const level = wrap(t + 0.27);
    for (let i = 0; i < 16; i++) {
      const h = 373 - 15 * i;
      const on = i / 16 <= level;
      const color = on ? mint : ice;
      ring(c, [480, h], 147, 0.28, color, 3, on ? 0.93 : 0.31);
      if (on) glow(c, [480, h], 152, color, 0.08);
    }
    pulse(c, [480, 373 - 240 * level], t * 2, mint, 132);
    return;
  }
  if (kind === "heat") {
    // A moving warm spot raises the contours of a sampled temperature field.
    const x = 0.47 * sin(a),
      z = 0.28 * cos(2 * a + v);
    const sample = (u: number, w: number) =>
      bell((u - x) * 2.25) * bell((w - z) * 2.15);
    const surface = (u: number, w: number): Point => [
      480 + u * 274 + w * 91,
      318 + w * 96 - u * 17 - 183 * sample(u, w) + 11 * cos(6 * u - a + w),
    ];
    const hot = surface(x, z);
    glow(c, hot, 189, coral, 0.53);
    for (let j = 0; j <= 22; j++) {
      const w = j / 11 - 1;
      const gradientX = (dx: number) => surface(x + dx, w);
      const heat = sample(x, w);
      const color = gradient(c, gradientX(-0.8), gradientX(0.8), [
        ice,
        mint,
        heat > 0.6 ? coral : heat > 0.3 ? gold : mint,
        mint,
        ice,
      ]);
      const line = curve(46, (k) => surface(2 * k - 1, w));
      stroke(c, line, color, 1.8, 0.78);
      for (let i = 0; i < line.length; i += 2) {
        const u = i / 23 - 1;
        const value = sample(u, w);
        const tone =
          value > 0.64
            ? coral
            : value > 0.34
              ? gold
              : value > 0.16
                ? mint
                : ice;
        dot(c, line[i], 2.4 + 3 * value, tone, 0.95);
      }
    }
    spark(c, hot, ember, 9);
    return;
  }
  const air = kind === "air" || kind === "moisture";
  const tone = air ? ice : mint;
  for (let j = 0; j < 29; j++) {
    const h = j / 28;
    const theta = a * 2 + h * 5;
    const r = air
      ? (44 + 99 * sin(h * PI) ** 0.65) * (kind === "moisture" ? 0.33 + h : 0.9)
      : 135 + (kind === "pressure" ? 54 : 31) * cos(theta);
    const y = 127 + 269 * h;
    ring(c, [480 + sin(theta) * 16, y], r, 0.32, tone, 1.9, 0.69);
    const p: Point = [
      480 + sin(theta) * 16 + r * cos(theta),
      y + 0.32 * r * sin(theta),
    ];
    dot(c, p, 3.35, bone);
  }
  const trace = (u: number): Point => [
    95 + u * 770,
    325 + 31 * sin(13 * u - a * 2) + 23 * cos(18 * u - a + v),
  ];
  stroke(c, curve(100, trace), bone, 2, 0.52);
  spark(c, trace(wrap(t * 2)), tone, 6);
}

function gait(c: Context, a: number) {
  const t = wrap(a / tau + 0.18);
  const at = (u: number, side: number): Point => [
    206 + u * 567,
    357 - 91 * u + side * 51,
  ];
  for (let i = 0; i < 8; i++) {
    const [x, y] = at(i / 7, i % 2 ? 1 : -1);
    const active = bell((t - i / 7) * 9);
    for (let j = 0; j < 4; j++)
      ring(c, [x, y], 23 + 4 * j, 0.49, mint, 2, 0.26 + 0.73 * active);
    dot(c, [x, y], 7 + active * 6, active > 0.32 ? ember : ice);
  }
  const balance = (u: number): Point => at(u, -cos(PI * 7 * u) * 0.64);
  const [x, y] = balance(t);
  const h = 123 + 11 * cos(t * PI * 14);
  stroke(c, curve(100, balance), mint, 2.2, 0.85);
  for (const dx of [-1, 0, 1]) {
    const i = Math.max(0, Math.min(7, Math.round(7 * t) + dx));
    const foot = at(i / 7, i % 2 ? 1 : -1);
    stroke(c, [[x, y - h], foot], ice, 2.4, 0.79);
  }
  stroke(
    c,
    [
      [x, y],
      [x, y - h],
    ],
    mint,
    2,
  );
  pulse(c, [x, y], t * 3, mint);
  spark(c, [x, y - h], ember, 13);
}

export function effect(
  c: Context,
  kind: Cue["kind"],
  a: number,
  v: number,
  scene: Illustration,
) {
  switch (kind) {
    case "server":
    case "cloud":
    case "hybrid":
    case "local":
    case "choice":
      network(c, kind, a, scene);
      return;
    case "clock":
    case "press":
    case "dial":
    case "detents":
    case "stops":
      dial(c, kind, a, v);
      return;
    case "gait":
      gait(c, a);
      return;
    case "digital":
      digital(c, a / tau, scene);
      return;
    case "lamp":
      pulse(c, [480, 301], (a / tau) * 3, gold, 143);
      return;
    case "grid":
    case "travel":
    case "sketch":
    case "probe":
      plane(c, kind, a / tau, v);
      return;
    case "light":
    case "honeycomb": {
      for (let i = 0; i < 15; i++) {
        const x = 179 + i * 43;
        for (let j = 0; j < 7; j++) {
          const p: Point = [
            x + 19 * (j % 2),
            145 + j * 39 + 22 * cos(i * 0.43 + a),
          ];
          const n = scene.rhythm[(i + j) % scene.rhythm.length];
          const u = 0.5 + 0.5 * cos(i * 0.71 + j * 0.86 - a * 2 + n * 0.13);
          const color = u > 0.86 ? gold : u > 0.55 ? mint : ice;
          if (kind === "honeycomb") {
            stroke(
              c,
              curve(6, (k) => [
                p[0] + 23 * cos(k * tau),
                p[1] + 23 * sin(k * tau),
              ]),
              color,
              2,
              0.22 + 0.75 * u,
            );
          } else {
            glow(c, p, 53, color, 0.14 + u * 0.62);
            dot(c, p, 6 + 6 * u, color);
            dot(c, p, 2 + 5 * u, bone, u);
          }
        }
      }
      return;
    }
    case "focus":
    case "scan": {
      const r = 123 + 43 * cos(a);
      const x = 477 + 108 * cos(a),
        y = 247 + 53 * sin(2 * a);
      for (let j = 0; j < 12; j++) {
        const f = (tau * j) / 12;
        const start: Point = [480 + 204 * cos(f), 259 + 185 * sin(f)];
        const end: Point = [480 + r * cos(f + 1), 259 + r * sin(f + 1)];
        stroke(c, [start, end], ice, 3, 0.7);
        dot(c, start, 4, mint);
      }
      ring(c, [480, 259], r, 1, mint, 2.5, 0.88);
      for (const h of [-1, 1])
        for (const k of [-1, 1])
          stroke(
            c,
            [
              [x + 63 * h, y + 39 * k],
              [x + 63 * h, y + 67 * k],
              [x + 35 * h, y + 67 * k],
            ],
            ember,
            6,
          );
      stroke(
        c,
        [
          [152, y],
          [807, y],
        ],
        ice,
        2,
        0.76,
      );
      spark(c, [x, y], mint, 7);
      return;
    }
    default:
      readings(c, kind, a, v);
  }
}

// Cache the actual letter shapes once, then unfold the input signal into
// those dots. Each project spells its own name, including non-Latin names.
const glyphs = new WeakMap<Illustration, { family: string; points: Point[] }>();
export function lettering(
  c: Context,
  scene: Illustration,
  a: number,
  family = "sans-serif",
) {
  let glyph = glyphs.get(scene);
  if (!glyph || glyph.family !== family) {
    const mask = document.createElement("canvas");
    mask.width = 768;
    mask.height = 144;
    const ink = mask.getContext("2d")!;
    ink.font = "600 106px " + family;
    ink.textAlign = "center";
    ink.textBaseline = "middle";
    ink.fillText(scene.name, 384, 72, 748);
    const pixels = ink.getImageData(0, 0, 768, 144).data;
    const points: Point[] = [];
    for (let y = 2; y < 144; y += 4) {
      for (let x = 2; x < 768; x += 4)
        if (pixels[(y * 768 + x) * 4 + 3] > 65) points.push([96 + x, 198 + y]);
    }
    glyph = { family, points };
    glyphs.set(scene, glyph);
  }
  const t = a / tau;
  const at = (x: number) =>
    0.35 + 0.61 * fade((0.55 - abs(t - 0.42 - x * 0.00019)) * 3.4);
  const strokeColor = gradient(c, [100, 0], [860, 0], [ice, bone, mint, gold]);
  for (const [i, [x, y]] of glyph.points.entries()) {
    const k = fade(at(x) * 1.26 - x / 5800);
    const angle = i * 2.39996 + 2 * a;
    const fy = 267 + sin((17 * x) / 751 + a) * 67 * sin((7 * x) / 751 - a);
    const p: Point = [
      x + cos(angle) * (1 - k) * 45,
      y * k + (1 - k) * (fy + 53 * sin(angle)),
    ];
    dot(c, p, 1.88 + sin(angle) * 0.22, strokeColor, 0.84 + 0.15 * cos(angle));
  }
  const progress = wrap(t + 0.12);
  const mark: Point = [112 + 736 * progress, 376];
  stroke(
    c,
    [
      [112, 376],
      [848, 376],
    ],
    mint,
    1.5,
    0.58,
  );
  spark(c, mark, mint, 6.5);
}

function digital(c: Context, t: number, scene: Illustration) {
  const bytes = new TextEncoder().encode(scene.name);
  for (let row = 0; row < 5; row++) {
    const points: Point[] = [];
    for (let i = 0; i < 24; i++) {
      const bit = i + Math.floor(t * 24);
      const value =
        bytes[(row * 3 + Math.floor(bit / 8)) % bytes.length] &
        (128 >> (bit % 8));
      const x = 102 + (i - wrap(t * 24)) * 32;
      const y = 176 + 61 * row - (value ? 38 : 0);
      points.push([x, y], [x + 32, y]);
      if (value) dot(c, [x + 16, y], 3.6, bone, 0.85);
    }
    stroke(c, points, row === 2 ? ember : mint, 3.2, 0.95);
  }
  const x = 480 + 77 * cos(t * tau);
  stroke(
    c,
    [
      [x, 103],
      [x, 447],
    ],
    ice,
    2,
    0.75,
  );
  spark(c, [x, 108], ice, 5);
}

function plane(c: Context, kind: Cue["kind"], t: number, v: number) {
  const project = (x: number, y: number, z = 0): Point => [
    480 + x - y * 0.36,
    286 + y * 0.64 + 0.1 * x - z,
  ];
  const steps = kind === "grid" ? 5 + Math.floor(v * 3) : 10;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps - 0.5;
    stroke(c, [project(-275, u * 324), project(275, u * 324)], ice, 1.45, 0.48);
    stroke(c, [project(u * 550, -162), project(u * 550, 162)], ice, 1.45, 0.48);
  }
  if (kind === "grid") {
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < steps; j++) {
        const x = 275 * ((2 * i + 1) / steps - 1),
          y = 162 * ((2 * j + 1) / steps - 1);
        const h = 9 + 27 * (0.5 + 0.5 * cos((i + j) * 0.74 - t * tau));
        const frame = (z: number) =>
          [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
            [-1, -1],
          ].map(([a, b]) =>
            project(x + (a * 229) / steps, y + (b * 136) / steps, z),
          );
        stroke(c, frame(0), ice, 2, 0.36, "#10302e");
        stroke(c, frame(h), mint, 2.3, 0.9, "#185e55");
        dot(c, project(x, y, h), 3.3, bone);
      }
    return;
  }
  if (kind === "probe") {
    for (let i = 0; i < 15; i++) {
      const p = project(((i % 5) - 2) * 128, (Math.floor(i / 5) - 1) * 126);
      const active = i === Math.floor(15 * t);
      const col = i < 15 * t ? mint : ice;
      ring(c, p, 23, 0.58, col, 2);
      dot(c, p, 5, col);
      if (active) {
        const y = p[1] - 9 - 116 * abs(cos(PI * wrap(15 * t)));
        stroke(
          c,
          [
            [p[0], 64],
            [p[0], y],
          ],
          ember,
          4,
        );
        spark(c, [p[0], y], ember, 8);
      }
    }
    return;
  }
  const at = (u: number): Point => {
    const a = u * tau;
    const r = 1 + 0.15 * cos(a * (3 + Math.floor(v * 5)));
    return project(222 * r * cos(a), 130 * r * sin(a));
  };
  stroke(c, curve(128, at), mint, 2.15, 0.64);
  const mark = at(t);
  if (kind === "travel") {
    stroke(
      c,
      [
        [134, mark[1]],
        [827, mark[1]],
      ],
      ice,
      2,
      0.76,
    );
    stroke(
      c,
      [
        [mark[0], 115],
        [mark[0], 437],
      ],
      ice,
      2,
      0.76,
    );
  }
  stroke(
    c,
    curve(112, (u) => at(t * u)),
    mint,
    5,
    0.97,
  );
  spark(c, mark, ember, 9);
}

function position(c: Context, kind: Cue["kind"], t: number, v: number) {
  const route = (u: number): Point => [
    401 + 88 * sin(4.83 * u + v),
    254 + 184 * u,
  ];
  const fix = route(t);
  if (kind === "weather") {
    for (let j = 0; j < 8; j++)
      for (let k = 0; k < 9; k++) {
        const z = wrap(0.11 * j + t * 0.58);
        const p: Point = [
          144 + 633 * z + 26 * cos(k),
          130 + 31 * sin(k) + 21 * sin(j * 11),
        ];
        glow(c, p, 79, ice, 0.59 * sin(PI * z));
      }
    for (let j = 0; j < 126; j++) {
      const x = 121 + wrap(j * 0.738) * 733,
        y = 146 + wrap(j * 0.56 + t * 2) * 170;
      stroke(
        c,
        [
          [x, y],
          [x - 7, y + 17],
        ],
        ice,
        1.8,
        0.57,
      );
    }
  } else {
    stroke(c, curve(76, route), ice, 2.1, 0.52);
    stroke(
      c,
      curve(50, (u) => route(t * u)),
      mint,
      5,
    );
    if (kind === "locate") {
      for (let i = 0; i < 3; i++) {
        arc(c, peaks[i], fix, 64, wrap(2 * t + i / 3), ice);
        pulse(c, peaks[i], 2 * t, mint, 52);
      }
    }
  }
  pulse(c, fix, t * 3, ember, 61);
}
