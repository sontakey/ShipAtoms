import { type Shot, type XYZ, between, ease } from "./motionCamera";
import {
  type Point,
  ice,
  bone,
  tau,
  wrap,
  bell,
  curve,
  dot,
  glow,
  spark,
  stroke,
  gradient,
} from "./motionPaint";
import { portrait } from "./motionPortrait";
const { sin, cos, PI } = Math;

// A wavefront reaches each cross section at a different time. Its amplitude
// at the grille is the delayed mouth motion, including the gaps between words.
export function sound(
  q: Shot,
  source: XYZ,
  end: XYZ,
  level: number,
  color: string,
  reverse = false,
) {
  const { c, t, a } = q;
  const at = (u: number, angle: number): Point => {
    const mid = between(source, end, u);
    const envelope = sin(PI * u) ** 0.64;
    const radius =
      0.012 +
      envelope *
        level *
        (0.13 + 0.46 * q.envelope(t - (reverse ? 1 - u : u) * 0.128));
    const twist =
      angle + 0.52 * sin(8 * u - a * 3) + 0.32 * sin(a * 6 - u * 16);
    return q.project(
      mid[0],
      mid[1] + radius * cos(twist),
      mid[2] + radius * sin(twist),
    );
  };
  const strength = 0.19 + 0.81 * level;
  const shade = gradient(c, q.p(source), q.p(end), [ice, color, "#d4ffe1"]);
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 15; i++) {
    const angle = (tau * i) / 15;
    const wave = curve(44, (u) => at(u, angle));
    stroke(c, wave, shade, 1, 0.16 * strength);
    for (let j = 0; j < 3; j++) {
      const u = wrap(t * (reverse ? -4 : 4) + i * 0.374 + j / 3);
      dot(c, at(u, angle), q.rand(i + j) * 1.4 + 0.44, color, strength * 0.84);
    }
  }
  for (let i = 0; i < 8; i++) {
    const phase = wrap(i / 8 + t * (reverse ? -3 : 3));
    stroke(
      c,
      curve(36, (u) => at(phase, tau * u)),
      color,
      1.36,
      0.68 * strength * sin(PI * phase),
    );
  }
  glow(c, q.p(end), 48, color, 0.37 * strength);
  c.restore();
}

export function speaker(q: Shot, center: XYZ, r: number, amount: number) {
  const { c, t, key } = q;
  for (let j = 0; j < 4; j++) {
    const u = wrap(4 * t + j / 4);
    const p: XYZ = [center[0], center[1], center[2] + u * 0.83];
    const k = r * (0.7 + u * 0.74 + 0.24 * q.envelope(t - u * 0.08));
    stroke(
      c,
      curve(44, (v) =>
        q.project(p[0] + k * cos(tau * v), p[1] + k * sin(tau * v), p[2]),
      ),
      key,
      1.68,
      (1 - u) * amount,
    );
  }
  glow(
    c,
    q.p(center),
    q.unit * r * 1.43,
    key,
    amount * (0.2 + 0.58 * q.envelope()),
  );
}

