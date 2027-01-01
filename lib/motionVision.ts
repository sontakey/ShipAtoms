import { type Shot, type XYZ, between } from "./motionCamera";
import {
  type Point,
  ice,
  bone,
  tau,
  curve,
  stroke,
  gradient,
  glow,
  dot,
  wrap,
  spark,
} from "./motionPaint";
const { sin, cos, PI } = Math;

// Both the subject and its sampled frame use one articulated mesh. The
// second view takes snapshots at discrete times and snaps to the pixel grid.
function butterfly(q: Shot, time: number, frame: boolean) {
  const { c, edge, key } = q;
  const a = time * tau,
    angle = -0.14 + 0.39 * sin(2 * a);
  const x = 0.439 * sin(a * 2 + q.v * 5),
    y = 0.203 * cos(3 * a);
  const flap = 0.5 + 0.5 * sin((9 + (q.scene.seed % 4)) * a + q.v * tau);
  const wing = 0.145 + 1.054 * flap;
  const tilt = 0.181 * sin(a * 3) + 0.123;
  const snap = (v: number) => Math.round(28 * v) / 28;
  const position = (side: number, u: number, v: number): Point => {
    const r = side * u * cos(wing);
    const dx = r * cos(angle) - v * sin(angle),
      dy = r * sin(angle) + v * cos(angle);
    const depth = u * sin(wing);
    if (frame)
      return q.project(
        1.811 + snap((x + dx) * 0.741),
        1.658 + snap((y + dy) * 0.741),
        -0.486,
      );
    const f = q.spin + tilt;
    return q.project(
      -1.804 + x + dx * cos(f) + depth * sin(f),
      1.637 + y + dy,
      0.114 + depth * cos(f) - dx * sin(f),
    );
  };
  for (const s of [-1, 1]) {
    const p = (u: number, v: number) => position(s, u, v);
    const mesh = [
      [0.04, 0.263],
      [0.431, 0.69],
      [0.792, 0.86],
      [1.097, 0.781],
      [1.163, 0.524],
      [1.029, 0.199],
      [0.711, -0.033],
      [0.902, -0.31],
      [0.849, -0.626],
      [0.61, -0.798],
      [0.27, -0.643],
      [0.065, -0.343],
    ];
    const mid = p(0.126, 0.029);
    const outline = mesh.map(([u, v]) => p(u, v));
    stroke(
      c,
      [...outline, outline[0]],
      bone,
      frame ? 1 : 2.53,
      0.98,
      "#112e42",
    );
    for (let j = 0; j < mesh.length - 1; j++) {
      const [u, v] = mesh[j],
        [uu, vv] = mesh[j + 1];
      const upper = j < 6,
        ink = upper ? edge : key;
      const shade = gradient(c, mid, p(u, v), [
        "#132538",
        j % 2 ? ink : upper ? "#e8723f" : "#10b4b2",
        bone,
      ]);
      const path = [mid, p(u * 0.9, v * 0.89), p(uu * 0.897, vv * 0.89), mid];
      stroke(c, path, "#214150", frame ? 0.89 : 1.34, 0.99, shade);
      if (j % 3 !== 1)
        dot(
          c,
          p((u + uu) * 0.455, (v + vv) * 0.444),
          frame ? 1.66 : 2.89,
          bone,
          0.89,
        );
    }
    for (const [u, v] of [
      [0.683, 0.389],
      [0.544, -0.361],
    ]) {
      const patch = (r: number) =>
        curve(24, (t) => p(u + r * cos(t * tau), v + r * 1.19 * sin(t * tau)));
      stroke(c, patch(0.129), bone, 1.08, 0.96, "#133047");
      stroke(c, patch(0.073), ice, 0.86, 0.96, v > 0 ? key : edge);
    }
    stroke(
      c,
      curve(19, (u) => p(0.222 * u * u, 0.216 + 0.36 * u)),
      bone,
      1.51,
      0.94,
    );
    dot(c, p(0.222, 0.576), 2.37, edge);
  }
  const head = position(1, 0, 0.263),
    tail = position(1, 0, -0.517);
  stroke(c, [head, tail], "#0c293a", frame ? 5.86 : 9.34);
  stroke(c, [head, tail], bone, frame ? 1.6 : 2.48, 0.8);
  if (!frame) glow(c, head, 32, key, 0.38);
  return [1.811 + 0.741 * x, 1.658 + 0.741 * y] as const;
}

