import { type Shot, type XYZ, between, ease, mix } from "./motionCamera";
import {
  wrap,
  ice,
  tau,
  fade,
  glow,
  curve,
  stroke,
  bell,
  spark,
} from "./motionPaint";
import { hinge, Rig } from "./motionRig";
import { sound } from "./motionSpeech";
const { sin, cos, PI, min, sqrt } = Math;
const floor = 0.02;
const left: XYZ = [-2.74, 0.868, 0.85],
  right: XYZ = [2.74, 0.868, 0.85];
const lamp: XYZ = [-2.594, 1.6, -1.36];

// Seven alternating steps with double support at each end. The first and
// last half-steps accelerate the hips without sliding the grounded foot.
function walk(q: Shot, passing: boolean) {
  const cycle = wrap(q.t + 0.45);
  const beat = passing
    ? 7 * fade((cycle - 0.16) / 0.68)
    : 3 * fade((cycle - 0.14) / 0.35);
  const steps = passing ? 7 : 3;
  const stride = min(1, beat, steps - beat);
  const step = 0.46 + 0.073 * q.rand(62);
  const x0 = passing ? -3 * step : -2 * step - 0.15;
  const depth = 0.61 + 0.36 * q.rand(32);
  const along =
    beat < 1
      ? (beat * beat) / 2
      : beat > steps - 1
        ? steps - 1 - (steps - beat) ** 2 / 2
        : beat - 0.5;
  const hip: XYZ = [
    x0 + step * along,
    floor + 0.959 - 0.046 * stride * (0.5 + 0.5 * cos(tau * beat)),
    depth - 0.026 * sin(PI * beat),
  ];
  const feet: XYZ[] = [];
  for (let i = 0; i < 2; i++) {
    let x = x0,
      h = 0;
    for (let j = i; j < steps; j += 2) {
      const u = ease((beat - j - 0.05) / 0.9);
      x = mix(x, x0 + min(steps - 1, j + 1) * step, u);
      h += 0.123 * sin(PI * u);
    }
    const foot: XYZ = [x, floor + 0.074 + h, depth + (i ? -0.106 : 0.106)];
    feet.push(foot);
    const dx = hip[0] - x - (i ? -1 : 1) * 0.023 * stride * cos(PI * beat);
    hip[1] = min(hip[1], foot[1] + sqrt(0.905 ** 2 - dx ** 2 - 0.027 ** 2));
  }
  const opacity = ease(min(cycle, 1 - cycle) * 9.5);
  const rig = new Rig(q, opacity);
  const gesture = passing
    ? 0
    : ease((cycle - 0.44) * 8) * ease((0.96 - cycle) * 10);
  const neck: XYZ = [
    hip[0] + 0.049,
    hip[1] + 0.541 + 0.012 * sin(q.a * 4),
    hip[2],
  ];
  const head: XYZ = [neck[0] + 0.038, neck[1] + 0.163, neck[2]];
  const waist = between(hip, neck, 0.28),
    chest = between(hip, neck, 0.73);
  rig.bar(hip, waist, 0.111, 0.098, 384, 1.44);
  rig.bar(waist, chest, 0.098, 0.132, 512, 1.46);
  rig.bar(chest, neck, 0.132, 0.074, 423, 1.42);
  rig.ball(head, 0.119, 0.138, 0.111, 457);
  rig.ball([head[0] + 0.102, head[1] - 0.022, head[2]], 0.037, 0.032, 0.04, 36);
  rig.wires.push([neck, head]);
  rig.joints.push(hip, neck);
  for (let i = 0; i < 2; i++) {
    const sign = i ? -1 : 1,
      foot = feet[i],
      swing = sign * stride * cos(PI * beat);
    const pelvis: XYZ = [hip[0] - 0.023 * swing, hip[1], hip[2] + 0.103 * sign];
    const knee = hinge(pelvis, foot, 0.454);
    const shoulder: XYZ = [
      neck[0] + 0.055 * swing,
      neck[1] - 0.061,
      neck[2] + 0.187 * sign,
    ];
    const lift = i ? 0 : gesture;
    const arm = 0.426 * swing - 0.118 + 0.81 * lift;
    const elbow: XYZ = [
      shoulder[0] + 0.301 * sin(arm),
      shoulder[1] - 0.301 * cos(arm),
      shoulder[2] + 0.037 * sign,
    ];
    const bend = 0.49 + 0.35 * swing + lift * (1.75 + 0.24 * sin(q.a * 3));
    const hand: XYZ = [
      elbow[0] + 0.339 * sin(bend),
      elbow[1] - 0.339 * cos(bend),
      elbow[2] - 0.014 * sign,
    ];
    rig.bar(pelvis, knee, 0.091, 0.063, 370);
    rig.bar(knee, foot, 0.065, 0.04, 326);
    rig.bar(
      [foot[0] - 0.04, foot[1] - 0.025, foot[2]],
      [foot[0] + 0.17, foot[1] - 0.034, foot[2]],
      0.046,
      0.037,
      159,
    );
    rig.bar(shoulder, elbow, 0.067, 0.045);
    rig.bar(elbow, hand, 0.048, 0.033);
    rig.ball(hand, 0.041, 0.061, 0.046, 93);
    rig.joints.push(pelvis, knee, foot, shoulder, elbow, hand);
    const pad: XYZ = [foot[0] + 0.055, floor, foot[2]];
    const pressure = opacity * ease((floor + 0.156 - foot[1]) * 14);
    q.arc(pad, 0.125, q.key, 0.8 * pressure);
    glow(q.c, q.p(pad), 24, q.key, pressure * 0.5);
  }
  q.ripple([hip[0], floor, hip[2]], 0.76, opacity, q.key, 6);
  return { rig, hip, head, opacity };
}

