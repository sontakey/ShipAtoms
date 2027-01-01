import { type Shot, type XYZ, between, ease } from "./motionCamera";
import {
  ice,
  bone,
  tau,
  wrap,
  stroke,
  curve,
  spark,
  dot,
  glow,
  gradient,
} from "./motionPaint";
const { sin, cos, PI } = Math;

export function power(q: Shot) {
  const { t, a, c, scene, key, edge } = q;
  const sun = scene.variant === 0;
  const source: XYZ = sun ? [-2.416, 0.47, -0.219] : [-2.4, 1.231, 0.556];
  const level = (u: number) =>
    0.52 -
    0.29 * cos(tau * u + q.v * 3.6) -
    0.129 * sin(2 * tau * u) +
    0.058 * sin(5 * tau * u);
  const charge = level(t);
  if (sun) {
    const solar: XYZ = [-2.45 + 0.741 * sin(a), 2.626 + 0.227 * cos(a), -0.168];
    const p = q.p(solar);
    glow(c, p, 102, edge, 0.61);
    dot(
      c,
      p,
      35,
      gradient(
        c,
        [p[0], p[1] - 35],
        [p[0], p[1] + 35],
        ["#fff7bd", "#ffaf42", "#ed603e"],
      ),
    );
    for (let j = 0; j < 15; j++) {
      const angle = (j * tau) / 15 + a;
      const point = (r: number): [number, number] => [
        p[0] + r * cos(angle),
        p[1] + r * sin(angle),
      ];
      stroke(c, [point(43), point(49 + 4 * sin(j + a * 3))], edge, 2.33, 0.74);
    }
    for (let j = 0; j < 9; j++) {
      const row = Math.floor(j / 3);
      const cell: XYZ = [
        -3.245 + 0.827 * (j % 3),
        0.472 + (1 - row) * 0.176,
        -1.053 + row * 0.834,
      ];
      const phase = wrap(t * 3 + q.rand(34 + j));
      const ray = (u: number) => between(solar, cell, u * 0.76 + 0.24);
      q.path([ray(0), cell], edge, 1.09, 0.44);
      glow(c, q.p(cell), 39, edge, 0.32 + 0.39 * phase);
      dot(c, q.p(ray(phase)), 2.43, bone, sin(PI * phase));
    }
  } else {
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 9; k++) {
        const x = -3.16 + j * 0.76,
          y = 0.284 + k * 0.151;
        const active = ease(level(t + 0.026 * j) * 10 - k);
        q.path(
          [
            [x - 0.189, y, 0.568],
            [x + 0.189, y, 0.568],
          ],
          k < 6 ? key : edge,
          6,
          active,
        );
        glow(c, q.project(x, y, 0.568), 28, key, 0.39 * active);
      }
  }
  const unit: XYZ = [0, 1.106, 0.049],
    to: XYZ = [1.851, 0.74, 0.484];
  for (let i = 0; i < 2; i++) {
    const p = i === 0 ? source : unit,
      end = i === 0 ? unit : to;
    for (let k = 0; k < 4; k++) {
      q.stream(
        (u) => {
          const [x, y, z] = between(p, end, u);
          return [
            x,
            y + (0.334 + 0.106 * sin(7 * u + a + k)) * sin(PI * u),
            z + (0.611 + 0.121 * k) * sin(PI * u),
          ];
        },
        i ? key : edge,
        k === 0 ? 0.9 : 0.32,
        2 * t + 0.121 * k,
        2,
        1.636,
      );
    }
  }
  q.ripple([0, 0.13, 0.049], 1.063, 0.63, key);
  // The illuminated dial and the storage columns share the same signal.
  const dial = (r: number, u: number) =>
    q.project(r * cos(u), 1.422 + r * sin(u), 0.047);
  const angle = (u: number) => PI * (1.25 - 1.5 * u);
  for (let j = 0; j < 48; j++) {
    const a = angle(j / 47);
    stroke(
      c,
      [dial(j % 4 === 0 ? 0.678 : 0.742, a), dial(0.841, a)],
      j > 36 ? edge : ice,
      2.31,
      j / 48 <= charge ? 0.94 : 0.32,
    );
  }
  const gauge = curve(68, (u) => dial(0.601, angle(u * charge)));
  stroke(c, gauge, key, 13, 0.24);
  stroke(c, gauge, key, 5.71, 0.93);
  const pin = dial(0.688, angle(charge));
  stroke(c, [dial(0, 0), pin], bone, 3.71);
  spark(c, pin, key, 4);
  const points = curve(92, (u) =>
    q.project(
      (u - 0.5) * 1.77,
      0.484 + level(t - 0.649 * (1 - u)) * 0.473,
      0.164,
    ),
  );
  stroke(c, points, edge, 2.18, 0.95);
  for (let j = 0; j < 10; j++) dot(c, points[j * 10], 2.37, bone);
  for (let j = 0; j < 3; j++) {
    const x = 1.818 + j * 0.644;
    for (let k = 0; k < 8; k++) {
      const height = 0.318 + 0.096 * k;
      const value = ease(9 * level(t - 0.038 * j) - k);
      const path = curve(26, (u) =>
        q.project(x + 0.247 * cos(PI * u), height, 1.269 + 0.247 * sin(u * PI)),
      );
      stroke(c, path, k > 5 ? edge : key, 4.66, 0.14 + 0.82 * value);
    }
    glow(
      c,
      q.project(1.918 + j * 0.548, 0.739, 0.484),
      63,
      edge,
      charge * 0.49,
    );
  }
  q.pin(source, sun ? "Sunlight" : "Battery", false, edge);
  q.pin([3.035, 0.836, 1.297], q.has("charge") ? "Storage" : "Load", true);
  return (u: number) => 2 * level(u) - 1;
}
