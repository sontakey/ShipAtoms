import { type Shot, type XYZ } from "./motionCamera";
import type { Cue } from "./motionArt";
import { Rig } from "./motionRig";
import {
  ice,
  bone,
  wrap,
  tau,
  curve,
  stroke,
  spark,
  glow,
  dot,
  bell,
} from "./motionPaint";
const { sin, cos, PI } = Math;

function pulse(u: number) {
  const x = wrap(u);
  return (
    0.14 * bell((x - 0.23) * 19) -
    0.18 * bell((x - 0.338) * 52) +
    0.96 * bell((x - 0.38) * 47) -
    0.31 * bell((x - 0.43) * 37) +
    0.28 * bell((x - 0.642) * 13)
  );
}

// Show samples of the very same signal as the curve. No numerical scale,
// vital sign, diagnosis or live reading is inferred from a project.
export function signal(q: Shot, kind: Cue["kind"], t: number) {
  const a = t * tau,
    b = q.v * tau;
  switch (kind) {
    case "pulse":
      return pulse(t * (7 + (q.scene.seed % 4)) + q.v);
    case "air":
    case "moisture":
      return 0.44 * cos(a * 3 + b) + 0.24 * sin(a * 5) + 0.189 * sin(a * 33);
    case "tilt":
      return 0.68 * sin(5 * a + b) + 0.211 * cos(7 * a);
    case "pressure":
      return 0.51 * cos(6 * a + b) + 0.24 * sin(12 * a);
    case "heat":
      return 0.64 * sin(a * 2 + b) + 0.21 * sin(a * 3 + b) + 0.12 * cos(a * 13);
    case "digital":
      return 0.62 * Math.sign(sin(a * 19 + b) + sin(a * 6));
    default:
      return (
        0.53 * sin(a * (11 + (q.scene.seed % 8)) + b) +
        0.26 * sin(a * 26) +
        0.13 * cos(a * 41 + b)
      );
  }
}

function model(q: Shot, kind: Cue["kind"], opacity: number) {
  if (opacity < 0.005) return;
  const { t, c, a, key, edge } = q;
  const cx = -0.212,
    z = 0.748;
  const rig = new Rig(q, opacity);
  const beat = signal(q, kind, t);
  const heart = kind === "pulse";
  const motion = kind === "tilt";
  const heat = kind === "heat";
  const color = heart || heat ? edge : key;
  if (heart) {
    const yaw = 0.52 * sin(a) + q.spin;
    const r = 0.678 + 0.143 * beat;
    for (let j = 0; j < 42; j++)
      for (let i = 0; i < 109; i++) {
        const v = (i / 109) * tau,
          w = (j / 42) * tau;
        const x = r * sin(v) ** 3;
        const y =
          (r * (13 * cos(v) - 5 * cos(v * 2) - 2 * cos(v * 3) - cos(v * 4))) /
          17;
        const d = 0.36 * sin(w) * sin((PI * (i + 0.5)) / 109);
        rig.point(
          [
            cx + x * cos(w) * cos(yaw) - d * sin(yaw),
            1.04 + y,
            z + x * cos(w) * sin(yaw) + d * cos(yaw),
          ],
          0.83,
        );
      }
    const line = curve(104, (u) => {
      const v = tau * u;
      return q.project(
        cx + r * sin(v) ** 3 * cos(yaw),
        1.04 +
          (r * (13 * cos(v) - 5 * cos(v * 2) - 2 * cos(v * 3) - cos(v * 4))) /
            17,
        z + r * sin(v) ** 3 * sin(yaw),
      );
    });
    stroke(c, line, color, 6, 0.22 * opacity);
    stroke(c, line, color, 1.54, 0.88 * opacity);
    glow(c, q.project(cx, 1, z), 65, color, 0.24 * opacity);
  } else if (motion) {
    const angle = 0.53 * sin(5 * a + q.v * tau);
    const roll = 0.44 * cos(a * 2);
    const at = (x: number, y: number, d: number): XYZ => [
      cx + x * cos(angle) - y * sin(angle),
      1.127 + x * sin(angle) + y * cos(angle) + d * sin(roll),
      z + d * cos(roll),
    ];
    for (let i = 0; i < 3; i++) {
      const path = curve(76, (u) => {
        const p: XYZ = [0.692 * cos(tau * u), 0.692 * sin(tau * u), 0];
        if (i === 1) [p[0], p[2]] = [p[2], p[0]];
        if (i === 2) [p[1], p[2]] = [p[2], p[1]];
        return q.p(at(...p));
      });
      stroke(c, path, [ice, key, edge][i], 2.88, 0.92 * opacity);
      const v: XYZ = [0, 0, 0];
      v[i] = 0.918;
      q.path(
        [at(-v[0], -v[1], -v[2]), at(...v)],
        [ice, key, edge][i],
        1.69,
        opacity,
      );
      dot(c, q.p(at(...v)), 4.31, bone, opacity);
    }
    rig.ball([cx, 1.127, z], 0.306, 0.306, 0.306, 486);
  } else if (heat) {
    rig.bar([cx, 0.519, z], [cx, 1.786, z], 0.146, 0.146, 1450);
    rig.ball([cx, 0.577, z], 0.31, 0.31, 0.31, 916);
    q.path(
      [
        [cx, 0.519, z],
        [cx, 1.218 + 0.489 * beat, z],
      ],
      edge,
      6.16,
      opacity * 0.98,
    );
    for (let j = 0; j < 10; j++)
      q.path(
        [
          [cx + 0.23, 0.833 + 0.106 * j, z],
          [cx + (j % 3 ? 0.325 : 0.412), 0.833 + 0.106 * j, z],
        ],
        bone,
        1.36,
        0.79 * opacity,
      );
    glow(c, q.project(cx, 0.526, z), 62, edge, opacity * 0.62);
  } else {
    const compressed = kind === "pressure";
    const top = compressed ? 1.403 + beat * 0.38 : 1.781;
    for (let j = 0; j < 7; j++) {
      const u = j / 6;
      const r = compressed ? 0.623 : 0.21 + 0.473 * sin(PI * u);
      q.arc(
        [cx, 0.216 + top * u, z],
        r,
        color,
        opacity * (j % 6 === 0 ? 0.87 : 0.31),
        j % 6 === 0 ? 2.32 : 1,
      );
    }
    for (let i = 0; i < 2078; i++) {
      const u = wrap(t * 2 + q.rand(i)),
        phi = i * 2.39996 + a * ((i % 3) + 1);
      const radius =
        (0.31 + 0.364 * q.rand(i + 129)) *
        (0.95 + 0.21 * beat) *
        sin(PI * u) ** 0.56;
      rig.point([
        cx + radius * cos(phi),
        0.213 + top * u,
        z + radius * sin(phi),
      ]);
    }
  }
  rig.draw(color, 1.86);
  q.ripple([cx, 0.13, z], 1.071, opacity * 0.8, color, 5);
}

