import films from "@/data/project-films.json";
import { projectLabel, type projects } from "./catalog";
import type { Illustration, Subject } from "./motionArt";
import { profiles } from "./profiles";
import { directionFor } from "./motionDirection";
import { storyFor } from "./motionStory";
import { sources } from "./source";
import { voiceBySlug } from "./voice";

type Project = Pick<
  (typeof projects)[number],
  | "slug"
  | "repo"
  | "url"
  | "name"
  | "summary"
  | "category"
  | "groups"
  | "capabilities"
  | "robotArt"
  | "has_kicad"
  | "has_cad"
  | "has_pcb"
> & { category_slug?: string };
type Film = (typeof films)[keyof typeof films];
export type FilmUrls = { mp4: string; webm: string; poster: string };
export type ProjectMotion = {
  title: string;
  description: string;
  reference: string;
} & ({ film: FilmUrls } | { scene: Illustration });

// A refresh can move the project's pin. Retain the reviewed files, but use a
// fresh illustration until someone checks the film against the new revision.
export function currentFilm(project: Project, revision: string | undefined) {
  const film: Film | undefined = (films as Record<string, Film>)[project.slug];
  if (film && film.repo === project.repo && film.revision === revision)
    return film;
}

function seedFor(slug: string) {
  let seed = 2166136261;
  for (const c of slug) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  return seed >>> 0;
}

function reference(url: string, revision?: string, readme?: string | null) {
  return revision && readme
    ? [
        url,
        "blob",
        revision,
        ...readme.split("/").map(encodeURIComponent),
      ].join("/")
    : url;
}

