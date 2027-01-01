// A sculpted point surface. Horizontal sections describe the chin, jaw,
// cheekbones and cranium. The narrower details move with the jaw and eyelids.
import type { Shot, XYZ } from "./motionCamera";
import { bell, curve, stroke, glow, dot, tau, wrap } from "./motionPaint";
import { ease, mix } from "./motionCamera";
const { sin, cos, PI, abs } = Math;
type Particle = {
  x: number;
  y: number;
  z: number;
  gain: number;
  jaw: number;
  row: number;
};
const sections = [
  [0, 0.515, 0.401, 0.115],
  [0.03, 0.694, 0.09, 0.214],
  [0.082, 0.747, -0.21, 0.39],
  [0.136, 0.752, -0.34, 0.477],
  [0.175, 0.775, -0.433, 0.512],
  [0.22, 0.776, -0.56, 0.558],
  [0.284, 0.751, -0.74, 0.605],
  [0.366, 0.748, -0.91, 0.678],
  [0.429, 0.766, -0.97, 0.703],
  [0.492, 0.731, -0.994, 0.71],
  [0.557, 0.777, -1, 0.722],
  [0.612, 0.795, -0.999, 0.744],
  [0.709, 0.763, -0.947, 0.739],
  [0.786, 0.693, -0.858, 0.697],
  [0.856, 0.593, -0.749, 0.616],
  [0.916, 0.451, -0.602, 0.514],
  [0.976, 0.214, -0.38, 0.295],
  [1, -0.105, -0.105, 0],
];
function sculpt() {
  const points: Particle[] = [];
  // Every point retains its position and brightness from one frame to the next.
  const add = (
    x: number,
    y: number,
    z: number,
    light: number,
    jaw = 0,
    row = 0,
  ) => {
    const scatter = wrap((points.length + 1) * 0.754877666);
    points.push({ x, y, z, gain: light * (0.39 + 0.61 * scatter), jaw, row });
  };
  for (let i = 0; i < 76; i++) {
    const h = (i + 0.26) / 76;
    const j = sections.findIndex(([cut]) => cut > h),
      a = sections[j - 1],
      b = sections[j];
    const f = (h - a[0]) / (b[0] - a[0]);
    const front = mix(a[1], b[1], f),
      back = mix(a[2], b[2], f),
      r = mix(a[3], b[3], f);
    const count = Math.round(135 * (0.35 + r));
    for (let k = 0; k < count; k++) {
      const angle = ((k + wrap(i * 0.382)) * tau) / count,
        v = cos(angle);
      const z = sin(angle) * r;
      const d = abs(z);
      let x = (front + back) * 0.5 + v * (front - back) * 0.5;
      let gain = 0.69;
      const y = 2 * h;
      if (v > 0) {
        const eye = bell((d - 0.324) * 8.8) * bell((h - 0.486) * 24);
        const brow = bell((d - 0.308) * 6.6) * bell((h - 0.544) * 35);
        const nose =
          (0.249 * bell((h - 0.355) * 23) + 0.135 * bell((h - 0.414) * 12)) *
          bell(z * 9);
        const wing = 0.093 * bell((h - 0.337) * 43) * bell((d - 0.103) * 20);
        const lip =
          bell(z * 4.58) *
          (0.084 * bell((h - 0.223) * 61) + 0.066 * bell((h - 0.179) * 65));
        const mouth = bell((h - 0.2) * 83) * bell(z * 4.6);
        x +=
          nose +
          wing +
          lip +
          0.057 * brow -
          0.08 * eye -
          0.032 * mouth +
          0.071 * bell((d - 0.397) * 6) * bell((h - 0.397) * 14);
        gain +=
          0.98 * nose * 4 +
          1.08 * brow +
          0.9 * lip * 11 -
          0.6 * eye -
          0.65 * mouth;
        if (mouth > 0.35) continue;
      }
      // The near surface has a grazing rim, plus slightly emphasized parallels.
      add(
        x,
        y,
        z,
        gain * (z < -0.06 ? 0.42 : 1) * (i % 6 === 0 ? 1.47 : 1),
        (1 - ease((h - 0.19) / 0.038)) * ease((v - 0.15) / 0.65),
        i,
      );
    }
  }
  for (let i = 0; i < 31; i++) {
    const h = i / 30;
    const w = 0.354 + 0.369 * (1 - h) ** 3;
    for (let j = 0; j < 76; j++) {
      const a = (tau * (j + 0.28 * (i % 2))) / 76;
      add(
        -0.195 + (0.89 * w + 0.092) * cos(a),
        -0.566 + h * 1.03 + 0.18 * h * (1 - cos(a)),
        w * sin(a),
        (0.54 + 0.31 * h) * (sin(a) < 0 ? 0.36 : 1),
      );
    }
  }
  for (let i = 0; i < 280; i++) {
    const a = (i * tau) / 56,
      r = 1 - (i % 5) * 0.067;
    add(
      -0.212 + 0.153 * cos(a) * r + 0.037 * sin(a),
      0.82 + 0.226 * sin(a) * r,
      0.699 + 0.058 * cos(3 * a) + 0.044 * r,
      0.92,
    );
  }
  return points;
}
let cloud: Particle[] | undefined;

