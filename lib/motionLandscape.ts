import { type Shot, type XYZ, between, ease } from "./motionCamera";
import { block, bronze, steel } from "./motionSolid";
import {
  type Point,
  bone,
  ice,
  tau,
  wrap,
  stroke,
  curve,
  glow,
  dot,
  spark,
  bell,
  gradient,
} from "./motionPaint";
const { sin, cos, PI, floor, abs, min } = Math;

// Beacon centers follow the miniature foundations in scenery.py.
const towers: XYZ[] = [
  [-2.827, 1.932, 0.748],
  [-1.071, 1.516, -0.879],
  [1.151, 1.769, -0.879],
  [2.836, 1.874, 1.008],
  [-1.42, 1.157, 1.32],
  [1.343, 1.078, 1.42],
];

function night(q: Shot) {
  const { a, c } = q;
  for (let i = 0; i < 115; i++) {
    const p: Point = [92 + q.rand(600 + i) * 783, 36 + q.rand(100 + i) * 144];
    dot(c, p, 0.42 + 0.76 * q.rand(500 + i), ice, 0.42 + 0.33 * sin(i + 3 * a));
  }
}
function orbit(q: Shot) {
  const { c, t, edge, key } = q;
  const dome: XYZ = [0.18, 1.312, 0.67];
  night(q);
  const path = (u: number, track = 0): XYZ => {
    const arc = sin(PI * u);
    return [
      8.2 * (u - 0.5),
      1.676 + arc * (1.836 + 0.318 * q.v - 0.267 * abs(track)),
      0.121 + track * 0.874 + cos(PI * u) * (0.641 + track * 0.52),
    ];
  };
  for (let i = -2; i <= 2; i++) {
    stroke(
      c,
      curve(88, (u) => q.p(path(u, i))),
      i ? ice : key,
      i ? 1.08 : 1.85,
      i ? 0.28 : 0.78,
    );
    if (i) {
      const d = wrap(t * (i < 0 ? -1 : 1) + 0.43 * i);
      dot(c, q.p(path(d, i)), 2.4, ice, 0.74 * sin(PI * d));
    }
  }
  const u = wrap(t + 0.28 + 0.31 * q.v);
  const sat = path(u);
  const alpha = ease(min(u, 1 - u) * 8);
  const com = (v: number) => between(dome, sat, v);
  const top = q.p(sat);
  const beam = [
    q.project(-0.39, 0.362, 0.68),
    top,
    q.project(0.74, 0.362, 0.68),
  ];
  stroke(
    c,
    beam,
    key,
    0.75,
    alpha * 0.45,
    gradient(c, top, q.p(dome), [key + "00", key + "84"]),
  );
  q.stream(com, key, 0.88 * alpha, t * 3, 4, 1.97);
  const phi = -0.43 * cos(u * PI);
  const panel = (x: number, z: number): XYZ => [
    sat[0] + x * cos(phi),
    sat[1] + x * sin(phi) + z * 1.68,
    sat[2] + z,
  ];
  for (const side of [-1, 1]) {
    q.path([sat, panel(side * 0.718, 0)], bone, 2.09, alpha);
    const corner = (k: number, j: number) =>
      panel(side * (0.211 + 0.122 * k), j * 0.143);
    for (let i = 0; i < 5; i++)
      for (let j = -1; j <= 0; j++) {
        q.path(
          [
            corner(i, j),
            corner(i + 1, j),
            corner(i + 1, j + 1),
            corner(i, j + 1),
            corner(i, j),
          ],
          ice,
          0.9,
          alpha,
          (i + j) % 2 ? "#245986" : "#193561",
        );
      }
  }
  block(q, sat, [0.362, 0.34, 0.37], bronze, alpha);
  block(
    q,
    [sat[0], sat[1] + 0.206, sat[2]],
    [0.21, 0.087, 0.246],
    steel,
    alpha,
  );
  glow(c, top, 61, edge, alpha * 0.49);
  dot(c, top, 4.73, bone, alpha);
  q.ripple([0.18, 0.617, 0.67], 1.104, 0.79, key, 3);
  spark(c, q.p(dome), key, 3.68);
  if (q.has("ground"))
    for (const side of [-1, 1]) {
      q.stream(
        (v) => [
          0.18 + side * v * 2.41,
          1.312 - 0.27 * v + 0.34 * sin(PI * v),
          0.67,
        ],
        edge,
        q.active("ground"),
        2 * t,
        2,
      );
    }
  q.pin(dome, "Station");
  // A fixed point along the arc prevents a long leader crossing the sky.
  q.pin(path(0.827), "Orbit", true, edge);
  return (v: number) =>
    sin(tau * 32 * v) * sin(wrap(v + 0.28 + 0.31 * q.v) * PI) ** 2;
}

