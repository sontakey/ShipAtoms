import { type Shot, type XYZ, ease, between } from "./motionCamera";
import {
  bone,
  ice,
  wrap,
  tau,
  stroke,
  glow,
  curve,
  bell,
  gradient,
} from "./motionPaint";
import { speaker } from "./motionSpeech";

const { cos, sin, PI } = Math;

export function captions(q: Shot) {
  const { c, scene, t, a, edge, key } = q;
  const synth = scene.variant > 1;
  const detector = q.has("activity");
  const text = q.active("text", "activity");
  // Place a few phrases on a periodic timeline. The indicator, the sound
  // level and the highlighted spans all use these same simulated boundaries.
  const gate = (u: number) => {
    const phase = wrap(u * 4 + 0.2 + q.v);
    return ease(Math.min(phase, 0.62 - phase) * 17);
  };
  const words = Array.from(scene.name.trim()).slice(0, 22);
  const pitch = Math.min(0.247, 2.91 / words.length);
  const cursor = wrap(t * 2 + 0.26);
  const count = Math.ceil(words.length * ease(cursor * 1.33));
  const typing = 1 - ease((cursor - 0.87) * 7.7);
  const meter = (u: number) =>
    q.envelope(u) *
    (detector ? 0.037 + 0.963 * gate(u) : 1) *
    (0.7 * sin(24 * tau * u) +
      0.44 * sin(41 * tau * u + q.v * 3) +
      0.42 * sin(64 * tau * u));
  const z = -0.545;
  const p = (x: number, y: number) => q.project(x, y, z);
  const row = synth ? 2.11 : 1.314;
  const y = synth ? 1.41 : 1.98;
  glow(c, p(0, 1.726), 149, key, 0.12 + 0.14 * text);
  for (let i = 0; i < 8; i++) {
    stroke(
      c,
      [p(-1.59, y - 0.33 + 0.09 * i), p(1.59, y - 0.33 + 0.09 * i)],
      ice,
      0.72,
      0.17,
    );
  }
  const spectrum = (i: number) =>
    curve(98, (u) => {
      const h =
        meter(t - 0.195 * (1 - u) + 0.006 * i) * (0.294 + 0.181 * sin(u * PI));
      return p(-1.54 + 3.08 * u, y + h + 0.034 * i);
    });
  for (let k = -3; k <= 3; k++) {
    const path = spectrum(k);
    stroke(
      c,
      path,
      gradient(c, path[0], path.at(-1)!, [ice, key, edge]),
      k === 0 ? 2.08 : 1.1,
      k === 0 ? 0.98 : 0.31,
    );
  }
  if (detector) {
    for (let i = 0; i < 48; i++) {
      const x = -1.53 + (i / 47) * 3.06;
      const level = gate(t - 0.195 * (1 - i / 47));
      stroke(
        c,
        [p(x, row), p(x, row + 0.174)],
        level > 0.5 ? key : ice,
        4.1,
        0.21 + 0.74 * level,
      );
    }
    const active = gate(t);
    q.print(
      [-1.55, row - 0.245, z],
      active > 0.5 ? "SPEECH" : "PAUSE",
      0.216,
      1.4,
      active > 0.5 ? key : edge,
    );
    glow(c, p(1.53, row + 0.08), 28, active > 0.5 ? key : edge, 0.84);
  } else {
    const x = -1.48;
    q.print(
      [x, row, z],
      words.slice(0, count).join(""),
      pitch * 1.66,
      2.99,
      bone,
      typing,
    );
    const dx = x + pitch * count + 0.034;
    stroke(
      c,
      [p(dx, row - 0.167), p(dx, row + 0.167)],
      key,
      3.6,
      typing * (0.74 + 0.26 * sin(16 * a)),
    );
    glow(c, p(dx, row), 21, key, 0.65 * typing);
  }
  const input: XYZ = synth ? [-2.665, 1.442, 0.257] : [-2.422, 1.891, 0.618];
  if (synth) {
    for (let j = 0; j < 2; j++) {
      const cy = 0.557 + 0.885 * j;
      const wheel = (r: number, phase: number) =>
        q.project(-2.665 + r * cos(phase), cy + r * sin(phase), 0.273);
      for (let i = 0; i < 5; i++) {
        const angle = a * (3 + j) + (i * tau) / 5;
        stroke(
          c,
          [wheel(0.119, angle), wheel(0.202, angle)],
          "#08161e",
          5.9,
          0.95,
        );
        stroke(
          c,
          curve(18, (u) => wheel(0.346, angle + 0.93 * u)),
          j ? ice : key,
          1.67,
          0.85,
        );
      }
    }
    for (const x of [-3.03, -2.3]) {
      stroke(
        c,
        [q.project(x, 0.565, 0.19), q.project(x, 1.45, 0.19)],
        edge,
        1.6,
        0.76,
      );
    }
  } else q.ripple([-2.681, 0.152, 0.353], 0.715, 0.72, ice);
  const out: XYZ = [2.69, 0.742, 0.489];
  const path = (u: number): XYZ => {
    const [x, y, z] = between([1.522, synth ? 1.38 : 1.27, -0.54], out, u);
    return [x, y - 0.36 * sin(u * PI), z + 0.81 * sin(u * PI)];
  };
  q.stream(
    (u) => between(input, [-1.52, synth ? 2.112 : 1.99, -0.54], u),
    ice,
    0.74,
    3 * t,
    3,
  );
  const output = detector ? gate(t) : 1 - text;
  q.stream(path, edge, 0.41 + 0.56 * output, t * 3, 2);
  speaker(q, out, 0.51, detector ? output : 0.48 + 0.49 * output);
  const hits = Math.round(words.length * 1.16) + 5;
  for (let j = 0; j < 4; j++) {
    const k = wrap(t * hits - j * 0.66);
    const value = q.rand((Math.floor(t * hits - j * 0.66) + hits) % hits);
    const i = Math.floor(value * 36);
    const pt: XYZ = [
      ((i % 12) - 5.5) * 0.295,
      0.514,
      0.489 + Math.floor(i / 12) * 0.318,
    ];
    const light = bell((k - 0.5) * 4.6) * (0.44 + 0.56 * text);
    glow(c, q.p(pt), 36, j % 2 ? key : edge, light);
    q.arc(pt, 0.103, j % 2 ? key : edge, 0.88 * light, 3.8);
  }
  for (let i = 0; i < 2; i++) {
    const p = q.project(2.511 + 0.369 * i, 0.31, 1.091);
    glow(c, p, 22, key, q.envelope(t + 0.112 * i));
  }
  q.pin(input, synth ? "Text" : "Voice");
  q.pin(
    synth ? out : [1.511, row, z],
    detector ? "Activity" : synth ? "Speech" : "Text",
    true,
  );
  return meter;
}
