import { type Shot, type XYZ, between, ease } from "./motionCamera";
import {
  bone,
  ice,
  tau,
  wrap,
  bell,
  dot,
  glow,
  stroke,
  curve,
} from "./motionPaint";
const { sin, abs, min } = Math;

// Isometric teaching coupon with two separated fans of tracks. Each bend
// has a 45 degree approach. Keep the increasing pin order on both sides.
export function circuit(q: Shot) {
  const { t, a, c, scene, key, edge } = q;
  const fab = q.active("digital"),
    traces = q.active("traces");
  const offset = q.rand(94) * 0.217;
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const k = j - 3.5;
      const input: XYZ = [side * 2.907, 0.226, k * 0.419];
      const pin: XYZ = [side * 1.218, 0.253, k * 0.245];
      const dx = Math.abs(input[2] - pin[2]);
      const turn = 1.651 + 0.187 * abs(k) + 0.124 * q.rand(j + 81 * side);
      const nodes: XYZ[] = [
        input,
        [side * (turn + dx / 2), 0.19, k * 0.419],
        [side * (turn - dx / 2), 0.19, k * 0.245],
        pin,
      ];
      const total = 1.689 + dx * (Math.SQRT2 - 1),
        start = 2.907 - turn - dx / 2;
      const path = (u: number) => {
        const d = total * (side < 0 ? u : 1 - u);
        if (d < start) return between(nodes[0], nodes[1], d / start);
        if (d < start + dx * Math.SQRT2)
          return between(nodes[1], nodes[2], (d - start) / (dx * Math.SQRT2));
        return between(
          nodes[2],
          nodes[3],
          (d - start - dx * Math.SQRT2) / (turn - dx / 2 - 1.218),
        );
      };
      const color = side < 0 ? key : edge;
      const phase = wrap(t * 2 + offset + 0.083 * j - (side > 0 ? 0.33 : 0));
      const live = bell((phase - 0.5) * 3.41);
      const strength = 0.41 + 0.51 * live;
      q.path(nodes, "#08171c", 8.1, 0.91);
      q.path(nodes, "#cc8046", 5.49, 0.82);
      q.path(nodes, "#ffd5a1", 1.51, 0.87);
      const begin = side < 0 ? input : pin;
      const end = side < 0 ? pin : input;
      const u = ease(phase * 1.23);
      const line = curve(36, (d) => q.p(path(u * d)));
      stroke(c, line, color, 6.74, live * 0.64);
      stroke(c, line, bone, 1.47, live * 0.94);
      const entry = ease(min(phase, 0.825 - phase) * 11);
      if (entry > 0) {
        const tip = line[36];
        glow(c, tip, 33, color, 0.81 * entry);
        dot(c, tip, 4.42, color, entry);
        dot(c, tip, 2.24, bone, entry);
      }
      glow(c, q.p(begin), 42, color, 0.48 * bell((phase - 0.14) * 8));
      glow(c, q.p(end), 46, color, 0.65 * bell((phase - 0.76) * 9));
      q.arc(input, 0.141, color, strength, 2.3);
      if (j % 3 === scene.seed % 3) {
        const via = nodes[2];
        q.arc(via, 0.066, edge, 0.96, 2.45);
        dot(c, q.p(via), 2.22, "#171d24");
      }
      for (const sign of [-1, 1]) {
        const offsetZ = sign * (1.343 + (j % 2) * 0.095);
        const x = (j - 3.5) * 0.245;
        const strip: XYZ[] = [
          [x, 0.257, 1.223 * sign],
          [x, 0.19, offsetZ],
          [(j - 3.5) * 0.307, 0.19, sign * 1.538],
        ];
        q.path(strip, edge, 1.49, 0.38 + 0.26 * live);
      }
    }
  }
  // Address strobes arrive at the package in the same order as the sweep.
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 12; i++) {
      const p = q.project((j - 5.5) * 0.123, 0.474, (i - 5.5) * 0.123);
      const strength =
        0.36 +
        0.56 * bell((wrap(2 * t + offset + i * 0.013 - 0.041 * j) - 0.5) * 7);
      const lit = 0.17 + 0.83 * q.rand(i * 12 + j + 200);
      dot(c, p, 2.49, i % 4 === 0 ? edge : key, lit * strength);
    }
  for (let j = 0; j < 4; j++) {
    const p = q.project(-0.63 + 0.203 * j, 0.479, -0.615);
    glow(c, p, 42, key, traces * 0.36);
  }
  const u = 0.5 + 0.5 * sin(a + q.v);
  const x = (u - 0.5) * 6.373;
  if (q.has("digital")) {
    q.path(
      [
        [x, 0.57, -1.88],
        [x, 0.57, 1.88],
      ],
      ice,
      2.5,
      0.22 + 0.68 * fab,
    );
    q.path(
      [
        [x, 0.19, -1.88],
        [x, 0.57, -1.88],
        [x, 0.57, 1.88],
        [x, 0.19, 1.88],
      ],
      ice,
      1,
      0.69 * fab,
      ice + "30",
    );
  }
  q.pin([-2.907, 0.235, 0.6285], "Pad");
  q.pin([1.937, 0.197, -0.625], "Trace", true, edge);
  return (v: number) =>
    0.69 *
    Math.sign(sin(tau * 22 * v + 0.43)) *
    bell((wrap(6 * v + offset) - 0.5) * 3.1);
}