export function vision(q: Shot) {
  const { t, c, edge, key } = q;
  const capture = 1 / (q.has("stream") ? 88 : 56);
  // The camera holds its last exposure across the cut, independent of
  // the scan line. Delay the preview by half an exposure.
  const sample = (Math.floor(t / capture + 0.5) - 0.5) * capture;
  const lens: XYZ = [-0.612, 0.654, 1.226];
  const target: XYZ = [
    -1.804 + 0.439 * sin(2 * q.a + q.v * 5),
    1.637 + 0.203 * cos(3 * q.a),
    0.114,
  ];
  q.ripple([-1.804, 0.131, 0.114], 1.21, 0.64, key, 3);
  for (let i = 0; i < 6; i++) {
    const angle = (tau * i) / 6;
    const p: XYZ = [
      target[0] + 0.811 * cos(angle),
      target[1] + 0.597 * sin(angle),
      target[2],
    ];
    q.path([lens, p], ice, 1.11, 0.29);
  }
  const cone = [
    q.p(lens),
    q.project(target[0] - 0.69, target[1] + 0.36, target[2]),
    q.project(target[0] + 0.73, target[1] + 0.41, target[2]),
  ];
  stroke(
    c,
    cone,
    ice,
    1,
    0.26,
    gradient(c, q.p(lens), q.p(target), [ice, "#55cdff00"]),
  );
  butterfly(q, t, false);
  const panel = (x: number, y: number) =>
    q.project(1.811 + x, 1.658 + y, -0.487);
  c.save();
  stroke(
    c,
    [
      panel(-1.458, -0.92),
      panel(1.458, -0.92),
      panel(1.458, 0.92),
      panel(-1.458, 0.92),
    ],
    ice,
    0.8,
    0.4,
  );
  c.clip();
  const [x, y] = butterfly(q, sample, true);
  const p = (dx: number, dy: number) => q.project(x + dx, y + dy, -0.486);
  for (const s of [-1, 1])
    for (const r of [-1, 1]) {
      stroke(
        c,
        [
          p(0.712 * s, 0.742 * r),
          p(0.957 * s, 0.742 * r),
          p(0.957 * s, 0.528 * r),
        ],
        key,
        2.73,
        0.95,
      );
    }
  for (let j = 0; j < 49; j++) {
    const u = 0.881 - j * 0.036;
    stroke(c, [panel(-1.461, u), panel(1.461, u)], "#031723", 1.32, 0.39);
  }
  const sweep = wrap(t * 4 + 0.47);
  const scan = 0.867 - sweep * 1.736;
  stroke(
    c,
    [panel(-1.46, scan), panel(1.46, scan)],
    key,
    3.17,
    0.62 * Math.min(1, 12 * sweep, 12 * (1 - sweep)),
  );
  c.restore();
  q.stream(
    (u) => {
      const pos = between([0.352, 0.667, 1.321], [2.266, 0.72, -0.485], u);
      return [pos[0], pos[1] - 0.37 * sin(u * PI), pos[2] + 0.67 * sin(u * PI)];
    },
    edge,
    0.81,
    t * 2,
    3,
  );
  spark(c, q.p(lens), ice, 4.87);
  for (let i = 0; i < 8; i++)
    glow(
      c,
      q.project(1.049 + 0.302 * i, 0.376, 1.091),
      25,
      key,
      0.5 + 0.5 * cos(4 * q.a - i),
    );
  q.pin([-2.91, 0.138, 0.44], "Subject");
  q.pin([3.157, 1.447, -0.487], q.has("stream") ? "Stream" : "Frame", true);
  return (u: number) =>
    0.678 * sin(tau * u * 10 + q.v) + 0.23 * sin(tau * u * 21);
}