function weather(q: Shot) {
  const { t, c, key, a, edge } = q;
  const sun = q.project(2.283, 2.88, -0.681);
  glow(c, sun, 108, edge, 0.7);
  dot(c, sun, 28.11, "#ffd28d");
  for (let i = 0; i < 11; i++) {
    const at = (k: number): Point => [
      sun[0] + k * cos((tau * i) / 11 + a),
      sun[1] + k * sin((tau * i) / 11 + a),
    ];
    stroke(c, [at(34), at(41)], edge, 2.1, 0.73);
  }
  for (let j = 0; j < 4; j++) {
    const u = wrap(t + 0.247 * j + q.v);
    const alpha = ease(min(u, 1 - u) * 8);
    const x = 8.71 * (u - 0.5),
      z = 0.614 * sin(j * 2.653 + a);
    const y = 2.238 + 0.472 * q.rand(j + 99) + 0.126 * sin(a + j * 2);
    const radius = 0.726 + 0.21 * q.rand(200 + j);
    const rain = (0.5 + 0.5 * cos(a + j * 1.77)) * alpha;
    for (let i = 0; i < 34; i++) {
      const phase = wrap(t * 7 + q.rand(40 + i));
      const xx = x + radius * 0.74 * (2 * q.rand(i) - 1) - 0.184 * phase;
      const zz = z + q.rand(i + 70) * 0.54;
      const h = y - 0.24 - phase * 1.578;
      stroke(
        c,
        [q.project(xx, h, zz), q.project(xx + 0.011, h + 0.122, zz)],
        ice,
        1.32,
        0.74 * rain * sin(PI * phase),
      );
    }
    const center = q.project(x, y, z);
    const size = radius * q.unit;
    const base = center[1] + 0.19 * size;
    const cloud = gradient(
      c,
      [center[0], base - 0.88 * size],
      [center[0], base + 0.12 * size],
      ["#e5fdff", "#a0cbd9", "#537285"],
    );
    const lobes = [
      [-0.722, 0.212, 0.263],
      [-0.442, 0.322, 0.329],
      [-0.117, 0.507, 0.412],
      [0.31, 0.312, 0.351],
      [0.668, 0.188, 0.253],
    ];
    c.save();
    c.beginPath();
    for (const [dx, dy, r] of lobes) {
      const px = center[0] + dx * size,
        py = base - size * (dy + 0.046 * sin(a * 2 + dx * 4));
      c.moveTo(px + r * size, py);
      c.arc(px, py, r * size, 0, tau);
    }
    c.roundRect(
      center[0] - 0.837 * size,
      base - 0.323 * size,
      1.657 * size,
      0.391 * size,
      0.173 * size,
    );
    c.fillStyle = cloud;
    c.globalAlpha = alpha;
    c.fill();
    c.clip();
    for (let i = 0; i < 16; i++) {
      const f = (i - 8) / 8;
      const r =
        radius *
        (0.193 + 0.143 * q.rand(899 + i)) *
        (1.16 - 0.54 * abs(f)) *
        q.unit;
      const p = q.project(
        x + f * radius * 0.875,
        y + 0.17 * cos(PI * f) + 0.06 * sin(a * 3 + i),
        z,
      );
      const fog = c.createRadialGradient(p[0], p[1] - r * 0.52, 0, ...p, r);
      fog.addColorStop(0, "#def8ff");
      fog.addColorStop(0.67, "#91b3ca");
      fog.addColorStop(1, "#45607800");
      dot(c, p, r, fog, alpha * 0.31);
    }
    c.restore();
    glow(c, q.project(x, y - 0.24, z), 79, key, alpha * 0.16);
  }
  for (let k = 0; k < 3; k++) {
    const path = (u: number): XYZ => [
      (u - 0.5) * 6.941,
      1.707 + 0.191 * cos(7 * u + a + q.v) + 0.089 * k,
      1.4 + 0.27 * sin(u * tau + a + k * 0.44),
    ];
    q.stream(path, ice, k === 1 ? 0.77 : 0.36, t + k * 0.15, 3, 1.13);
  }
  q.pin([-1.66, 1.636, 1.37], "Wind");
  q.pin([2.283, 2.88, -0.681], "Sun", true, edge);
  return (v: number) =>
    0.48 * sin(tau * 3 * v) +
    0.19 * cos(v * tau * 7) +
    0.13 * sin(v * tau * 13 + q.v);
}