export function motionFor(p: Project): ProjectMotion {
  const source = sources[p.slug]?.repo === p.repo ? sources[p.slug] : undefined;
  const ref = reference(p.url, source?.sha, source?.readme);
  const reviewed = currentFilm(p, source?.sha);
  if (reviewed) {
    const url = (name: keyof Film["files"]) =>
      `/motion/${p.slug}/${name}?v=${reviewed.files[name].slice(0, 12)}`;
    return {
      title: reviewed.title,
      description: reviewed.description,
      reference: ref,
      film: {
        mp4: url("product.mp4"),
        webm: url("product.webm"),
        poster: url("poster.webp"),
      },
    };
  }

  const reviewedVoice = voiceBySlug.get(p.slug);
  const voice = reviewedVoice?.repo === p.repo ? reviewedVoice : undefined;
  const profile = source ? profiles[p.slug] : undefined;
  const detail = profile?.tagline ?? "";
  const illustrate = (
    subject: Subject,
    label: string,
    title: string,
    description: string,
  ): ProjectMotion => {
    const story = storyFor(subject, label, {
      ...p,
      voice,
      detail,
      files: source?.files,
      language: source?.language,
    });
    const text = voice?.summary ?? p.summary;
    // Word lengths from the entry drive the rhythm of its lights and waves.
    // They are illustrative and contain no recorded sound or sensor data.
    const rhythm = text
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 24)
      .map((word) => Math.min(14, word.length));
    const topic = story.subject ?? subject;
    const seed = seedFor(
      [p.slug, text, ...story.cues.map((c) => c.label)].join("/"),
    );
    const direction = directionFor(
      story,
      topic,
      label,
      seed,
      [p.name, p.summary, detail, voice?.summary, voice?.explanation].join(" "),
      !!voice,
    );
    return {
      scene: {
        subject: topic,
        seed,
        ...direction,
        name: projectLabel(p.repo) ? p.repo : p.name,
        rhythm: rhythm.length ? rhythm : [1],
        cues: story.cues,
      },
      title: story.title ?? title,
      description: story.description ?? description,
      reference: voice ? reference(p.url, voice.revision, voice.readme) : ref,
    };
  };
  if (voice) {
    const subject = /wake[- ]?(?:word|phrase|net)|keyword spotting/i.test(
      voice.summary + " " + voice.explanation,
    )
      ? "wake"
      : voice.group === "Speech components"
        ? "spectrum"
        : voice.group === "SDKs and backends"
          ? "stream"
          : "voice";
    return illustrate(
      subject,
      (subject === "wake" ? "Wake phrase" : "Speech") +
        " · " +
        voice.processing,
      "The path of a voice signal",
      voice.explanation,
    );
  }
  if (
    p.category === "AI Voice Assistants" ||
    /\b(?:voice assistant|voice activity detection|wake[- ]?(?:word|phrase)|text.to.speech|speech.to.text)\b/i.test(
      p.summary,
    )
  )
    return illustrate(
      "voice",
      "Speech",
      "The shape of speech",
      "Follow the changing amplitude of the voice signal in this illustration.",
    );

  // Teach a concept backed by the catalog. A README mention alone is never
  // evidence for the identity, appearance, topology or specs of a device.
  const tags = new Set([
    ...p.capabilities,
    ...Object.values(source?.features ?? {}).flat(),
  ]);
  const topic = [p.name, p.summary, detail]
    .join(" ")
    .replaceAll("_", " ")
    .replace(/[‐‑–—]/g, "-");
  const has = (...values: string[]) => values.some((key) => tags.has(key));
  // Prefer the project's purpose over an optional peripheral or an example
  // file. A radio library with an OLED example still teaches radio.
  const radio = () =>
    illustrate(
      "radio",
      "Radio signals",
      "How signals spread",
      "Each pulse expands from a single source. A nearby receiver sees the wavefront before a more distant one. The timing here is exaggerated.",
    );
  const sample = () =>
    illustrate(
      "scope",
      "Sampling",
      "Reading a changing signal",
      "The orange points mark samples of a continuous signal. Compare the curve with the individual readings a program could store.",
    );
  const circuit = () =>
    illustrate(
      "traces",
      "Circuit layout",
      "Following a connection",
      "A schematic shows which points connect. The layout gives each connection a physical route. Follow the highlighted traces between pads.",
    );
  if (
    /\bsatellite (?:reception|pass|tracking|LTE|signal)|\bsatellites\b|orbital|sky map/i.test(
      topic,
    )
  )
    return illustrate(
      "orbit",
      "Satellite pass",
      "A signal above the horizon",
      "Follow the orange marker across the sky. The arcs illustrate possible passes over a listening station. Actual reception depends on your location and the time.",
    );
  if (
    /\bmesh (?:communication|network|routing|protocol)|\bloramesher\b|\bbluetooth mesh\b/i.test(
      topic,
    )
  )
    return illustrate(
      "mesh",
      "Mesh networking",
      "A message takes several hops",
      "Follow the orange pulse from left to right. Each relay passes the message to a neighbor. The second pass shows another route through the same network.",
    );
  if (
    p.category_slug === "wireless-mesh-rf-security" ||
    /\b(?:Wi-?Fi motion|Wi-?Fi\/Bluetooth|radar (?:sensor|system)|millimeter-wave radar|LoRa)\b/i.test(
      topic,
    )
  )
    return radio();
  if (p.category === "PCB design")
    return illustrate(
      "traces",
      "Copper routing",
      "From pad to pad",
      "Follow the bright paths between pads. A board designer routes each connection while leaving enough clearance between neighboring traces.",
    );
  if (p.category.includes("CAD"))
    return illustrate(
      "profile",
      "Parametric design",
      "One profile, many shapes",
      "Watch the cross sections change together. A single parameter can adjust the twist of a whole surface while its height stays fixed.",
    );
  if (
    ["Slicers & toolpaths", "Printers & firmware"].includes(p.category) ||
    /\b3D print(?:ing|ers?)\b/i.test(topic) ||
    has("toolpath", "slicer")
  )
    return illustrate(
      "layers",
      "Layer preview",
      "Following a toolpath",
      "The orange point follows the outline of a slice. Each new pass adds another layer, gradually turning a flat path into a volume.",
    );
  const purpose = p.name + " " + p.summary;
  const gamepad =
    /\b(?:gamepads?|arcade buttons|game controllers?)\b/i.test(purpose) &&
    !/\b(?:robot\w*|servos?|drone)\b/i.test(purpose);
  if (
    !gamepad &&
    (p.robotArt ||
      p.category === "Firmware & robotics" ||
      p.category === "Robotics" ||
      has("Jansen linkage") ||
      /\b(?:robots?|robotics|roarm|servos?)\b/i.test(topic))
  )
    return illustrate(
      "joints",
      "Joint motion",
      "Two angles, one path",
      "Track the tip of the linkage as both joints rotate. Changing either angle moves the tip, so the controller has to coordinate them.",
    );
  const bytes = () =>
    illustrate(
      "bits",
      "UTF-8 encoding",
      "A project name in bits",
      "Each column encodes one byte of text. Read it from the top down, with lit dots for ones and dim dots for zeros.",
    );
  if (
    /\b(?:firmware platform|operating system|native (?:MMU )?Linux|BIOS)\b/i.test(
      purpose,
    ) &&
    !/watch|clock|display|game|emulat|camera/i.test(purpose)
  )
    return bytes();
  const screenFirst =
    gamepad ||
    /\b(?:camera|computer vision|video streaming|emulation|VGA|game console|graphic(?:s|al)|e[- ]?paper|weather display|timepiece|smartwatch|clock|HDMI)\b/i.test(
      purpose,
    );
  if (
    !screenFirst &&
    /\b(?:oscilloscope|biopotential|heating system\w*|logic ?analyzer|inverters?|microinverters?|batter(?:y|ies)|energy meter|energy monitor|can[- ]?bus|EVSE|reflow|bio ?sensors?)\b/i.test(
      topic,
    )
  )
    return sample();
  const audio =
    !screenFirst &&
    /\b(?:audio|synth|synthesizer|MIDI|music streaming|internet radio|web[- ]?radio|spectrum analyzer|walkie.talkie|intercom|VoIP|I2S|Opus)\b/i.test(
      topic,
    );
  if (
    screenFirst ||
    (!audio &&
      (has(
        "LED matrix",
        "cap-display-tft-oled",
        "cap-eink",
        "OLED",
        "TFT",
        "e-paper",
        "cap-camera-vision",
      ) ||
        /\b(?:displays?|e-?paper|LEDs?|LCD|cameras?|RTSP|touchscreen|screen|graphics|pixels?|AMOLED|OLED|NeoPixel|emulator|emulation|frame buffer|computer vision|face detection|video capture|game consoles?|VGA)\b/i.test(
          topic,
        )))
  )
    return illustrate(
      "pixels",
      has("LED matrix") ? "LED matrix" : "Pixel grid",
      "Painting with pixels",
      "Watch one dot as the landscape scrolls. Each pixel changes color in place to create the moving picture.",
    );
  if (p.has_kicad && !audio) return circuit();
  if (
    audio ||
    p.capabilities.some((c) =>
      ["I2S", "MIDI", "Opus", "cap-audio-voice"].includes(c),
    )
  )
    return illustrate(
      "spectrum",
      "Audio spectrum",
      "Separating frequencies",
      "Each column represents a band of frequencies, from low on the left to high on the right. The peaks shift as the mix of tones changes.",
    );
  if (
    has("cap-bio-sensors", "cap-can-and-industrial", "CAN bus", "Modbus") ||
    /\bsensors?\b/i.test(topic)
  )
    return sample();
  if (
    has(
      "cap-wifi",
      "cap-ble",
      "cap-lora-subghz",
      "Zigbee",
      "Wi-Fi",
      "Bluetooth",
      "LoRa",
      "ESP-NOW",
      "Thread network",
    ) ||
    /\b(?:LoRa|Wi-Fi|radio)\b/i.test(topic)
  )
    return radio();
  if (
    p.groups.includes("MCP") ||
    has("MCP server", "REST API", "MQTT", "WebSocket")
  )
    return illustrate(
      "stream",
      "Data exchange",
      "From request to reply",
      "The green pulses carry a request to another process. The orange pulses trace a response traveling back to the caller.",
    );
  if (p.has_pcb || has("schematic", "Gerber")) return circuit();
  if (p.has_cad || has("parametric"))
    return illustrate(
      "profile",
      "Cross sections",
      "How a shape takes form",
      "Follow the outlines from bottom to top. Joining a sequence of profiles creates a surface, a modeling operation known as a loft.",
    );
  return bytes();
}
