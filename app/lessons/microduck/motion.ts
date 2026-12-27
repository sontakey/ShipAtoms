export const stand: Record<string, number> = {
  left_hip_yaw: 0,
  left_hip_roll: -Math.PI / 36,
  left_hip_pitch: -0.457924,
  left_knee: -0.00494,
  left_ankle: 0.452984,
  neck_pitch: Math.PI / 9,
  head_pitch: Math.PI / 9,
  head_yaw: 0,
  head_roll: 0,
  right_hip_yaw: 0,
  right_hip_roll: Math.PI / 36,
  right_hip_pitch: 0.457924,
  right_knee: 0.00494,
  right_ankle: -0.452984,
};
export const moves = [
  "Walk Forward",
  "Waddle",
  "Look Around",
  "Crouch",
  "Turn Head Left",
  "Turn Head Right",
  "Nod",
  "Pause",
  "Custom pose",
] as const;
export type Step = {
  move: (typeof moves)[number];
  duration: number;
  speed: number;
  stride: number;
  yaw: number;
  pitch: number;
  bob: boolean;
};
export const initial: Step = {
  move: "Walk Forward",
  duration: 3,
  speed: 1,
  stride: 0.65,
  yaw: 0,
  pitch: 20,
  bob: true,
};
export function valid(steps: Step[]) {
  return (
    steps.length > 0 &&
    steps.every(
      (s) =>
        moves.includes(s.move) &&
        typeof s.bob === "boolean" &&
        [
          [s.duration, 0.5, 10],
          [s.speed, 0.25, 2],
          [s.stride, 0, 1],
          [s.yaw, -170, 170],
          [s.pitch, -90, 90],
        ].every(([v, min, max]) => Number.isFinite(v) && v >= min && v <= max),
    )
  );
}
export function pose(s: Step, t: number) {
  const p = { ...stand },
    phase = t * 2 * Math.PI * s.speed,
    w = Math.sin(phase),
    walk =
      s.move === "Walk Forward" ||
      s.move === "Waddle" ||
      s.move === "Custom pose",
    a = walk ? s.stride : 0;
  for (const side of ["left", "right"]) {
    const sign = side === "left" ? 1 : -1;
    const bend =
      s.move === "Crouch"
        ? (0.48 * (1 - Math.cos(phase))) / 2
        : 0.32 * a * Math.max(0, w * sign);
    const swing = 0.32 * a * Math.cos(phase);
    p[side + "_hip_roll"] += (s.move === "Waddle" ? 0.26 : 0.08) * w * a;
    p[side + "_hip_pitch"] += sign * bend + swing;
    p[side + "_knee"] += sign * 2 * bend;
    p[side + "_ankle"] += sign * bend - swing;
  }
  if (s.bob && walk) p.head_pitch += 0.14 * a * Math.sin(phase * 2);
  if (s.move === "Look Around") p.head_yaw = w * 1.25;
  if (s.move === "Nod") p.head_pitch += 0.45 * w;
  if (s.move === "Turn Head Left" || s.move === "Turn Head Right")
    p.head_yaw =
      (s.move === "Turn Head Left" ? 1 : -1) * Math.min(t * s.speed * 3, 1);
  if (s.move === "Custom pose") {
    p.head_yaw = (s.yaw * Math.PI) / 180;
    p.head_pitch = (s.pitch * Math.PI) / 180;
  }
  return p;
}