function route(q: Shot) {
  const { c, t, scene, key, edge } = q;
  const city = scene.variant === 6;
  const road: XYZ[] = [
    [-3, 0.124, 1],
    [-2, 0.124, 1],
    [-2, 0.124, 0],
    [-1, 0.124, 0],
    [-1, 0.124, -1],
    [0, 0.124, -1],
    [0, 0.124, 0],
    [0, 0.124, 1],
    [1, 0.124, 1],
    [2, 0.124, 1],
    [2, 0.124, 0],
    [3, 0.124, 0],
    [3, 0.124, -1],
  ];
  if (scene.seed % 2) road.reverse();
  const trail = (u: number): XYZ => {
    if (!city)
      return [
        2.215 * (u - 0.5) + 0.31 * sin(tau * u),
        0.731 + 0.236 * cos(4 * PI * u + q.v),
        1.86 - 3.445 * u,
      ];
    const f = Math.min(0.999999, u) * (road.length - 1),
      i = floor(f);
    return between(road[i], road[i + 1], wrap(f));
  };
  const time = 0.5 + 0.5 * sin(tau * t + q.v);
  const target = trail(time);
  const pin: XYZ = [target[0], target[1] + 1.254, target[2]];
  const path = curve(146, (v) => q.p(trail(v)));
  stroke(c, path, "#00161f", 6, 0.79);
  stroke(c, path, ice, 1.65, 0.79);
  stroke(
    c,
    curve(124, (v) => q.p(trail(v * time))),
    key,
    3.6,
    0.98,
  );
  for (let j = 0; j < 17; j++) {
    const d = j / 16;
    dot(c, q.p(trail(d)), 2.61, d < time ? bone : ice, 0.91);
  }
  for (const side of [-1, 1]) {
    q.stream(
      (v) => between([side * 2.936, 3.113 + 0.216 * side, -0.711], target, v),
      ice,
      0.56,
      t * 3 + side * 0.134,
      2,
      1.14,
    );
  }
  q.ripple(target, 0.86, 0.91, key, 5);
  const p = q.p(pin);
  const marker: Point[] = [
    [p[0] - 17, p[1] + 5],
    q.p(target),
    [p[0] + 17, p[1] + 5],
  ];
  stroke(c, marker, edge, 1.3, 1, edge);
  glow(c, p, 61, edge, 0.54);
  dot(c, p, 19, edge);
  dot(c, p, 10, "#193243");
  dot(c, p, 4.9, bone);
  q.pin(trail(0.05), "Track");
  q.pin(trail(0.95), "Route", true);
  return (v: number) => 0.81 * sin(v * tau + q.v) + 0.11 * cos(26 * tau * v);
}

function flight(q: Shot) {
  const { t, a, edge, c, key } = q;
  const pitch = 0.25 * cos(a * 3),
    roll = 0.35 * sin(a * 2);
  const position: XYZ = [
    1.891 * sin(a),
    2.66 + 0.257 * sin(3 * a),
    0.26 + 0.931 * cos(a),
  ];
  const at = (x: number, y: number, z: number): XYZ => [
    position[0] + x * cos(roll) - y * sin(roll),
    position[1] + x * sin(roll) + y * cos(roll) + z * sin(pitch),
    position[2] + z * cos(pitch),
  ];
  q.stream((u) => between(towers[0], position, u), key, 0.89, t * 3, 3);
  q.stream((u) => between(towers[3], position, u), edge, 0.8, t * 3, 4);
  for (const x of [-0.499, 0.499])
    for (const z of [-0.438, 0.438]) {
      const hub = at(x, 0, z);
      q.path([position, hub], bone, 4, 0.85);
      stroke(
        c,
        curve(52, (u) =>
          q.p(at(x + 0.26 * cos(tau * u), 0.031, z + 0.26 * sin(tau * u))),
        ),
        ice,
        2,
        0.8,
      );
      const s = (x * z > 0 ? 1 : -1) * a * 27;
      q.path(
        [
          at(x + 0.245 * cos(s), 0.041, z + 0.245 * sin(s)),
          at(x - 0.245 * cos(s), 0.041, z - 0.245 * sin(s)),
        ],
        key,
        4.11,
      );
    }
  for (const [x, y, z, color] of [
    [1.24, 0, 0, edge],
    [0, 1.01, 0, key],
    [0, 0, 1.24, ice],
  ] as const) {
    q.path([at(-x, -y, -z), at(x, y, z)], color, 1.56, 0.94);
    spark(c, q.p(at(x, y, z)), color, 2.71);
  }
  spark(c, q.p(position), edge, 9.2);
  q.pin(towers[0], "Radio");
  q.pin(position, "Attitude", true);
  return (u: number) => 0.64 * sin(tau * u * 2) + 0.31 * cos(3 * tau * u);
}

