import { type Context } from "./motionPaint";
import { Shot, type Fonts } from "./motionCamera";
import { record } from "./motionRecord";
import { network } from "./motionNetwork";
import { room } from "./motionRoom";
import { captions } from "./motionCaptions";
import { companion } from "./motionCompanion";
import { fabrication } from "./motionFabrication";
import { design } from "./motionDesign";
import { robot } from "./motionRobot";
import { landscape } from "./motionLandscape";
import { circuit } from "./motionCircuit";
import { control } from "./motionControl";
import { instrument } from "./motionInstrument";
import { power } from "./motionPower";
import { display } from "./motionDisplay";
import { vision } from "./motionVision";
import { light } from "./motionLight";
import { bytes } from "./motionBytes";
import { speech } from "./motionSpeech";

export const subjects = [
  "voice",
  "spectrum",
  "stream",
  "pixels",
  "profile",
  "layers",
  "traces",
  "radio",
  "orbit",
  "joints",
  "scope",
  "bits",
  "wake",
  "mesh",
  "sensors",
  "dial",
  "light",
] as const;
export const renderers = {
  speech,
  room,
  network,
  record,
  companion,
  captions,
  fabrication,
  design,
  robot,
  circuit,
  landscape,
  instrument,
  control,
  power,
  display,
  vision,
  light,
  bytes,
};
export type Stage = keyof typeof renderers;
export type SetId = keyof typeof import("../data/motion-stages.json");

export const themes = [
  "acoustic",
  "atrium",
  "bench",
  "home",
  "sky",
  "lab",
  "valley",
] as const;
export type Theme = (typeof themes)[number];
export type Subject = (typeof subjects)[number];
export type Cue = {
  kind:
    | Subject
    | "activity"
    | "gesture"
    | "digital"
    | "file"
    | "travel"
    | "sketch"
    | "probe"
    | "grid"
    | "lamp"
    | "weather"
    | "locate"
    | "route"
    | "press"
    | "text"
    | "local"
    | "server"
    | "cloud"
    | "choice"
    | "hybrid"
    | "pulse"
    | "heat"
    | "pressure"
    | "tilt"
    | "moisture"
    | "air"
    | "detents"
    | "stops"
    | "pass"
    | "ground"
    | "reroute"
    | "sun"
    | "charge"
    | "link"
    | "gait"
    | "honeycomb"
    | "pads"
    | "focus"
    | "clock"
    | "scan";
  label: string;
};
export type Illustration = {
  set: SetId;
  stage: Stage;
  camera: number[];
  variant: number;
  cues: Cue[];
  rhythm: number[];
  backdrop: string;
  subject: Subject;
  name: string;
  label: string;
  seed: number;
};
export const duration = 8;

// All exports, posters and the web player call the same elapsed-time function.
// Only the room and its lights are baked. Signal paths share its lens.
export function drawFrame(
  c: Context,
  scene: Illustration,
  seconds: number,
  fonts?: Fonts,
  plate?: HTMLImageElement,
) {
  const q = new Shot(
    c,
    scene,
    (((seconds % duration) + duration) % duration) / duration,
    fonts,
  );
  c.save();
  c.scale(c.canvas.width / 960, c.canvas.height / 540);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.save();
  c.translate(480 + q.shift, 270);
  c.scale(q.zoom, q.zoom);
  c.translate(-480, -270);
  if (plate?.complete && plate.naturalWidth) c.drawImage(plate, 0, 0, 960, 540);
  else {
    c.fillStyle = "#071319";
    c.fillRect(0, 0, 960, 540);
  }
  const trace = renderers[scene.stage](q);
  c.restore();
  q.legend(trace);
  c.restore();
}
