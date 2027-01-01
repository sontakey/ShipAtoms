import { type Shot, type XYZ, ease } from "./motionCamera";
import { wrap, dot, glow, ice, bone, bell, tau } from "./motionPaint";

const encoder = new TextEncoder();
const cols = 18;

// One column per UTF-8 byte. Show hex beneath non-ASCII bytes, including
// continuation bytes. The board never substitutes a code point for a byte.
export function bytes(q: Shot) {
  const { scene, t, c, key, edge } = q;
  const file = q.cue.kind === "file";
  const text = file ? q.cue.label : scene.name;
  const data = encoder.encode(text);
  const digital = q.has("digital");
  // Start between column advances to keep the join clear of discrete steps.
  const offset =
    (Math.floor(0.083 * data.length) + 0.5) / Math.max(1, data.length);
  const phase = file ? q.beat : wrap(t + offset);
  const pos = phase * data.length;
  // Cross-fade successive columns while the register advances. Dim the
  // whole word at a file change or when a long name wraps to its start.
  const scroll = Math.max(0, Math.min(pos - 8.5, data.length - cols));
  const start = Math.floor(scroll);
  const advance = ease((wrap(scroll) - 0.16) / 0.68);
  const opacity =
    (data.length > cols ? ease(Math.min(phase, 1 - phase) * 18) : 1) *
    (q.has("file") ? ease(Math.min(q.beat, 1 - q.beat) * 10) : 1);
  const inset = Math.max(0, Math.floor((cols - data.length) * 0.5));
  const active = pos - start - advance + inset - 0.5;
  const row = (i: number, j: number): XYZ => [
    (i - 8.5) * 0.293,
    2.396 - j * 0.237,
    -0.068,
  ];
  const highlight = ease(Math.min(phase, 1 - phase) * 32);
  for (let i = 0; i < cols; i++) {
    const k = i + start - inset;
    const near = bell((i - active) * 0.61) * highlight;
    const color = Math.abs(i - active) < 0.5 ? edge : key;
    for (let j = 0; j < 8; j++) {
      const at = row(i, j);
      const bit = (v: number) => (v >> (7 - j)) & 1;
      const on =
        (bit(data[k]) * (1 - advance) + bit(data[k + 1]) * advance) * opacity;
      const after = bell((wrap(t * 2 - i * 0.046 - 0.014 * j) - 0.5) * 13);
      const p = q.p(at);
      const glowLevel = 0.43 + 0.27 * after + 0.26 * near;
      q.path(
        [
          [at[0] - 0.067, at[1], at[2]],
          [at[0] + 0.067, at[1], at[2]],
        ],
        color,
        1.4,
        0.42 * near,
      );
      if (on) {
        glow(c, p, 18, color, glowLevel * on);
        dot(c, p, 6.45, color, (0.79 + 0.21 * near) * on);
        dot(c, [p[0] - 0.8, p[1] - 0.96], 3.34, bone, glowLevel * on);
      }
      if (on < 1) {
        dot(c, p, 5.91, ice, (0.079 + 0.216 * near + 0.104 * after) * (1 - on));
      }
    }
    for (let step = 0; step < 2; step++) {
      const value = data[k + step];
      const alpha = (step ? advance : 1 - advance) * opacity;
      if (value === undefined || alpha === 0) continue;
      const hex = value.toString(16).padStart(2, "0").toUpperCase();
      const char =
        digital || value < 33 || value >= 127
          ? hex
          : String.fromCharCode(value);
      q.print(
        [(i - 8.5) * 0.293 - (char.length === 1 ? 0.068 : 0.1), 0.357, -0.097],
        char,
        0.187,
        0.212,
        color === edge ? edge : bone,
        alpha,
      );
    }
  }
  const code = data[Math.min(data.length - 1, Math.floor(pos))] ?? 0;
  for (let j = 0; j < 60; j++) {
    const i = j % 15,
      r = Math.floor(j / 15);
    const x = (i - 7) * 0.282,
      z = 0.584 + r * 0.307;
    const hit =
      code % 60 === j ? 1 : 0.27 * bell((wrap(t * 3 + q.rand(j)) - 0.5) * 11);
    if (hit > 0.012) {
      glow(c, q.project(x, 0.347, z), 27, key, hit * 0.87);
      q.path(
        [
          [x - 0.073, 0.349, z],
          [x + 0.073, 0.349, z],
        ],
        key,
        4,
        hit,
      );
    }
  }
  // Fan the current byte out over eight conductors from its key to the
  // display. Lit paths carry a one. The direction is stable at the seam.
  const drive =
    ease(Math.min(wrap(pos), 1 - wrap(pos)) * 5) * highlight * opacity;
  const source: XYZ = [
    ((code % 15) - 7) * 0.282,
    0.349,
    0.584 + Math.floor((code % 60) / 15) * 0.307,
  ];
  const column = Math.floor(pos) - start - advance + inset;
  for (let j = 0; j < 8; j++) {
    const end = row(column, j);
    const on = (code >> (7 - j)) & 1;
    const wire = (u: number): XYZ => {
      const arc = Math.sin(Math.PI * u);
      return [
        source[0] * (1 - u) + end[0] * u + (j - 3.5) * 0.164 * arc,
        source[1] + (end[1] - source[1]) * u * u,
        source[2] * (1 - u) + end[2] * u + 0.652 * arc,
      ];
    };
    const color = on ? edge : ice;
    q.stream(
      wire,
      color,
      drive * (on ? 0.86 : 0.19),
      t * 4 + 0.14 - j * 0.065,
      2,
      on ? 1.34 : 0.83,
    );
    if (on)
      glow(
        c,
        q.p(end),
        28,
        color,
        drive * (0.56 + 0.34 * Math.cos(tau * (t * 7 - j / 8))),
      );
  }
  if (digital) {
    for (const s of [-1, 1]) {
      const route = (u: number): XYZ => {
        const bit = (code >> (7 - Math.min(7, Math.floor(8 * u)))) & 1;
        return [s * (2.952 + 0.306 * bit), 0.634 + 1.746 * u, -0.232];
      };
      q.stream(route, s < 0 ? ice : edge, 0.27 + 0.59 * drive, 2 * t + 0.21, 2);
    }
  }
  q.pin(row(0, 1), digital ? "Pulses" : "Bit 7");
  q.pin(row(17, 6), file ? "File" : "Byte", true);
  return (u: number) => {
    const i = Math.floor(wrap(u + offset) * data.length * 8);
    return (data[Math.floor(i / 8)] >> (7 - (i % 8))) & 1 ? 0.72 : -0.41;
  };
}