export function room(q: Shot) {
  const { c, a, t, key, edge } = q;
  const voice =
    q.has("voice", "wake", "text", "spectrum") ||
    q.scene.label.includes("Speech");
  const lighting = q.has("lamp", "light");
  const sensing = q.has("scope", "radio") && !voice;
  const { rig, hip, head, opacity } = walk(q, sensing);
  const inView = (u: number) =>
    ease(min(wrap(u + 0.45), 1 - wrap(u + 0.45)) * 9.5);
  if (sensing) {
    for (let j = 0; j < 14; j++) {
      const angle = (tau * j) / 14 + 0.37 * sin(a * 2);
      const route = (u: number): XYZ => {
        const [x, y, z] = between(left, right, u),
          disturbance = opacity * bell((x - hip[0]) * 2.1);
        const r =
          sin(PI * u) *
          (0.32 + 0.083 * cos(4 * PI * u - a * 3) + 0.295 * disturbance);
        return [
          x,
          y + r * sin(angle) + 0.086 * disturbance * sin(18 * u - a * 4 + j),
          z + 1.32 * r * cos(angle),
        ];
      };
      q.stream(
        route,
        j % 4 === 0 ? key : ice,
        j % 4 === 0 ? 0.55 : 0.235,
        t * 2 + j * 0.123,
        2,
        0.86,
      );
    }
    for (let j = 0; j < 9; j++) {
      const u = wrap(t * 2 + j / 9),
        [x, y, z] = between(left, right, u);
      const r =
        (0.51 + 0.35 * opacity * bell((hip[0] - x) * 2)) * sin(PI * u) ** 0.78;
      stroke(
        c,
        curve(38, (v) =>
          q.project(x, y + r * cos(tau * v), z + r * sin(tau * v)),
        ),
        ice,
        1.31,
        0.5 * sin(PI * u),
      );
    }
  } else {
    if (voice) {
      const mouth: XYZ = [head[0] + 0.109, head[1] - 0.051, head[2]];
      sound(q, mouth, right, opacity * (0.42 + 0.58 * q.weight(0)), key);
    }
    for (let i = 0; i < 4; i++) {
      const phase = (i * PI) / 2;
      const route = (u: number): XYZ => {
        const [x, y, z] = between(right, left, u);
        const r = sin(PI * u);
        return [
          x,
          y + r * (0.47 + 0.15 * sin(phase + a + 7 * u)),
          z + r * (-1.14 + 0.18 * cos(phase + a + 7 * u)),
        ];
      };
      q.stream(
        route,
        i === 0 ? key : ice,
        i === 0 ? 0.98 : 0.35,
        t * 2 + i * 0.2,
        3,
        1.55,
      );
    }
    if (lighting) {
      const level = q.active("lamp", "light");
      q.stream(
        (u) => {
          const p = between(left, lamp, u);
          p[1] += 0.59 * sin(PI * u);
          return p;
        },
        edge,
        0.43 + 0.57 * level,
        3 * t,
        2,
      );
      glow(c, q.p(lamp), 125, "#ffad4c", 0.89 * level);
      glow(c, q.project(-2.51, 0.07, -1.24), 86, "#ffb466", 0.74 * level);
    }
    if (q.has("pixels", "text", "spectrum") || voice) {
      const out = q.weight(q.scene.cues.length - 1);
      for (let i = 0; i < 17; i++) {
        const h =
            (0.07 + 0.56 * q.envelope(t - 0.008 * i)) * (0.59 + 0.63 * out),
          x = -2.74 + (i - 8) * 0.045;
        stroke(
          c,
          [q.project(x, 1.032, 0.858), q.project(x, 1.032 + h, 0.858)],
          i < 13 ? key : edge,
          2.4,
          0.89,
        );
      }
    }
  }
  rig.draw("#80ffae");
  for (const p of [left, right]) {
    const color = p === left ? ice : key;
    q.ripple(p, 0.534, 0.85, color, 5);
    spark(c, q.p(p), color, 4 + q.envelope() * 4);
  }
  q.pin(
    lighting ? lamp : left,
    lighting ? "Lamp" : sensing ? "Transmit" : "Control",
    false,
    lighting ? edge : ice,
  );
  q.pin(right, voice ? "Speech" : sensing ? "Receive" : "Input", true);
  return (u: number) =>
    (0.65 * sin(tau * u * 29 + q.v) +
      0.4 * cos(tau * u * 43) +
      0.24 * sin(tau * u * 76)) *
    (0.15 + inView(u) * q.envelope(u) * 1.23);
}
