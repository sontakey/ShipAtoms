// Keep the timeline usable in the controls without loading WebGL.
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function smoothstep(v: number, lo = 0, hi = 1) {
  const t = clamp((v - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
}
export const filmSeconds = 12;
export const introSeconds = 4.8;
export const cuts = [0, 3, 5.75, 8.5, filmSeconds] as const;
export const isDetail = (seconds: number) =>
  seconds >= cuts[1] && seconds < cuts[3];
export type Motion = "still" | "intro" | "card" | "playing" | "paused";
export type FilmCommand = "intro" | "play" | "pause" | "exit" | number;

// The camera runs on visible time. Abandon the previous timestamp when the
// viewport, tab or player is suspended so resuming never skips a shot.
export class MotionClock {
  seconds = 0;
  private origin?: number;

  constructor(public mode: Motion = "still") {}

  get cinematic() {
    return this.mode === "playing" || this.mode === "paused";
  }

  get running() {
    return this.mode !== "still" && this.mode !== "paused";
  }

  suspend() {
    this.origin = undefined;
  }

  command(command: FilmCommand) {
    this.suspend();
    if (typeof command === "number") {
      if (!Number.isFinite(command)) return;
      this.seconds = clamp(command, 0, filmSeconds);
      this.mode = "paused";
    } else if (command === "intro") {
      this.mode = "intro";
      this.seconds = 0;
    } else if (command === "play") {
      if (!this.cinematic || this.seconds === filmSeconds) this.seconds = 0;
      this.mode = "playing";
    } else if (command === "pause") {
      if (this.cinematic) this.mode = "paused";
    } else {
      this.mode = "still";
      this.seconds = 0;
    }
  }

  advance(now: number) {
    if (!this.running) return;
    // Use one time origin instead of summing frame deltas. Each hard cut
    // lands on the same frame at a given refresh rate, even on long loops.
    this.origin ??= now - this.seconds * 1000;
    this.seconds = Math.max(0, now - this.origin) / 1000;
    if (this.cinematic) this.seconds %= filmSeconds;
    else if (this.seconds >= introSeconds) this.command("exit");
  }
}

// Relative to the board face. Roll is applied before pitching the camera.
// Scale is the magnification at the target, measured against the face-on shot.
export function cameraFrame() {
  return {
    u: 0.5,
    v: 0.5,
    pitch: 0,
    roll: 0,
    scale: 1,
    fov: 20,
    sweep: 0,
  };
}
export type CameraFrame = ReturnType<typeof cameraFrame>;

// See docs/pcb-art-motion-reference.md. The close passes have velocity at
// both ends. A smoothstep on every cut would make four stop-start moves.
export function sampleFilm(
  seconds: number,
  boardAspect: number,
  out: CameraFrame = cameraFrame(),
) {
  const shot =
    seconds < cuts[1] ? 0 : seconds < cuts[2] ? 1 : seconds < cuts[3] ? 2 : 3;
  const t = clamp((seconds - cuts[shot]) / (cuts[shot + 1] - cuts[shot]), 0, 1);
  const eased = smoothstep(t);
  const p = shot === 1 || shot === 2 ? lerp(t, eased, 0.35) : eased;
  const portrait = smoothstep(1 - boardAspect, 0, 0.34);
  const wide = smoothstep(boardAspect, 1, 1.5);
  if (shot === 0) {
    out.u = 0.5 + lerp(-0.006, 0.01, portrait) * p;
    out.v = 0.5 + 0.026 * p;
    out.pitch = (24 - portrait) * p;
    out.roll = (13 + portrait) * p;
    out.scale = lerp(1, lerp(0.863, 0.977, portrait), p);
    out.fov = lerp(20, 23.1, p);
    out.sweep = lerp(-0.12, 0.3, p);
  } else if (shot === 1) {
    out.u = lerp(
      0.25 + 0.16 * portrait + 0.12 * wide,
      0.44 + 0.11 * portrait + 0.16 * wide,
      p,
    );
    out.v = lerp(
      0.3 - 0.02 * portrait,
      0.41 + 0.02 * portrait + 0.03 * wide,
      p,
    );
    out.pitch = lerp(49, 33, p);
    out.roll = lerp(21, 12, p);
    out.scale = lerp(2.68 - 0.095 * portrait, 2.17 + 0.16 * portrait, p);
    out.fov = lerp(21.8, 22.4, p);
    out.sweep = lerp(-0.23, 0.25, p);
  } else if (shot === 2) {
    out.u = lerp(
      0.43 + 0.14 * portrait,
      0.5 - 0.03 * portrait + 0.17 * wide,
      p,
    );
    out.v = lerp(
      0.71 - 0.05 * portrait - 0.12 * wide,
      0.84 - 0.02 * portrait - 0.09 * wide,
      p,
    );
    out.pitch = lerp(50 + 6 * portrait, 27 + 10 * portrait, p);
    out.roll = lerp(-19 - 4 * portrait, -10 - 5 * portrait, p);
    out.scale = lerp(
      3.23 - 0.86 * portrait - 0.42 * wide,
      3.22 - 1.32 * portrait - 0.7 * wide,
      p,
    );
    out.fov = lerp(22.6, 21.1, p);
    out.sweep = lerp(-0.24, 0.12, p);
  } else {
    out.u = lerp(0.514 - 0.032 * portrait, 0.5, p);
    out.v = lerp(0.539, 0.5, p);
    out.pitch = 46 * (1 - p);
    out.roll = -25 * (1 - p);
    out.scale = lerp(0.734 + 0.141 * portrait, 1, p);
    out.fov = lerp(23.1, 20, p);
    out.sweep = lerp(-0.4, -0.12, p);
  }
  return out;
}

// Start and finish at the poster's own projection. The intermediate pose
// approaches the board normal in a shallow arc and never cuts to a closeup.
export function sampleIntro(seconds: number) {
  const phase = clamp(seconds / introSeconds, 0, 1);
  return smoothstep(1 - Math.abs(phase * 2 - 1));
}
