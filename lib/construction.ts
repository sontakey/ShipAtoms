// The four surfaces are the reviewed CAD bakes in data/3d-models-registry.json.
// Each shot starts and ends on a common particle pose with the adjacent shot.
export const devices = [
  ["m5stack-stackchan", "M5Stack StackChan"],
  ["nvidia-jetson-orin-nano-super-developer-kit", "Jetson Orin Nano Super"],
  ["pollen-robotics-microduck", "Microduck"],
  ["pollen-robotics-reachy-mini", "Reachy Mini"],
] as const;

export const beat = 6.4;
export const opening = 1.84;
export const period = beat * devices.length;

export function shot(time: number) {
  const seconds = (time + opening) % period;
  const index = Math.floor(seconds / beat);
  const local = seconds - index * beat;
  const arriving = local < beat / 2;
  const turn = arriving ? local : local - beat;
  // Each ID follows the same orbit on either side of a handoff. Switch
  // geometry only at the instant all the pieces have left the surface.
  const orbit = (index + (arriving ? devices.length - 1 : 0)) % devices.length;
  const scatter = Math.max(0, 1 - Math.abs(turn) / 2.15);
  const phase = scatter === 0 ? "hold" : arriving ? "forming" : "scatter";
  // Portrait cameras can get closer to the three upright robots. Ease back
  // to the board's framing before every handoff to keep the orbits aligned.
  const ease = Math.min(1, Math.max(0, (scatter - 0.2) / 0.68));
  const pullback = index === 1 ? 1 : ease * ease * (3 - 2 * ease);
  return { index, orbit, turn, scatter, phase, seconds, local, pullback };
}

// x/y/z in [-1,1] refer to the square reserved for the assembled object.
// Angles are in radians. No speculative device geometry is generated here.
export const poses = [
  // span of CAD bake, screen span, pitch, yaw, roll, grid spacing
  [28, 1.38, 0.31, -0.47, -0.104, 0.028],
  [44, 1.4, 0.78, 0.59, -0.08, 0.024],
  [52, 1.69, 0.19, -0.57, -0.08, 0.022],
  [46, 1.71, 0.24, -0.38, 0.132, 0.024],
];
export const pieces = 16384;
