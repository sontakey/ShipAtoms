import { type Shot, type XYZ } from "./motionCamera";
import {
  ice,
  bone,
  tau,
  stroke,
  dot,
  glow,
  gradient,
  ring,
} from "./motionPaint";
const { sin, cos, hypot } = Math;

function spectrum(x: number) {
  const channel = (offset: number) => {
    const u = 0.5 + 0.5 * cos(tau * (x + offset));
    return Math.round(34 + 221 * u ** 0.72)
      .toString(16)
      .padStart(2, "0");
  };
  return "#" + channel(0) + channel(-1 / 3) + channel(1 / 3);
}

export function light(q: Shot) {
  const { a, c, t, scene, key } = q;
  const lamps = [];
  const complex = scene.variant === 1;
  const speed = (scene.seed % 3) + 1;
  const base = q.v * tau;
  const control = q.active("radio");
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 23; i++) {
      const x = (i - 11) * 0.289,
        z = (j - 4) * 0.337;
      const r = hypot(x - 0.68 * cos(2 * a), z + 0.54 * sin(2 * a));
      const shape = complex
        ? r * 3.12 - a * 3 + base
        : x * 1.821 + z * 1.874 - a * speed + base;
      const wave =
        0.51 +
        0.308 * sin(shape) +
        0.175 * cos(1.41 * x - 2.148 * z + 2 * a + base);
      const h = 0.422 + 1.972 * wave + 0.129 * sin(4 * a + x);
      const hue = q.v * 0.71 + x * 0.117 + z * 0.093 + t * speed + 0.27 * wave;
      const p: XYZ = [x, 0.119, z];
      const pos: XYZ = [x, h, z];
      const color = spectrum(hue);
      const level = 0.63 + 0.37 * wave;
      lamps.push({
        p,
        pos,
        color,
        level,
        z: z * cos(q.spin) + x * sin(q.spin),
      });
    }
  for (const { p, pos, color, level } of lamps.sort((a, b) => a.z - b.z)) {
    const low = q.p(p),
      high = q.p(pos);
    const fill = gradient(c, low, high, ["#0b2530", color + "77", color]);
    const w = q.unit * 0.133;
    stroke(c, [low, high], "#0c242d", w + 2.1, 0.79);
    stroke(c, [low, high], fill, w, level);
    const x = high[0] - w * 0.235;
    stroke(
      c,
      [
        [x, low[1] - 3],
        [x, high[1]],
      ],
      bone,
      1.18,
      0.46 * level,
    );
    ring(c, high, w * 0.43, sin(q.tilt), color, 3.68, 0.98);
    glow(c, high, w * 2.34, color, level * 0.56);
    dot(c, high, w * 0.235, bone, level * 0.93);
  }
  for (let j = 0; j < 41; j++) {
    const color = spectrum(q.v * 0.71 + (j - 20) * 0.0175 + t * speed);
    const x = (j - 20) * 0.15;
    q.path(
      [
        [x, 0.17, 1.711],
        [x, 0.17, 1.84],
      ],
      color,
      4.5,
      0.93,
    );
    glow(c, q.project(x, 0.172, 1.775), 11, color, 0.63);
  }
  q.ripple([-3.552, 0.255, 1.133], 0.798, 0.26 + 0.71 * control, ice, 5);
  q.pin([-3.55, 0.25, 1.134], q.has("radio") ? "Control" : "Sequence");
  q.pin([3.185, 0.435, 1.348], "Color", true, key);
  return (u: number) =>
    0.54 * sin(tau * u * speed + base) + 0.32 * cos(tau * u * 6);
}