function display(q: Shot, output: number) {
  const { c, t, a, key, edge } = q;
  const blink = bell((wrap(t + 0.25 + 0.27 * q.rand(167)) - 0.5) * 54);
  const tilt = sin(a * 2 + q.v * tau) * 0.13;
  const p = (x: number, y: number) => q.project(2.529 + x, 1.43 + y, -0.026);
  // The screen responds to the current operation. After the middle
  // events it returns to the listening face for a seamless hand-off.
  const processing = q.active(
    "stream",
    "text",
    "server",
    "cloud",
    "hybrid",
    "choice",
    "local",
  );
  const text = q.active("text");
  const face = 1 - processing;
  const smile = q.active("pixels", "joints", "voice");
  const hue = key;
  const wake = q.active("wake", "press");
  for (const sign of [-1, 1])
    glow(c, p(sign * 0.79, 0.05), 38, edge, wake * 0.59);
  glow(c, p(0, 0), 109, hue, 0.08 + 0.12 * output);
  if (face > 0.001) {
    for (const sign of [-1, 1]) {
      const x = sign * 0.345 + tilt;
      const h = 0.14 * (1 - blink) + 0.008;
      const y = 0.086 + 0.03 * sin(a * 3 + sign * 0.3);
      glow(c, p(x, y), 26, hue, 0.46 * face);
      const arch = q.scene.seed % 3 === 1 ? smile : 0;
      if (arch > 0)
        stroke(
          c,
          curve(16, (u) =>
            p(
              x + 0.26 * (u - 0.5),
              y - 0.04 + 0.16 * sin(u * PI) * (1 - blink),
            ),
          ),
          hue,
          9,
          face * arch,
        );
      if (arch < 1) {
        stroke(
          c,
          [p(x, y - h), p(x, y + h)],
          hue,
          9 + 3 * smile,
          face * (1 - arch),
        );
        stroke(
          c,
          [p(x + 0.018, y - h + 0.02), p(x + 0.018, y + h - 0.02)],
          bone,
          3,
          0.77 * face * (1 - arch),
        );
      }
      for (let j = 0; j < 3; j++)
        stroke(
          c,
          [p(x + 0.06 * j - 0.088, -0.176), p(x + 0.06 * j - 0.065, -0.134)],
          edge,
          2,
          (0.3 + smile * 0.5) * face,
        );
    }
    stroke(
      c,
      curve(32, (u) =>
        p(
          0.358 * (u - 0.5) + tilt * 0.3,
          -0.171 - 0.066 * sin(PI * u) * (0.5 + smile),
        ),
      ),
      hue,
      4,
      face,
    );
  }
  if (processing > 0.001) {
    for (let i = 0; i < 29; i++) {
      const x = (i - 14) * 0.052;
      const y = (0.038 + 0.356 * q.envelope(t - i * 0.008)) * (1 - 0.97 * text);
      stroke(
        c,
        [p(x, y), p(x, -y)],
        i > 21 ? edge : hue,
        2.7,
        0.87 * (processing - text),
      );
    }
    if (text > 0.01)
      for (let j = 0; j < 5; j++) {
        const w = 0.66 + 0.83 * q.rand(51 + j);
        stroke(
          c,
          [
            p(-0.74, 0.31 - j * 0.154),
            p(-0.74 + w * ease(1 + wrap(t * 2) * 5 - j), 0.31 - j * 0.154),
          ],
          hue,
          4,
          text * 0.93,
        );
      }
  }
}

