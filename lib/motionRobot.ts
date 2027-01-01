import { type Shot, type XYZ, between, ease, mix } from "./motionCamera";
import { hinge, Rig } from "./motionRig";
import { block, bronze, steel, marine, shaft } from "./motionSolid";
import { ice, tau, stroke, spark, dot, glow, curve, wrap } from "./motionPaint";
const { cos, sin, PI, hypot } = Math;

function joint(q: Shot, p: XYZ, r: number, near = true) {
  const { c, key, edge } = q;
  const point = q.p(p),
    s = r * q.unit;
  const light = c.createRadialGradient(
    point[0] - s * 0.32,
    point[1] - s * 0.46,
    1,
    ...point,
    s,
  );
  for (const [i, col] of [
    "#d3e1db",
    "#89a3aa",
    "#305361",
    "#10212d",
    "#81a29a",
  ].entries())
    light.addColorStop(i * 0.25, col);
  dot(c, point, s, light);
  dot(c, point, 0.63 * s, "#0a2633");
  const color = near ? key : edge;
  glow(c, point, s * 1.6, color, 0.54);
  dot(c, point, 0.284 * s, color);
}

function linkage(q: Shot, a: XYZ, b: XYZ, r: number, near = true) {
  shaft(q, a, b, r, near ? steel : bronze);
  const p = between(a, b, 0.23),
    end = between(a, b, 0.77);
  shaft(q, p, end, r * 1.128, near ? marine : steel);
  q.path([p, end], near ? q.key : ice, 1.8, 0.89);
}

// Match the surface speed to the planted half of each stride. Opposite
// legs have the same stroke with a half-cycle offset.
function gait(q: Shot) {
  const { c, t, scene, key, edge } = q;
  const quad = scene.variant === 2;
  const n = 4 + (scene.seed % 3);
  const beat = wrap(t * n + 0.14 + q.rand(71) * 0.26);
  const span = quad ? 0.739 + 0.098 * q.rand(39) : 0.85 + 0.232 * q.rand(39);
  const pitch = span / 2.5;
  const floor = 0.366;
  const pressure = (u: number) => ease(Math.min(u, 0.5 - u) * 14);
  const stride = (u: number) => 0.5 - 2 * u + 2 * ease(2 * u - 1);
  const belt = 0.19;
  const center: XYZ = [
    0.059 * sin(2 * tau * beat),
    floor + (quad ? 1.07 : 1.432) + 0.053 * sin(2 * tau * beat),
    belt + 0.09 * cos(tau * beat),
  ];
  q.path(
    [
      [-2.347, floor, belt],
      [2.347, floor, belt],
    ],
    ice,
    1.05,
    0.37,
  );
  for (let i = -9; i <= 9; i++) {
    const x = pitch * (i - wrap(5 * beat));
    if (Math.abs(x) > 2.39) continue;
    const g = ease((2.396 - Math.abs(x)) * 4);
    q.path(
      [
        [x, floor, belt - 1.139],
        [x, floor, belt + 1.139],
      ],
      ice,
      0.93,
      0.25 * g,
    );
    for (const s of [-1, 1])
      q.path(
        [
          [x, floor, belt + s * 0.866],
          [x, floor, belt + s * 1.135],
        ],
        key,
        2.11,
        0.72 * g,
      );
  }
  const spine = new Rig(q);
  const [cx, cy, cz] = center;
  const height = quad ? 0.357 : 0.662;
  if (quad)
    spine.bar(
      [cx - 0.83, cy, cz],
      [cx + 0.83, cy, cz],
      0.293,
      0.34,
      2228,
      1.18,
    );
  else
    spine.bar(
      [cx, cy - 0.025, cz],
      [cx + 0.086, cy + 0.519, cz],
      0.311,
      0.356,
      1587,
      1.28,
    );
  const neck: XYZ = [cx + (quad ? 0.803 : 0.184), cy + height - 0.087, cz];
  spine.bar(center, neck, 0.136, 0.14, 428);
  const head: XYZ = [neck[0] + 0.193, neck[1] + 0.162, neck[2]];
  spine.ball(head, 0.347, 0.292, 0.364, 1133);
  const rear: XYZ[] = [];
  for (let i = 0; i < (quad ? 4 : 2); i++) {
    const front = i % 2 === 1;
    if (i === (quad ? 2 : 1)) {
      glow(c, q.p(head), 79, "#041221", 0.89);
      for (let k = -3; k <= 3; k++) {
        const theta = k * 0.377;
        q.arc(
          [head[0], head[1] + 0.292 * sin(theta), head[2]],
          0.354 * cos(theta),
          key,
          0.67,
          1.2,
        );
      }
      for (let k = 0; k < 8; k++) {
        const u = k / 7;
        const path = quad
          ? curve(48, (v) =>
              q.project(
                cx - 0.83 + 1.66 * u,
                cy + 0.302 * cos(v * tau),
                cz + 0.354 * sin(v * tau),
              ),
            )
          : curve(48, (v) =>
              q.project(
                cx + u * 0.086 + 0.344 * cos(v * tau),
                cy - 0.021 + u * 0.543,
                cz + 0.435 * sin(v * tau),
              ),
            );
        stroke(c, path, key, 1.18, 0.64);
      }
      spine.draw(key, 1.93);
      q.path([center, [cx, floor, cz]], edge, 1.25, 0.76);
      q.ripple([cx, floor, cz], 0.411, 0.78, edge, 5);
      spark(c, q.p(center), edge, 4.38);
      const eye: XYZ = [head[0] + 0.226, head[1] + 0.068, head[2] + 0.235];
      spark(c, q.p(eye), key, 4.09);
    }
    const side = quad ? (i < 2 ? -1 : 1) : i === 0 ? -1 : 1;
    const offset = quad ? (front ? 0.673 : -0.673) : 0;
    const u = wrap(beat + 0.5 * ((i + (quad && side === 1 ? 1 : 0)) % 2));
    const lift = sin(PI * ease((u - 0.5) * 2));
    const x = offset + span * stride(u);
    const z = belt + side * (quad ? 0.374 : 0.327);
    const foot: XYZ = [x, floor + 0.117 + lift * 0.328, z];
    const hip: XYZ = [cx + offset, cy, cz + side * 0.29];
    const knee = hinge(hip, foot, quad ? 0.591 : 0.761, quad && front ? -1 : 1);
    const radius = quad ? 0.087 : 0.119;
    linkage(q, hip, knee, radius, side === 1);
    linkage(q, knee, foot, radius * 0.84, side === 1);
    for (const p of [hip, knee, foot]) joint(q, p, radius * 1.43, side === 1);
    block(
      q,
      [x + 0.078, foot[1] - 0.056, z],
      [0.472, 0.122, 0.257],
      side === 1 ? steel : bronze,
    );
    const touch: XYZ = [x + 0.078, floor, z];
    const amount = pressure(u);
    q.arc(touch, 0.31, key, amount, 1.82);
    glow(c, q.p(touch), 38, key, amount * 0.67);
    const path = curve(46, (v) =>
      q.project(
        offset + span * stride(v),
        floor + 0.025 + 0.317 * sin(PI * ease((v - 0.5) * 2)),
        z,
      ),
    );
    stroke(c, path, side === 1 ? key : edge, 1.35, 0.54);
    rear.push(foot);
  }
  q.pin(center, "Center of mass", false, edge);
  q.pin(rear.at(-1)!, "Footfall", true);
  return (u: number) =>
    0.89 * cos(tau * n * u + 0.87) * (0.71 + 0.29 * cos(tau * u * 2 * n));
}

