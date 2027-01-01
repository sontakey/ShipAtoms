import { type Shot, type XYZ, between, mix } from "./motionCamera";
import { glow, bone, stroke, dot, bell, wrap } from "./motionPaint";
const { sin, cos, sqrt, hypot } = Math;

// For equal-length links the elbow lies on a circle halfway along the
// shoulder-to-tip segment. Pick its point in the plane of motion.
export function hinge(a: XYZ, b: XYZ, length: number, bend = 1): XYZ {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2];
  const h = sqrt(
    Math.max(0, length * length - (dx * dx + dy * dy + dz * dz) * 0.25),
  );
  const m = between(a, b, 0.5),
    k = (bend * h) / (hypot(dx, dy) || 1);
  return [m[0] - dy * k, m[1] + dx * k, m[2]];
}

// Sample the surface, not the screen. A point stays on the same part as it
// articulates. Batched paths keep the close-up on mobile inexpensive.
export class Rig {
  readonly q: Shot;
  readonly opacity: number;
  readonly groups = Array.from({ length: 5 }, () => new Path2D());
  readonly wires: [XYZ, XYZ][] = [];
  readonly joints: XYZ[] = [];
  private serial = 0;
  constructor(q: Shot, opacity = 1) {
    this.q = q;
    this.opacity = opacity;
  }
  point(p: XYZ, intensity = 1) {
    const i = this.serial++,
      q = this.q;
    const scan = bell((p[1] - 3.46 * wrap(q.t * 3 + 0.27) + 0.47) * 8);
    const group = Math.min(
      4,
      Math.floor((0.36 + 3.4 * q.rand(i) + 1.3 * scan) * intensity),
    );
    const [x, y] = q.p(p);
    const r = (0.74 + 0.13 * group) * Math.min(1.16, q.unit / 88);
    this.groups[group].rect(x - r / 2, y - r / 2, r, r);
  }
  bar(a: XYZ, b: XYZ, ra: number, rb = ra, n = 240, depth = 1) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2];
    const len = hypot(dx, dy, dz) || 1;
    const planar = hypot(dx, dy);
    const tx = planar ? -dy / planar : 1,
      ty = planar ? dx / planar : 0;
    const ux = (-ty * dz) / len,
      uy = (tx * dz) / len,
      uz = -planar / len;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        theta = i * 2.399963;
      const r = mix(ra, rb, u) * (0.955 + 0.09 * this.q.rand(i + 16));
      const s = r * sin(theta) * depth,
        c = r * cos(theta);
      this.point(
        [
          a[0] + dx * u + c * tx + s * ux,
          a[1] + dy * u + c * ty + s * uy,
          a[2] + dz * u + s * uz,
        ],
        0.91 - 0.28 * sin(theta),
      );
    }
    this.wires.push([a, b]);
  }
  ball([x, y, z]: XYZ, w: number, h: number, d: number, n = 500) {
    for (let i = 0; i < n; i++) {
      const v = (2 * (i + 0.5)) / n - 1,
        r = sqrt(1 - v * v),
        t = i * 2.399963;
      this.point(
        [x + w * r * cos(t), y + h * v, z + d * r * sin(t)],
        0.87 + 0.32 * sin(t),
      );
    }
  }
  draw(color = this.q.key, gain = 1) {
    const { q, opacity } = this,
      { c } = q,
      key = color;
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const [a, b] of this.wires) {
      const path = [q.p(a), q.p(b)];
      stroke(c, path, key, 12, 0.052 * opacity);
      stroke(c, path, key, 1.49, 0.41 * opacity);
    }
    for (const [i, path] of this.groups.entries()) {
      c.fillStyle = i === 4 ? "#d9ffde" : i > 1 ? key : "#31c8b4";
      c.globalAlpha = (0.089 + 0.066 * i) * opacity * gain;
      c.fill(path);
    }
    for (const p of this.joints) {
      glow(c, q.p(p), 12, key, 0.6 * opacity);
      dot(c, q.p(p), 2.3, bone, 0.94 * opacity);
    }
    c.restore();
  }
}
