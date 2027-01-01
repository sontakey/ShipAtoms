import { type Shot, type XYZ, between } from "./motionCamera";
import {
  bone,
  ice,
  wrap,
  tau,
  stroke,
  spark,
  glow,
  curve,
  bell,
  dot,
  gradient,
} from "./motionPaint";
import { speaker, sound } from "./motionSpeech";
import { Rig, hinge } from "./motionRig";
const { sin, cos, PI, abs, sign } = Math;

// A little kinetic puppet. Its head, eyelids and wrists all listen to the
// same phrase. The surface is an illustration of an expression, not a model.
export function companion(q: Shot) {
  const { c, scene, key, t, a, edge } = q;
  const monitor = [1, 2].includes(scene.variant);
  const mic = scene.variant % 2 === 0;
  const gesture = q.has("gesture");
  const output = q.weight(scene.cues.length - 1);
  const hands: XYZ[] = [];
  const nod = 0.062 * sin(a * 3) + 0.051 * cos(a * 5) * output;
  const roll = 0.116 * sin(a * 2 + 0.5) + 0.06 * output;
  const yaw = q.spin + 0.35 * sin(a - 1.1) + 0.095 * sin(a * 3 + q.v * 6);
  const h = 1.937 + nod;
  const face = (x: number, y: number, z: number): XYZ => {
    const u = x * cos(roll) - y * sin(roll);
    const v = x * sin(roll) + y * cos(roll);
    const w = z * cos(0.21 - nod) - v * sin(0.21 - nod);
    return [
      u * cos(yaw) + w * sin(yaw),
      h + v * cos(0.21 - nod) + z * sin(0.21 - nod),
      0.348 + w * cos(yaw) - u * sin(yaw),
    ];
  };
  const trigger = q.weight(0);
  const rig = new Rig(q);
  q.ripple([0, 0.132, 0.348], 1.27, 0.78, key, 4);
  for (const side of [-1, 1]) {
    const base: XYZ = [0.309 * side, 0.158, 0.351];
    const knee: XYZ = [side * 0.37, 0.468, 0.344 + 0.126 * sin(a * 2 + side)];
    const hip: XYZ = [0.264 * side, 0.683 + nod * 0.39, 0.327];
    rig.bar(base, knee, 0.115, 0.095, 343);
    rig.bar(knee, hip, 0.095, 0.124, 251);
    rig.ball([base[0], 0.207, 0.445], 0.204, 0.074, 0.219, 318);
    rig.joints.push(base, knee, hip);
    const shoulder: XYZ = [0.497 * side, 1.12 + nod, 0.348];
    const wave = gesture
      ? q.active("gesture") * (side === 1 ? 1 : 0.36)
      : side === 1
        ? output
        : trigger;
    const hand: XYZ = [
      side * (1.079 + 0.102 * sin(a * 3 + side) * wave),
      0.892 + 0.689 * wave + 0.098 * sin(a * 4 + side),
      0.539,
    ];
    hands.push(hand);
    const elbow = hinge(shoulder, hand, 0.465, -side);
    rig.bar(shoulder, elbow, 0.086, 0.08);
    rig.bar(elbow, hand, 0.072, 0.091);
    rig.joints.push(shoulder, elbow, hand);
    rig.ball(hand, 0.109, 0.113, 0.11, 155);
    for (let i = -1; i <= 1; i++) {
      const phi = side * (0.44 + 0.27 * i + wave * 0.38 * sin(a * 6));
      rig.bar(
        hand,
        [
          hand[0] + 0.172 * sin(phi),
          hand[1] + 0.172 * cos(phi),
          hand[2] + 0.024 * i,
        ],
        0.025,
        0.018,
        51,
      );
    }
  }
  rig.bar(
    [0, 0.591 + nod * 0.39, 0.345],
    [0, 1.241 + nod, 0.345],
    0.346,
    0.526,
    1608,
    0.79,
  );
  rig.ball([0, 1.283 + nod, 0.348], 0.29, 0.205, 0.218, 396);
  for (let j = 0; j < 6; j++) {
    const r = 0.353 + 0.026 * j;
    q.arc([0, 0.66 + j * 0.093 + nod * 0.58, 0.345], r, key, 0.56, 1.13);
  }
  rig.draw();
  const input: XYZ = mic ? [-2.265, 1.882, 0.679] : [-2.671, 0.649, 0.402];
  const end: XYZ = monitor ? [2.661, 1.428, -0.254] : [2.73, 0.671, 0.337];
  if (gesture) {
    for (const [i, hand] of hands.entries()) {
      const force = 0.2 + 0.73 * q.active("gesture");
      q.ripple(hand, 0.264, force, i ? key : ice, 5);
      q.stream(
        (u) => between([0, 0.28, 0.33], hand, u),
        i ? key : ice,
        0.6 * force,
        3 * t,
        2,
      );
    }
  } else {
    sound(q, input, face(-0.852, -0.016, 0.032), 0.32 + 0.58 * trigger, ice);
    if (!mic) speaker(q, input, 0.408, trigger * 0.64 + 0.23);
    if (!monitor) speaker(q, end, 0.486, 0.33 + 0.64 * output);
  }
  if (monitor) {
    for (let i = 0; i < 25; i++) {
      const y =
        (0.12 + 0.33 * q.envelope(t - 0.009 * i)) * (0.44 + 0.58 * output);
      const x = 2.661 + (i - 12) * 0.053;
      stroke(
        c,
        [q.project(x, 1.428 + y, -0.251), q.project(x, 1.428 - y, -0.251)],
        i % 5 === 0 ? edge : key,
        2.67,
        0.96,
      );
    }
  }
  if (!gesture)
    q.stream(
      (u) => {
        const [x, y, z] = between(face(0.894, -0.103, 0.063), end, u);
        return [x, y + 0.26 * sin(PI * u), z + 0.27 * sin(PI * u)];
      },
      edge,
      0.37 + 0.63 * output,
      t * 3,
      3,
    );
  for (let i = 0; i < 12; i++) {
    const p = q.project(
      2.13 + 0.349 * (i % 4),
      0.467,
      0.61 + 0.354 * Math.floor(i / 4),
    );
    const u = wrap(3 * t + 0.079 * i + q.rand(i) * 0.26);
    glow(c, p, 33, i % 3 ? key : edge, bell((u - 0.5) * 11));
  }
  // Nested superellipse rims turn with the head, with the near face last.
  const power = 0.38 + q.rand(18) * 0.33;
  const polar = (a: number) => sign(a) * abs(a) ** power;
  const rim = (w: number, height: number, z: number) =>
    curve(84, (v) =>
      q.p(face(w * polar(cos(v * tau)), height * polar(sin(v * tau)), z)),
    );
  const style = scene.seed % 3;
  for (const side of [-1, 1]) {
    const base = face(0.52 * side, 0.509, -0.069);
    const tip = face((0.644 + 0.048 * sin(a * 3)) * side, 0.986 + nod, -0.09);
    q.path([base, tip], ice, 2.1, 0.79);
    spark(c, q.p(tip), side === -1 ? key : edge, 4.6 + q.envelope() * 3.3);
    for (let j = 0; j < 8; j++)
      stroke(
        c,
        curve(54, (u) =>
          q.p(
            face(
              side * (0.893 + j * 0.026),
              0.34 * cos(u * tau),
              0.28 * sin(u * tau),
            ),
          ),
        ),
        j % 3 ? ice : key,
        1.41,
        0.69,
      );
  }
  const front = q.p(face(0, 0.01, 0.489));
  glow(c, front, 133, key, 0.194);
  const g = gradient(c, q.p(face(-1, 0.65, 0.4)), q.p(face(1, -0.5, 0.4)), [
    "#34575e",
    "#143343",
    "#041921",
    "#28323a",
  ]);
  for (let k = 0; k < 13; k++) {
    const r = 0.925 + 0.08 * sin((k * PI) / 12);
    const path = rim(r, 0.665 * r, -0.444 + k * 0.074);
    stroke(
      c,
      path,
      k % 3 ? ice : bone,
      k === 0 ? 2.7 : 1.44,
      k === 0 ? 1 : 0.72,
      k === 0 ? g : undefined,
    );
  }
  stroke(c, rim(0.921, 0.607, 0.457), key, 2.7, 1, g);
  stroke(c, rim(0.822, 0.518, 0.468), ice, 1.4, 0.95, "#05151f");
  const blink =
    bell((wrap(t + q.v) - 0.5) * 45) + bell((wrap(t + q.v + 0.42) - 0.5) * 69);
  const gaze = 0.063 * sin(a * 3) + 0.058 * sin(a);
  const led = (x: number, y: number) => q.p(face(x, y, 0.487));
  for (const s of [-1, 1]) {
    const x = s * 0.356 + gaze;
    const eye = led(x, 0.079);
    glow(c, eye, 36, key, 0.67);
    if (style === 1) {
      stroke(
        c,
        curve(20, (u) =>
          led(x + 0.287 * (u - 0.5), 0.056 + 0.147 * (1 - blink) * sin(u * PI)),
        ),
        key,
        8,
      );
    } else {
      const r = 0.156 * (1 - blink) * (0.87 + 0.19 * trigger);
      stroke(
        c,
        [led(x, 0.085 + r), led(x, 0.085 - r)],
        key,
        style === 0 ? 15 : 10,
      );
      dot(c, led(x + 0.016, 0.102 + r * 0.73), 3, bone, 0.94);
    }
    for (let j = 0; j < 3; j++)
      stroke(
        c,
        [
          led(x + (j - 1) * 0.065, -0.196),
          led(x + (j - 1) * 0.065 + 0.026, -0.143),
        ],
        edge,
        3.75,
        0.57 + 0.39 * output,
      );
  }
  const speak = gesture ? output * 0.064 : output * q.envelope(t) * 0.129;
  for (const s of [-1, 1]) {
    stroke(
      c,
      curve(32, (u) =>
        led((u - 0.5) * 0.354, -0.105 - (0.086 + s * speak) * sin(u * PI)),
      ),
      key,
      3.7,
      0.94,
    );
  }
  if (gesture) {
    q.pin(face(-0.61, 0.524, 0.302), "Head tilt");
    q.pin(hands[1], "Wrist", true);
    return (u: number) => 0.57 * sin(tau * u * 3) + 0.38 * cos(tau * u * 5);
  }
  q.pin(input, mic ? "Microphone" : "Input");
  q.pin(end, monitor ? "Display" : "Reply", true);
  return (u: number) => q.envelope(u) * sin(u * tau * 29 + q.v * 4) * 1.49;
}
