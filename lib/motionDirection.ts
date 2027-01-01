// The catalog chooses a scene using the reviewed story, before any client
// code runs. Only the chosen camera and WebP URL go to the project page.
import stages from "../data/motion-stages.json";
import type { Cue, SetId, Stage, Subject } from "./motionArt";
import type { Story } from "./motionStory";

export const sets = Object.keys(stages) as SetId[];

export function directionFor(
  story: Story,
  subject: Subject,
  label: string,
  seed: number,
  evidence: string,
  reviewedVoice: boolean,
) {
  const { theme, cues } = story;
  const has = (...kinds: Cue["kind"][]) =>
    cues.some((c) => kinds.includes(c.kind));
  const matches = (pattern: RegExp) => pattern.test(evidence);
  const scene = (ids: SetId[], caption = label) => {
    // The seed only breaks ties between suitable sets. A print head, for
    // example, is never sent to a drafting table without rails.
    const set = ids[(seed >>> 8) % ids.length];
    const { stage, camera, variant } = stages[set];
    return {
      set,
      stage: stage as Stage,
      camera,
      variant,
      label: caption,
      backdrop: "/motion/sets/" + set + ".webp",
    };
  };
  if (has("gesture"))
    return scene(
      matches(/\b(?:display|screen|eyes|face)\b/i) ? ["parlor"] : ["atelier"],
      "Robot gestures",
    );
  if (has("activity")) return scene(["dictation", "scribe"]);
  if (reviewedVoice || subject === "voice" || subject === "wake") {
    if (
      has("joints") ||
      matches(/\b(?:servo|robot|robotic|desk pet|animatronic)\b/i)
    )
      return scene(
        has("pixels")
          ? ["parlor", "den"]
          : ["workshop", "parlor", "den", "atelier"],
      );
    if (cues[0].kind === "text") return scene(["reader", "narrator"]);
    if (has("pixels")) return scene(["onair", "library"]);
    if (theme === "home") return scene(["home", "loft", "penthouse", "flat"]);
    if (subject === "stream")
      return scene(["exchange", "switchyard", "datacenter", "uplink"]);
    if (has("text") && (!has("spectrum") || subject === "spectrum"))
      return scene(["scribe", "dictation"]);
    if (has("cloud", "server", "hybrid") && !has("wake", "press"))
      return scene(
        has("stream")
          ? ["exchange", "uplink"]
          : ["broadcast", "console", "switchyard", "datacenter"],
      );
    if (has("cloud", "server")) return scene(["broadcast", "console"]);
    return scene(["booth", "session"]);
  }
  if (has("lamp"))
    return scene(["loft", "penthouse", "flat"], "Lighting control");
  if (subject === "light")
    return scene(["prism", "aurora"], "Addressable light");
  if (has("dial"))
    return scene(has("detents") ? ["dial"] : ["encoder"], "Rotary input");
  if (has("weather")) return scene(["forecast"], "Weather map");
  if (has("orbit")) return scene(["sky"]);
  if (has("route"))
    return scene(
      matches(/\b(?:marine|boat|lake|water|trail|off[- ]road|LoRa|APRS)\b/i)
        ? ["lake"]
        : ["streets"],
      "Position tracking",
    );
  if (theme === "home")
    return scene(
      ["home", "loft", "penthouse", "flat"],
      has("scope") ? "Motion sensing" : "Radio link",
    );
  if (theme === "valley") {
    if (has("tilt")) return scene(["ridge"], "Flight control");
    if (has("mesh")) return scene(["valley", "ridge", "district"]);
    return scene(
      matches(/\b(?:bluetooth|wi-?fi|wireless LAN|network router)\b/i)
        ? ["city", "district"]
        : ["ridge", "valley"],
    );
  }
  if (has("bits"))
    return scene(
      has("digital") ? ["logic"] : ["ticker", "matrix", "terminal"],
      has("digital") ? "Digital signal" : "UTF-8 encoding",
    );
  if (has("sun", "charge"))
    return scene(has("sun") ? ["solar"] : ["storage"], "Power and energy");
  if (has("travel") && has("digital")) return scene(["plotter"], "Tool motion");
  if (has("grid", "honeycomb"))
    return scene(["layout", "blueprint"], "Modular design");
  if (has("layers"))
    return scene(["kiln", "toolroom", "extrusion", "gantry"], "Layer preview");
  if (has("profile"))
    return scene(["drafting", "drawing"], "Parametric design");
  if (has("traces")) return scene(["copper", "etch", "solder", "routing"]);
  if (has("gait"))
    return scene(
      matches(
        /quadruped|four[- ](?:legged|(?:Jansen )?legs)|OpenCat|SpotMicro/i,
      )
        ? ["track"]
        : ["balance", "stride"],
      "Walking cycle",
    );
  if (has("joints")) return scene(["linkage", "assembly"]);
  if (has("focus"))
    return scene(has("stream") ? ["capture"] : ["viewfinder"], "Image capture");
  if (has("clock")) return scene(["clock", "timepiece"], "Time display");
  if (has("pixels")) {
    if (has("text")) return scene(["paper", "ink"], "Ink refresh");
    if (
      matches(
        /\b(?:game|retro|gaming|emulat\w*|gamepads?|game controllers?|arcade)\b/i,
      )
    )
      return scene(["arcade"]);
    return scene(["marquee", "mosaic"]);
  }
  if (
    subject === "sensors" ||
    has("heat", "pulse", "pressure", "air", "moisture", "tilt")
  )
    return scene(["sensor", "probe"], "Sensor readings");
  if (has("scope", "radio"))
    return scene(
      ["scope", "meter"],
      has("radio") ? "Radio spectrum" : "Signal sampling",
    );
  if (subject === "spectrum") {
    if (has("stream")) return scene(["booth", "session"], "Audio transmission");
    if (matches(/\b(?:MIDI|synthesizer|keyboard|synth)\b/i))
      return scene(["synth", "tape"]);
    return scene(["stereo", "soundcheck"]);
  }
  if (subject === "stream")
    return scene(["exchange", "switchyard", "datacenter", "uplink"]);
  return scene(["ticker", "matrix", "terminal"], "UTF-8 encoding");
}