function arm(q: Shot) {
  const { a, key, c, edge } = q;
  const from = -0.832,
    to = 1.136;
  const shift = 0.5 - 0.5 * cos(a);
  const active = ease((shift - 0.14) / 0.72);
  const lift = ease((Math.abs(sin(a)) - 0.142) / 0.567);
  const h = 0.63 + q.rand(17) * 0.528;
  const base: XYZ = [-1.462, 0.13, 0.262],
    shoulder: XYZ = [-1.462, 0.799, 0.262];
  const wrist: XYZ = [
    1.697 - 0.34 * lift,
    0.889 + h * lift,
    mix(from, to, active),
  ];
  const length = 1.857;
  const dx = wrist[0] - shoulder[0],
    dz = wrist[2] - shoulder[2],
    r = hypot(dx, dz);
  const [along, y] = hinge([0, shoulder[1], 0], [r, wrist[1], 0], length);
  const elbow: XYZ = [
    shoulder[0] + (along * dx) / r,
    y,
    shoulder[2] + (along * dz) / r,
  ];
  q.ripple(base, 0.989, 0.76, key, 6);
  for (const z of [from, to])
    q.ripple([1.697, 0.133, z], 0.736, 0.58, z === from ? edge : key);
  const trace = curve(84, (u) => {
    const v = ease((Math.abs(sin(PI * u)) - 0.142) / 0.567);
    const k = ease((0.5 - 0.5 * cos(PI * u) - 0.14) / 0.72);
    return q.project(1.697 - 0.34 * v, 0.889 + h * v, mix(from, to, k));
  });
  stroke(c, trace, ice, 1.62, 0.52);
  shaft(q, [-1.462, 0.386, 0.262], shoulder, 0.27, steel);
  linkage(q, shoulder, elbow, 0.162);
  linkage(q, elbow, wrist, 0.14, false);
  for (const point of [shoulder, elbow, wrist]) joint(q, point, 0.219);
  const body: XYZ = [wrist[0], wrist[1] - 0.533, wrist[2]];
  const dropped = ease((0.159 - Math.abs(sin(a))) * 15);
  block(q, body, [0.493, 0.452, 0.47], bronze);
  for (const sign of [-1, 1]) {
    const x = wrist[0] + sign * (0.302 + dropped * 0.124);
    const top: XYZ = [x, wrist[1] - 0.202, wrist[2]];
    shaft(q, wrist, top, 0.051, steel);
    block(q, [x, wrist[1] - 0.402, wrist[2]], [0.113, 0.404, 0.179], steel);
    q.path(
      [
        [x, wrist[1] - 0.311, wrist[2] + 0.091],
        [x, wrist[1] - 0.551, wrist[2] + 0.091],
      ],
      key,
      2.55,
      0.92,
    );
  }
  glow(c, q.project(body[0], 0.132, body[2]), 67, edge, 0.42);
  q.pin(shoulder, "Pivot");
  q.pin(wrist, "Tool tip", true);
  return (u: number) => 0.76 * cos(u * tau) + 0.21 * sin(3 * tau * u + q.v * 2);
}

export function robot(q: Shot) {
  return q.has("gait") ? gait(q) : arm(q);
}