export function portrait(q: Shot, base: XYZ, energy: number, scale = 1): XYZ {
  const { c, t, a, key } = q;
  const yaw = 0.397 - q.spin + 0.12 * sin(a + 0.48) + 0.068 * q.v;
  const pitch = 0.043 * cos(2 * a) + 0.018 * sin(3 * a + 0.7) + 0.049;
  const ca = cos(yaw),
    sa = sin(yaw),
    cb = cos(pitch),
    sb = sin(pitch);
  const jaw = 0.172 * energy;
  const y0 = base[1] + scale * (0.567 + 0.022 * sin(a));
  const world = (x: number, y: number, z: number): XYZ => {
    const f = ease((y + 0.566) / 0.91);
    const u = mix(x, x * cb - (y - 0.72) * sb, f);
    return [
      base[0] + scale * (u * ca - z * sa),
      mix(
        base[1] + scale * (y + 0.566),
        y0 + scale * (0.72 + (y - 0.72) * cb + x * sb),
        f,
      ),
      base[2] + scale * (z * ca + u * sa),
    ];
  };
  const center = q.p(world(-0.12, 1, 0));
  glow(c, center, 213 * scale, "#010b14", 1);
  glow(c, center, 185 * scale, "#00131e", 0.96);
  const field = c.createRadialGradient(
    ...center,
    34 * scale,
    ...center,
    143 * scale,
  );
  field.addColorStop(0, "#031620e0");
  field.addColorStop(0.55, "#02111fb5");
  field.addColorStop(1, "#02111f00");
  dot(c, center, 146 * scale, field, 0.87);
  glow(c, center, 118 * scale, key, 0.11);
  c.save();
  c.globalCompositeOperation = "lighter";
  // Batching five brightness levels avoids a new drawing state per point.
  const groups = Array.from({ length: 6 }, () => new Path2D());
  const scan = wrap(3 * t + 0.24) * 2.98 - 0.59;
  for (const p of (cloud ??= sculpt())) {
    const { x, y, z } = p;
    const [px, py] = q.p(world(x - 0.15 * jaw * p.jaw, y - jaw * p.jaw, z));
    const rim = bell((z + 0.27 * x) * 3.15) * 0.66;
    const density = p.gain * (1 + rim + 0.92 * bell((scan - y) * 8));
    const i = Math.min(5, Math.floor(density * 4.28));
    const r = (1.07 + 0.12 * i) * scale;
    groups[i].rect(px - r / 2, py - r / 2, r, r);
  }
  for (let i = 0; i < groups.length; i++) {
    c.fillStyle = i > 3 ? key : i < 2 ? "#49c5ff" : "#62ebde";
    c.globalAlpha = [0.092, 0.185, 0.32, 0.48, 0.64, 0.85][i];
    c.fill(groups[i]);
  }
  const blink =
    bell((wrap(t + 0.27) - 0.5) * 73) + bell((wrap(t + 0.82) - 0.5) * 72);
  {
    for (const dir of [-1, 1]) {
      stroke(
        c,
        curve(24, (u) => {
          const z = 0.211 + 0.26 * u;
          return q.p(
            world(
              0.75 - 0.52 * z * z,
              0.964 + dir * (1 - blink) * 0.042 * sin(PI * u) + 0.012 * u,
              z,
            ),
          );
        }),
        key,
        1.5,
        0.89,
      );
    }
    const iris = q.p(
      world(0.701, 0.961 + 0.011 * cos(a * 2), 0.299 + 0.013 * sin(a * 3)),
    );
    if (blink < 0.91) {
      glow(c, iris, 15, key, 0.62 - blink * 0.5);
      dot(c, iris, 2.4, "#dafcfa", 0.94 - blink);
    }
  }
  for (const sign of [-1, 1])
    stroke(
      c,
      curve(34, (u) => {
        const k = 2 * u - 1;
        return q.p(
          world(
            0.83 - 0.087 * k * k,
            0.403 +
              (1 - k * k) * (sign * 0.024 - (sign < 0 ? jaw : 0)) +
              0.013 * k * k,
            k * 0.214,
          ),
        );
      }),
      key,
      1.36,
      0.7,
    );
  c.restore();
  q.ripple(base, 0.95 * scale, 0.72, key);
  return world(0.848, 0.403 - jaw * 0.46, 0);
}