export function speech(q: Shot) {
  const { t, a, c, scene, key, edge } = q;
  const screen = [1, 3].includes(scene.variant),
    rack = [2, 4].includes(scene.variant);
  const input = q.weight(0),
    process = q.active(
      "stream",
      "text",
      "server",
      "cloud",
      "choice",
      "hybrid",
      "local",
    );
  const output = q.weight(scene.cues.length - 1);
  const envelope = (time: number) => 0.55 + 0.43 * cos(tau * (time - 0.042));
  const energy = q.envelope() * envelope(t);
  const mouth = portrait(q, [-1.95, 0.143, 0.58], 0.11 + energy * 1.25, 1.05);
  const grille: XYZ =
    scene.variant % 3 === 0 ? [0.184, 1.797, 0.817] : [0.202, 2.031, 0.694];
  const gain = 0.19 + 0.48 * envelope(t) + 0.33 * input;
  sound(q, mouth, grille, gain, key);
  const receiver: XYZ = screen
    ? [2.283, 0.827, -0.027]
    : rack
      ? [2.612, 1.116, 0.093]
      : [2.652, 0.717, -0.199];
  const from: XYZ = [0.735, 0.837, 0.687];
  // The acknowledgment travels along the shorter board route for local processing.
  const trigger: XYZ = [
    0.52,
    scene.variant % 3 === 0 ? 1.188 : 1.418,
    scene.variant % 3 === 0 ? 0.876 : 0.904,
  ];
  if (q.has("press", "wake")) {
    const hit = q.has("press")
      ? bell((wrap(t + 0.46) - 0.5) * 31)
      : q.envelope() * input;
    spark(c, q.p(trigger), edge, 3 + 4 * hit);
    for (let i = 0; i < 3; i++) {
      const u = wrap(4 * t + i / 3);
      stroke(
        c,
        curve(32, (v) =>
          q.project(
            trigger[0] + (0.07 + 0.29 * u) * cos(v * tau),
            trigger[1] + (0.07 + 0.29 * u) * sin(v * tau),
            trigger[2],
          ),
        ),
        edge,
        1.7,
        input * (1 - u),
      );
    }
  }
  if (q.has("local", "hybrid", "choice")) {
    for (let i = 0; i < 2; i++) {
      const r = 0.36 + i * 0.135;
      q.stream(
        (u) => [0.52 + r * cos(tau * u), 0.159, 0.58 + r * sin(tau * u)],
        key,
        0.45 + 0.55 * process,
        t * 2 + i * 0.21,
        2,
        1.4,
      );
    }
  }
  // Follow the stand down before coiling toward the illuminated output.
  for (let i = 0; i < 5; i++) {
    const bend = i * 0.053 + 0.05 * q.rand(78 + i);
    const route = (u: number): XYZ => {
      const [x, y, z] = between(from, receiver, u);
      return [
        x + sin(u * PI) * (0.064 + 0.082 * sin(a + u * 6 + i)),
        y - (0.5 + bend) * sin(PI * u),
        z + (0.224 + 0.06 * i) * sin(PI * u),
      ];
    };
    const up =
      q.has("cloud", "server", "hybrid") || (q.has("choice") && i % 2 === 0);
    const path = (u: number): XYZ => {
      const [x, y, z] = route(u);
      return [x, y + (up ? 1.19 * sin(u * PI) : 0), z];
    };
    q.stream(
      i === 4 ? (u) => path(1 - u) : path,
      i === 4 ? edge : ice,
      (i === 2 || i === 4 ? 0.84 : 0.31) * (0.55 + 0.45 * process),
      t * (2 + (i % 2)) + i * 0.193,
      3,
      1.26,
    );
  }
  q.ripple([0.52, 0.158, 0.58], 0.624, 0.52 + 0.48 * input, ice, 4);
  glow(c, q.p(grille), 62, ice, 0.16 + 0.3 * energy);
  const emit = 0.31 + 0.65 * output + 0.24 * process;
  if (screen) {
    display(q, emit);
    speaker(q, [3.062, 0.339, 1.074], 0.237, emit);
  } else if (rack) {
    for (let i = 0; i < 8; i++) {
      const y = 0.185 + 0.271 * i;
      const u = wrap(t * 3 - i / 8);
      glow(c, q.project(2.93, y, 0.1), 37, key, emit * bell((u - 0.5) * 6));
      stroke(
        c,
        [
          q.project(2.176, y, 0.082),
          q.project(2.18 + 0.44 * q.envelope(t + 0.017 * i), y, 0.082),
        ],
        ice,
        2,
        emit,
      );
    }
    speaker(q, [2.858, 0.315, 1.192], 0.223, emit);
  } else {
    speaker(q, receiver, 0.497, 0.55 + emit * 0.47);
    for (let i = 0; i < 9; i++) {
      const x = 1.642 + i * 0.194;
      const v = q.envelope(t - i * 0.009) * (0.52 + 0.37 * q.rand(i));
      const at = (j: number) => q.project(x, 0.271 + 0.57 * j, 0.445);
      stroke(c, [at(0), at(v)], i > 6 ? edge : key, 3.5, 0.8);
      glow(c, at(v), 13, i > 6 ? edge : key, 0.4);
    }
  }
  q.pin([-2.62, 0.177, 0.831], q.has("wake") ? "Wake phrase" : "Voice");
  q.pin(
    screen
      ? [3.294, 1.22, -0.027]
      : rack
        ? [2.948, 1.268, 0.093]
        : [3.065, 0.754, -0.199],
    screen
      ? "Display"
      : rack
        ? q.has("cloud")
          ? "Cloud"
          : "Server"
        : "Output",
    true,
    key,
  );
  return (u: number) => envelope(u) * q.envelope(u) * sin(u * tau * 34) * 1.54;
}