export function instrument(q: Shot) {
  const { scene, c, t, a, key, edge } = q;
  const probe = [1, 2].includes(scene.variant);
  const channels = scene.cues.filter(
    (cue) => !["scope", "digital", "spectrum"].includes(cue.kind),
  );
  const digital = q.has("digital") && !probe;
  const primary = channels[0]?.kind ?? "scope";
  const current = (u: number) => {
    if (channels.length < 2) return signal(q, primary, u);
    return channels.reduce(
      (sum, c) => sum + q.active(c.kind) * signal(q, c.kind, u),
      0,
    );
  };
  const screen = (u: number, v: number) =>
    q.project(-1.62 + 3.814 * u, 1.446 + 0.824 * v, -0.653);
  for (let i = 0; i <= 12; i++)
    stroke(
      c,
      [screen(i / 12, -1), screen(i / 12, 1)],
      ice,
      0.83,
      i % 3 === 0 ? 0.24 : 0.11,
    );
  for (let i = 0; i <= 8; i++)
    stroke(
      c,
      [screen(0, (i - 4) / 4), screen(1, (i - 4) / 4)],
      ice,
      0.84,
      i === 4 ? 0.39 : 0.17,
    );
  const p = (u: number) =>
    screen(
      u,
      current(t - 0.27 * (1 - u)) * (digital ? 0.52 : 0.9) +
        (digital ? 0.41 : 0),
    );
  const trace = curve(232, p);
  stroke(c, trace, key, 9.35, 0.13);
  stroke(c, trace, key, 3.6, 0.34);
  stroke(c, trace, bone, 1.59, 0.96);
  for (let i = 0; i < 16; i++) {
    const u = (i + 0.5) / 16;
    stroke(c, [screen(u, digital ? 0.41 : 0), p(u)], edge, 1.16, 0.47);
    dot(c, p(u), 3.1, edge, 0.98);
    if (i % 4 === 0) glow(c, p(u), 22, edge, 0.55);
  }
  spark(c, trace[232], key, 4.26);
  if (digital) {
    const samples = curve(216, (u) =>
      screen(u, -0.563 + 0.288 * signal(q, "digital", t - 0.27 * (1 - u))),
    );
    stroke(c, samples, ice, 2.13, 0.93);
  }
  for (let j = 0; j < 3; j++) {
    const angle = 0.982 * sin(a * (j + 1) + q.v * 4);
    q.path(
      [
        [-2.312, 0.67 + j * 0.756, -0.521],
        [
          -2.312 + 0.176 * sin(angle),
          0.67 + j * 0.756 + 0.176 * cos(angle),
          -0.521,
        ],
      ],
      j === 1 ? key : edge,
      2.81,
    );
  }
  if (probe) {
    for (const cue of channels)
      model(q, cue.kind, channels.length === 1 ? 1 : q.active(cue.kind));
  } else {
    for (let i = 0; i < 24; i++) {
      const x = (i - 11.5) * 0.186;
      const start: XYZ = [x, 0.235, 1.288];
      const end: XYZ = [
        x,
        0.235,
        0.844 - 0.417 * current(t - 0.012 * (23 - i)),
      ];
      q.path([start, end], i % 4 ? key : edge, 5.92, 0.83);
      glow(c, q.p(end), 13, key, 0.63);
    }
  }
  q.pin(
    probe ? [-0.731, 0.499, 0.748] : [-2.314, 1.429, -0.523],
    probe ? "Sensor" : "Input",
  );
  q.pin([2.118, 1.334, -0.653], "Samples", true, edge);
  return current;
}
