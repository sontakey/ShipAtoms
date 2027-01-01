// One coordinate system for the Vork set, its moving subjects and the labels.
// The lens is orthographic. Units and axes match scripts/motion/studio.py.
import type { Illustration, Cue } from "./motionArt";
import {
  type Context,
  type Point,
  bone,
  mint,
  ice,
  tau,
  wrap,
  fade,
  curve,
  dot,
  glow,
  stroke,
  gradient,
  spark,
  ring,
} from "./motionPaint";

export type XYZ = [number, number, number];
export type Fonts = { sans: string; mono: string; width?: number };
export const ease = (t: number) => {
  const x = fade(t);
  return x * x * (3 - 2 * x);
};
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const between = (a: XYZ, b: XYZ, u: number): XYZ => [
  mix(a[0], b[0], u),
  mix(a[1], b[1], u),
  mix(a[2], b[2], u),
];
const { sin, cos, PI } = Math;

export class Shot {
  readonly project: (x: number, y: number, z: number) => Point;
  readonly unit: number;
  readonly v: number;
  readonly a: number;
  readonly cue: Cue;
  readonly beat: number;
  readonly index: number;
  readonly key: string;
  readonly edge: string;
  readonly spin: number;
  readonly tilt: number;
  readonly zoom: number;
  readonly shift: number;
  readonly pins: { p: Point; word: string; color: string; right: boolean }[] =
    [];
  readonly c: Context;
  readonly scene: Illustration;
  readonly t: number;
  readonly fonts?: Fonts;
  constructor(c: Context, scene: Illustration, t: number, fonts?: Fonts) {
    this.c = c;
    this.scene = scene;
    this.t = t;
    this.fonts = fonts;
    const [azimuth, elevation, span, height] = scene.camera;
    const a = (azimuth * PI) / 180,
      e = (elevation * PI) / 180;
    this.spin = a;
    this.tilt = e;
    const ca = cos(a),
      sa = sin(a),
      ce = cos(e),
      se = sin(e),
      k = 960 / span;
    this.unit = k;
    this.project = (x, y, z) => [
      480 + (ca * x - sa * z) * k,
      270 + ((sa * x + ca * z) * se + (height - y) * ce) * k,
    ];
    this.a = t * tau;
    this.v = scene.seed / 4294967296;
    const at = wrap(t + 0.34 / scene.cues.length) * scene.cues.length;
    this.index = Math.floor(at);
    this.cue = scene.cues[this.index];
    this.beat = wrap(at);
    // Trace and body colours stay constant as a signal passes through the set.
    this.key = [
      "#93ffd5",
      "#70f9cc",
      "#b4ffbb",
      "#89edff",
      "#abfbe4",
      "#74f3ea",
    ][scene.seed % 6];
    this.edge = ["#ffb876", "#ff9075", "#ffe09d", "#ffaa67"][
      (scene.seed >>> 6) & 3
    ];
    this.zoom = 1 + 0.009 * (1 - cos(this.a));
    this.shift = sin(this.a) * 2.5;
  }
  p(pt: XYZ) {
    return this.project(...pt);
  }
  // Hash a coordinate, rather than advancing a PRNG on every animation frame.
  rand(i: number) {
    let n = Math.imul(i + 1, 0x9e3779b1) ^ this.scene.seed;
    n = Math.imul(n ^ (n >>> 16), 0x21f0aaad);
    return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
  }
  has(...kinds: Cue["kind"][]) {
    return this.scene.cues.some((c) => kinds.includes(c.kind));
  }
  weight(i: number) {
    const n = this.scene.cues.length;
    const distance = Math.abs(this.index + this.beat - i - 0.5);
    return ease(0.5 + (0.5 - Math.min(distance, n - distance)) * 3.6);
  }
  // Adjacent events overlap. The room never empties between beats.
  active(...kinds: Cue["kind"][]) {
    return this.scene.cues.reduce(
      (sum, c, i) => sum + (kinds.includes(c.kind) ? this.weight(i) : 0),
      0,
    );
  }
  envelope(phase = this.t) {
    const r = this.scene.rhythm;
    const x = wrap(phase) * r.length;
    const u = Math.floor(x);
    const gain = mix(r[u], r[(u + 1) % r.length], ease(wrap(x))) / 12;
    return (
      (0.36 + 0.64 * gain) *
      (0.62 +
        0.27 * sin(17 * tau * phase + this.v * 6) +
        0.11 * sin(31 * tau * phase))
    );
  }
  // Place typography directly on a planar surface in the diorama. Its
  // baseline and line advances therefore follow the lens at every angle.
  print(
    at: XYZ,
    word: string,
    height: number,
    width: number,
    ink: string,
    alpha = 1,
  ) {
    const { c } = this,
      origin = this.p(at);
    const across = this.project(at[0] + 1, at[1], at[2]);
    c.save();
    c.transform(
      (across[0] - origin[0]) / 100,
      (across[1] - origin[1]) / 100,
      0,
      (cos(this.tilt) * this.unit) / 100,
      ...origin,
    );
    c.font = "500 " + height * 100 + "px " + (this.fonts?.mono ?? "monospace");
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.globalAlpha = alpha;
    c.fillStyle = ink;
    c.fillText(word, 0, 0, width * 100);
    c.restore();
  }
  path(points: XYZ[], color: string, width = 1, alpha = 1, fill?: string) {
    stroke(
      this.c,
      points.map((p) => this.p(p)),
      color,
      width,
      alpha,
      fill,
    );
  }
  arc(center: XYZ, radius: number, color: string, alpha = 1, width = 1.5) {
    ring(
      this.c,
      this.p(center),
      radius * this.unit,
      sin(this.tilt),
      color,
      width,
      alpha,
    );
  }
  ripple(center: XYZ, r: number, amount: number, color = this.key, rate = 3) {
    const p = this.p(center);
    for (let i = 0; i < 3; i++) {
      const u = wrap(this.t * rate + i / 3);
      this.arc(
        center,
        r * (0.08 + u),
        color,
        0.62 * amount * (1 - u) ** 1.45,
        1.8,
      );
    }
    glow(this.c, p, r * this.unit * 0.77, color, 0.38 * amount);
  }
  // Moving energy follows the whole spatial path, including the slight
  // delays from one end of the shot to the other.
  stream(
    route: (u: number) => XYZ,
    color: string,
    level: number,
    phase = this.t * 2,
    n = 4,
    width = 1.6,
  ) {
    const at = (u: number) => this.p(route(u));
    const points = curve(52, at);
    stroke(this.c, points, color, width * 3.7, 0.067 * level);
    stroke(this.c, points, color, width, 0.62 * level);
    for (let i = 0; i < n; i++) {
      const u = wrap(phase + i / n),
        s = level * ease(Math.min(u, 1 - u) * 18);
      const tail = curve(10, (v) => at(Math.max(0, u - 0.135 * v)));
      if (s < 0.002) continue;
      stroke(
        this.c,
        tail,
        gradient(this.c, tail[0], tail[10], [bone, color, color + "00"]),
        width * 1.82,
        s,
      );
      glow(this.c, tail[0], width * 10, color, 0.8 * s);
      dot(this.c, tail[0], width * 1.86, bone, s);
    }
  }
  pin(p: XYZ, word: string, right = false, color = right ? this.key : ice) {
    if (this.fonts) this.pins.push({ p: this.p(p), word, right, color });
  }
  // A miniature trace is keyed to the main action, not a recording.
  legend(trace: (t: number) => number) {
    const { fonts, c, scene, cue } = this;
    if (!fonts) return;
    // Use the CSS width, independent of device density and export resolution.
    // Narrow columns already identify the illustration in the figure caption.
    const width = fonts.width || 960;
    const compact = fade((690 - width) / 402);
    const size = (base: number, phone: number) =>
      Math.round(mix(base, phone, compact));
    const titleWidth = width < 470 ? 882 : 708;
    const labelWidth = size(132, 175);
    const controlTop = 540 - (58 * 960) / width;
    c.save();
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.fillStyle = gradient(
      c,
      [0, 0],
      [0, 131],
      ["#040e14f2", "#07131b9b", "#07131b00"],
    );
    c.fillRect(0, 0, 960, 132);
    c.fillStyle = gradient(c, [0, 423], [0, 540], ["#030e1600", "#031218ed"]);
    c.fillRect(0, 423, 960, 118);
    c.textBaseline = "middle";
    c.shadowColor = "#020b12";
    c.shadowBlur = 6;
    c.textAlign = "left";
    const fit = (
      copy: string,
      px: number,
      max: number,
      font: string,
      weight = 500,
    ) => {
      c.font = weight + " " + px + "px " + font;
      if (c.measureText(copy).width > max)
        c.font =
          weight +
          " " +
          Math.max(20, Math.floor((px * max) / c.measureText(copy).width)) +
          "px " +
          font;
    };
    fit(scene.name, size(36, 46), titleWidth, fonts.sans, 600);
    c.fillStyle = bone;
    c.fillText(scene.name, 34, size(40, 44), titleWidth);
    c.font = "500 " + size(19, 29) + "px " + fonts.sans;
    c.fillStyle = "#c5dedf";
    c.fillText(scene.label, 35, size(74, 88), 615);
    if (width >= 470) {
      c.font = "500 " + size(14, 19) + "px " + fonts.mono;
      c.fillStyle = "#b8cecf";
      c.textAlign = "right";
      c.fillText("ILLUSTRATION", 925, 37);
    }
    c.shadowBlur = 0;
    for (const { p, word, right, color } of this.pins) {
      const dir = right ? 1 : -1;
      const x = 480 + (p[0] - 480) * this.zoom + this.shift,
        y = 270 + (p[1] - 270) * this.zoom;
      c.font = "600 " + size(17, 28) + "px " + fonts.sans;
      const span = Math.min(labelWidth, c.measureText(word).width);
      const end = right ? 929 - span : 31 + span;
      const baseline = Math.min(
        right ? Math.min(408, Math.max(265, controlTop)) : 408,
        Math.max(137, y + 61 - 117 * ease((y - 297) / 147)),
      );
      const shoulder = end - dir * 30;
      const edge: Point = [end - dir * 8, baseline];
      stroke(c, [[x, y], [shoulder, baseline], edge], "#031015", 3, 0.55);
      stroke(c, [[x, y], [shoulder, baseline], edge], color, 1.25, 0.72);
      dot(c, [x, y], 2.65, bone);
      c.textAlign = right ? "left" : "right";
      c.shadowColor = "#01090e";
      c.shadowBlur = 4;
      c.strokeStyle = "#051114";
      c.lineWidth = 3.4 + compact * 2;
      c.strokeText(word, end, baseline, labelWidth);
      c.fillStyle = color;
      c.fillText(word, end, baseline, labelWidth);
      c.shadowBlur = 0;
    }
    c.textAlign = "left";
    fit(cue.label, size(21, 32), 740, fonts.sans, 600);
    c.fillStyle = bone;
    c.fillText(cue.label, 34, 457, 740);
    const line = curve(124, (u) => [
      35 + 218 * u,
      498 - 16 * trace(wrap(this.t - 0.316 * (1 - u))),
    ]);
    stroke(
      c,
      [
        [35, 498],
        [253, 498],
      ],
      mint,
      0.95,
      0.23,
    );
    stroke(c, line, this.key, 1.68 + compact * 0.93, 0.96);
    spark(c, line[124], this.key, 3.1);
    c.restore();
  }
}