function radio(q: Shot) {
  const { t, c, a, scene, key, edge } = q;
  const mesh = q.has("mesh");
  const alternate = q.active("reroute");
  const start = 0,
    end = 3;
  const routes =
    scene.seed % 2
      ? [
          [0, 4, 2, 3],
          [0, 1, 5, 3],
        ]
      : [
          [0, 1, 2, 3],
          [0, 4, 5, 3],
        ];
  const arch = (a: number, b: number, u: number, amount: number): XYZ => {
    const p = between(towers[a], towers[b], u);
    p[1] += amount * sin(PI * u);
    return p;
  };
  for (const [i, pt] of towers.entries()) {
    const col = i === 0 ? ice : i === 3 ? key : edge;
    const power = i === 0 || i === 3 ? 1 : mesh ? 0.83 : 0.32;
    q.ripple(pt, 0.626, power, col, 4);
    spark(c, q.p(pt), col, 2.77 + 1.42 * power);
  }
  if (mesh) {
    for (const [i, route] of routes.entries()) {
      const amount = i === 0 ? 1 - alternate : alternate;
      const phase = wrap(t * 2 + 0.113 + q.rand(500) * 0.64);
      for (let j = 0; j < 3; j++) {
        const arc = (u: number) =>
          arch(route[j], route[j + 1], u, 0.674 + q.rand(j) * 0.483);
        const points = curve(64, (u) => q.p(arc(u)));
        stroke(c, points, i ? ice : key, 6, 0.22 * amount);
        stroke(c, points, i ? ice : key, 2.1, 0.23 + 0.74 * amount);
        const step = phase * 3 - j;
        if (step >= 0 && step <= 1) {
          const trail = curve(26, (u) =>
            q.p(arc(Math.max(0, step - 0.412 * u))),
          );
          stroke(
            c,
            trail,
            gradient(c, trail[0], trail[26], [bone, edge, edge + "00"]),
            3.65,
            amount,
          );
          glow(c, trail[0], 48, edge, amount * 0.93);
          dot(c, trail[0], 6, edge, amount);
          dot(c, trail[0], 3.3, bone, amount);
        }
      }
    }
  } else {
    const arc = (u: number) => arch(start, end, u, 0.85 + 0.39 * q.rand(1));
    for (let i = 0; i < 12; i++) {
      const path = curve(73, (u) => {
        const [x, y, z] = arc(u);
        const k = 0.39 * sin(u * PI) * (0.7 + 0.3 * cos(15 * u - a * 3));
        const phi = (tau * i) / 12 + u * 6 - a;
        return q.project(x, y + k * cos(phi), z + k * sin(phi));
      });
      stroke(c, path, i % 2 ? ice : key, 1.1, 0.27);
    }
    q.stream(arc, key, 0.93, t * 2, 4, 1.89);
    for (let k = 0; k < 8; k++) {
      const phase = wrap(k / 8 + t * 2 + 0.169 * q.v);
      const [x, y, z] = arc(phase);
      const r = sin(PI * phase) ** 0.62 * (0.46 + 0.226 * q.rand(k));
      stroke(
        c,
        curve(56, (u) =>
          q.project(x, y + r * cos(u * tau), z + r * sin(u * tau)),
        ),
        phase < 0.46 ? ice : key,
        1.51,
        0.79 * sin(PI * phase),
      );
    }
    for (const i of [1, 2, 4, 5]) {
      const p = i < 3 ? start : end;
      q.stream(
        (u) => arch(p, i, u, 0.367 + q.rand(i + 34) * 0.54),
        ice,
        0.27,
        t * 2 + i * 0.08,
        1,
        1.05,
      );
    }
  }
  q.pin(towers[start], mesh ? "First hop" : "Transmit");
  q.pin(towers[end], mesh ? "Destination" : "Receive", true);
  return (u: number) =>
    mesh
      ? bell((wrap(u * 6 + 0.08) - 0.5) * 5) * sin(u * tau * 32)
      : sin(tau * 29 * u + q.v * 5) *
        (0.23 + 0.68 * bell((wrap(u * 4) - 0.5) * 4));
}
export function landscape(q: Shot) {
  if (q.has("orbit")) return orbit(q);
  if (q.has("weather")) return weather(q);
  if (q.has("route")) return route(q);
  if (q.has("tilt")) return flight(q);
  return radio(q);
}
