import { type Shot, type XYZ, ease } from "./motionCamera";
import {
  curve,
  glow,
  stroke,
  dot,
  ice,
  bone,
  tau,
  bell,
  wrap,
  gradient,
} from "./motionPaint";
import { speaker } from "./motionSpeech";
const { sin, cos } = Math;

// A peak decays more slowly than its band. All channels use the same clock
// as the turntable, the note attacks and the displacement of the two cones.
export function record(q: Shot) {
  const { c, t, a, scene, key, edge } = q;
  const keys = scene.variant % 2 === 1;
  const bands = q.active("spectrum");
  const beat = (u: number) => bell((wrap(u * 16 + 0.38) - 0.5) * 4);
  const level = (u: number) => 0.76 * q.envelope(u) + 0.24 * beat(u);
  const wave = (u: number) =>
    level(u) * (1.13 * sin(tau * 33 * u) + 0.58 * sin(tau * 49 * u + q.v * 6));
  const monitor = (x: number, y: number) => q.project(x, y + 1.685, -0.866);
  // Leave the near speaker in front of the end of the glass.
  const off = -Math.tan(q.spin) * 0.43;
  const width = 3.44 - 2 * Math.abs(off);
  const at = (u: number, h: number) => monitor(off + width * (u - 0.5), h);
  glow(c, at(0.5, 0), 150, key, 0.128);
  for (let j = 0; j <= 6; j++)
    stroke(
      c,
      [at(0, -0.63 + 0.21 * j), at(1, -0.63 + 0.21 * j)],
      ice,
      0.88,
      0.17,
    );
  const n = 28 + (scene.seed % 10);
  const amp = (u: number, v: number) => {
    const x = v * tau;
    const p = 0.3 + 0.19 * sin(x * 2 + q.v * tau);
    const b = 0.66 + 0.19 * cos(x * 3);
    const floor = 0.125 + 0.08 * sin(22 * u + x * 6);
    return (
      floor +
      (0.51 + 0.57 * level(v - u * 0.044)) *
        (0.81 * bell(6 * (u - p)) +
          0.6 * bell(7 * (u - b)) +
          0.31 * bell(7 * (u - 0.87)))
    );
  };
  const column = gradient(c, at(0, -0.64), at(0, 0.59), [
    ice,
    key,
    "#faffae",
    edge,
  ]);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const base = -0.63;
    const height = (v: number) =>
      (0.84 + 0.22 * bands) * amp(u, v) * (0.65 + 0.36 * q.rand(i));
    const h = height(t),
      peak = Math.max(h, height(t - 0.024) * 0.96, height(t - 0.057) * 0.83);
    stroke(
      c,
      [at(u, base), at(u, base + h)],
      column,
      ((width * q.unit) / n) * 0.73,
      0.94,
    );
    stroke(
      c,
      [at(u, base), at(u, base + h)],
      column,
      ((width * q.unit) / n) * 1.76,
      0.128,
    );
    const mark = base + peak + 0.041;
    stroke(c, [at(u - 0.009, mark), at(u + 0.009, mark)], bone, 1.62, 0.8);
  }
  const line = curve(168, (u) =>
    at(u, 0.424 - 0.128 * bands + 0.215 * wave(t - (1 - u) * 0.213)),
  );
  stroke(c, line, ice, 7, 0.16);
  stroke(c, line, bone, 1.76, 0.96);
  if (keys) {
    for (let j = 0; j < 21; j++) {
      const x = (j - 10) * 0.163;
      let light = 0;
      for (let k = 0; k < 16; k++) {
        const age = wrap(t - k / 16 + 0.01);
        const note = Math.floor(q.rand(40 + k) * 14);
        if (j === note || j === note + 4 || j === note + 7)
          light = Math.max(light, ease(age * 100) * ease((0.128 - age) * 11));
      }
      const p = (z: number) => q.project(x, 0.46, z);
      const color = j % 3 ? key : edge;
      stroke(c, [p(1.137), p(1.543)], color, 11, 0.94 * light);
      glow(c, p(1.29), 42, color, 0.76 * light);
      dot(c, q.project(x, 0.372, 0.034), 4.3, bone, 0.75 * light);
    }
  } else {
    const vinyl = (r: number, u: number) =>
      q.project(-0.435 + r * cos(u), 0.548, 0.499 + r * sin(u));
    for (let i = 0; i < 17; i++) {
      const r = 0.389 + i * 0.041;
      const phase = 4 * a + q.rand(i) * tau;
      // The pickup hides part of the grooves below its head.
      stroke(
        c,
        curve(88, (u) => vinyl(r, 1.01 + u * 5.455)),
        ice,
        0.72,
        0.167 + (i % 4 === 0 ? 0.11 : 0),
      );
      const dash = curve(18, (u) => vinyl(r, phase + 0.82 * u));
      stroke(
        c,
        dash,
        ice,
        1,
        0.26 * (1 - bell((wrap(phase / tau + 0.47) - 0.5) * 9)),
      );
    }
    for (let j = 0; j < 4; j++) {
      const phase = 4 * a + (j * tau) / 4;
      stroke(
        c,
        curve(18, (u) => vinyl(0.26, phase + u * 0.71)),
        j % 2 ? bone : edge,
        2,
        0.87,
      );
    }
    glow(c, q.project(0.182, 0.558, 0.949), 27, edge, 0.34 + level(t) * 0.6);
  }
  for (const side of [-1, 1]) {
    const x = side * 2.689,
      color = side > 0 ? key : ice;
    const energy = level(t + 0.013 * side);
    const cone: XYZ = [x, 0.783, 0.647];
    speaker(q, cone, 0.491, 0.46 + 0.58 * energy);
    for (const [y, r] of [
      [0.783, 0.49],
      [1.722, 0.243],
    ]) {
      const ring = curve(64, (u) =>
        q.project(x + r * cos(tau * u), y + r * sin(tau * u), 0.625),
      );
      stroke(c, ring, color, 7, 0.1 + 0.19 * energy);
      stroke(c, ring, color, 1.56, 0.39 + 0.52 * energy);
    }
    for (let i = 0; i < 16; i++) {
      const j = Math.floor(i / 4);
      const pad = q.project(
        side * 2.756 + ((i % 4) - 1.5) * 0.266,
        0.29,
        0.919 + j * 0.222,
      );
      const strength = bell(
        (wrap(t * 2 + q.rand(i + side * 17 + 73)) - 0.5) * 13,
      );
      if (strength > 0.005) {
        stroke(
          c,
          [
            [pad[0] - 6, pad[1] - side * 0.51],
            [pad[0] + 6, pad[1] + side * 0.51],
          ],
          j % 2 ? edge : color,
          5,
          strength,
        );
        glow(c, pad, 25, j % 2 ? edge : color, 0.8 * strength);
      }
    }
  }
  q.pin([-3.14, 0.86, 0.63], "Audio");
  q.pin([off + width * 0.46, 1.89, -0.866], "Bands", true);
  return wave;
}
