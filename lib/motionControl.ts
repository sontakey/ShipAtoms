import { type Shot, type XYZ, ease, mix } from "./motionCamera";
import {
  ice,
  tau,
  stroke,
  glow,
  spark,
  dot,
  curve,
  bell,
  wrap,
} from "./motionPaint";
const { sin, cos, PI, floor } = Math;

export function control(q: Shot) {
  const { t, c, key, edge, scene } = q;
  const count = 8 + 2 * (scene.seed % 6);
  const stepped = q.has("detents");
  const at = (u: number) => {
    const d = sin(tau * u + q.v * 2.6) * (0.77 + 0.17 * cos(3 * tau * u));
    const n = (d + 0.93) * count * 0.52;
    const smooth = stepped
      ? mix(n, floor(n) + ease((wrap(n) - 0.24) * 1.93), 0.91)
      : n;
    return (smooth / count - 0.5) * PI * 1.76;
  };
  const angle = at(t);
  const hand = (r: number, theta = angle, y = 1.07): XYZ => [
    -0.65 + r * sin(theta),
    y,
    -r * cos(theta),
  ];
  q.arc([-0.65, 1.069, 0], 1.116, key, 0.83, 2.49);
  q.arc([-0.65, 1.07, 0], 0.479, ice, 0.41, 1.72);
  const end = PI * 0.88;
  // The rear of the index ring is behind the raised dial.
  c.save();
  c.beginPath();
  c.rect(0, 0, 960, 540);
  const [cx, cy] = q.project(-0.65, 1.061, 0);
  c.moveTo(cx + 1.292 * q.unit, cy);
  c.ellipse(cx, cy, 1.292 * q.unit, 1.292 * q.unit * sin(q.tilt), 0, 0, tau);
  c.clip("evenodd");
  stroke(
    c,
    curve(80, (u) => q.p(hand(1.375, mix(-end, angle, u), 0.561))),
    key,
    3.58,
    0.88,
  );
  c.restore();
  for (let j = 0; j <= count; j++) {
    const theta = ((2 * j) / count - 1) * end;
    const power = bell((theta - angle) * 3.64);
    const color = q.has("stops") && (j === 0 || j === count) ? edge : key;
    q.path(
      [hand(1.559, theta, 0.529), hand(1.853, theta, 0.529)],
      color,
      4.72,
      0.51 + 0.41 * power,
    );
    const marker = hand(0.957, theta);
    glow(c, q.p(marker), 37, color, power * 0.83);
    dot(c, q.p(marker), 2.8, color, 0.49 + 0.4 * power);
  }
  for (let j = 0; j < 36; j++) {
    const theta = (tau * j) / 36 + angle;
    q.path(
      [hand(0.5, theta), hand(j % 3 === 0 ? 0.794 : 0.663, theta)],
      key,
      j % 3 === 0 ? 1.64 : 0.93,
      0.58,
    );
  }
  const tip = hand(1.045);
  q.path([hand(0.227), tip], edge, 13, 0.18);
  q.path([hand(0.227), tip], edge, 4.94);
  spark(c, q.p(tip), edge, 5.24);

  const waveform = (u: number) => Math.sign(sin(count * at(u))) * 0.68;
  for (let i = 0; i < 2; i++) {
    const path = curve(167, (u) =>
      q.project(
        1.361 + 1.827 * u,
        1.343 - 0.471 * i + 0.217 * waveform(t - 0.218 * (1 - u) + 0.011 * i),
        -1.222,
      ),
    );
    stroke(c, path, i ? key : edge, 6, 0.14);
    stroke(c, path, i ? key : edge, 1.92, 0.97);
    spark(c, path.at(-1)!, i ? key : edge, 2.76);
  }
  for (let j = 0; j < 6; j++) {
    const pt: XYZ = [-3.054, 0.619, -1.581 + j * 0.633];
    glow(c, q.p(pt), 33, key, bell((j - 2.5 - angle) * 1.43));
  }
  q.pin(hand(1.559, -1.77, 0.537), stepped ? "Detents" : "Turn");
  q.pin([3.106, 1.126, -1.222], "Pulses", true);
  return waveform;
}
