// Build the actual shot list on the server. A missing review can still teach
// the concept in the summary. Features found in an example file never become
// claims about the appearance, wiring or default settings of a device.
import type { Cue, Theme, Subject } from "./motionArt";

type Voice = {
  summary: string;
  explanation: string;
  processing: string;
  group: string;
};
type Evidence = {
  name: string;
  summary: string;
  groups: string[];
  capabilities: string[];
  voice?: Voice;
  detail?: string;
  files?: Record<string, string>;
  language?: string | null;
};
export type Story = {
  subject?: Subject;
  theme: Theme;
  cues: Cue[];
  title?: string;
  description?: string;
};

function cue(kind: Cue["kind"], label: string): Cue {
  return { kind, label };
}

function list(items: string[]) {
  return new Intl.ListFormat("en", { type: "conjunction" }).format(items);
}

function voiceStory(voice: Voice): Story {
  const text = voice.summary + " " + voice.explanation;
  const wake =
    /\bwake[- ]?(?:word|phrase|net)|\bkeyword (?:spotting|detection)|\bhotword/i.test(
      text,
    );
  const push = /push.to.talk|button|press.to.talk/i.test(text);
  const synth =
    /\b(?:TTS|text.to.speech|synthesi[sz]|Piper|Flite|eSpeak)/i.test(text);
  const transcribe =
    !/without transcrib|no transcription|does not transcrib/i.test(text) &&
    /transcri|speech.to.text|\b(?:Whisper|STT|ASR|MultiNet)\b|recogniz(?:e|ing) commands/i.test(
      text,
    );
  if (
    !transcribe &&
    /\bVAD\b|voice activity|detect(?:s|ing)? pauses|speech boundar/i.test(
      voice.summary,
    ) &&
    (voice.group === "Speech components" || !voice.group)
  )
    return {
      theme: "acoustic",
      cues: [
        cue("voice", "Microphone signal"),
        cue("activity", "Speech and pauses"),
      ],
      title: "Where speech begins and ends",
      description:
        "The bright sections mark speech in a simulated microphone signal. Gaps between them show where a detector can separate phrases.",
    };
  const component = voice.group === "Speech components";
  const conversation = !component && !/speech.to.text only/i.test(text);
  const service = text.match(
    /\b(?:Gemini Live|OpenAI Realtime|Ollama|Home Assistant|Groq|Alexa|Google Assistant|OpenAI|Gemini|DeepSeek|OpenRouter|ESPHome|Pipecat|OpenClaw|XiaoZhi|Wyoming)\b/i,
  )?.[0];
  const display = /\b(?:display|screen|LCD|OLED|touchscreen)\b/i.test(text);
  const robot = /\b(?:robot|servos?|robotic)\b/i.test(text);
  const room =
    /\b(?:home automation|Home Assistant|lights?|appliance|smart.home)\b/i.test(
      text,
    );
  const stages: Cue[] = [];
  if (wake)
    stages.push(cue("wake", /WakeNet/i.test(text) ? "WakeNet" : "Wake phrase"));
  else if (push) stages.push(cue("press", "Button input"));
  else if (component && synth && !transcribe)
    stages.push(cue("text", "Text input"));
  else
    stages.push(
      cue(
        "voice",
        /headset/i.test(text)
          ? "Headset microphone"
          : /microphone/i.test(text)
            ? "Microphone"
            : "Speech signal",
      ),
    );

  if (transcribe)
    stages.push(
      cue(
        "text",
        /Whisper/i.test(text)
          ? "Whisper transcription"
          : /MultiNet/i.test(text)
            ? "MultiNet commands"
            : "Recognizing speech",
      ),
    );
  const transport = [
    "MQTT",
    "WebSocket",
    "WebRTC",
    "Bluetooth",
    "ESP-NOW",
    "UDP",
    "SIP",
  ]
    .filter((key) => text.toLowerCase().includes(key.toLowerCase()))
    .join(" / ");
  if (transport && stages.length < 3) stages.push(cue("stream", transport));
  if (voice.processing && (conversation || voice.processing !== "On device")) {
    const route: Record<string, Cue["kind"]> = {
      "On device": "local",
      "Local server": "server",
      Cloud: "cloud",
      Hybrid: "hybrid",
      Configurable: "choice",
    };
    stages.push(
      cue(
        route[voice.processing] ?? "stream",
        [service, voice.processing].filter(Boolean).join(" · "),
      ),
    );
  }
  if (display) stages.push(cue("pixels", "Display"));
  else if (robot && !synth) stages.push(cue("joints", "Joint motion"));
  else if (synth)
    stages.push(
      cue(
        "spectrum",
        /Piper/i.test(text) ? "Piper synthesis" : "Speech synthesis",
      ),
    );
  else if (
    /spoken repl|spoken answer|plays? (?:the )?(?:response|answer)|talking|speaker/i.test(
      text,
    )
  )
    stages.push(cue("voice", "Spoken output"));
  else if (room && /\b(?:lamp|lights?|lighting)\b/i.test(text))
    stages.push(cue("light", "Lighting control"));
  if (stages.length === 1) stages.push(cue("spectrum", "Frequency bands"));
  return {
    theme: room
      ? "home"
      : voice.processing === "Cloud" || voice.group === "SDKs and backends"
        ? "atrium"
        : "acoustic",
    cues:
      stages.length > 4 ? [stages[0], stages[1], ...stages.slice(-2)] : stages,
    title: component
      ? synth && !transcribe
        ? "From text to speech"
        : wake
          ? "Detecting a wake phrase"
          : "How speech is processed"
      : transport
        ? "How the voice connection works"
        : display
          ? "From voice to display"
          : room
            ? "Voice control at home"
            : "Where the voice signal goes",
    description: voice.explanation,
  };
}

export function storyFor(subject: Subject, label: string, e: Evidence): Story {
  if (e.voice) return voiceStory(e.voice);
  if (subject === "voice")
    return voiceStory({
      summary: e.summary,
      group: "",
      processing: "",
      explanation: e.summary,
    });
  const purpose = (e.name + " " + e.summary)
    .replaceAll("_", " ")
    .replace(/[‐‑–—]/g, "-");
  const text = purpose + " " + (e.detail ?? "").replace(/[‐‑–—]/g, "-");
  const has = (re: RegExp) => re.test(text);
  const cap = (value: string) => e.capabilities.includes(value);
  const base = cue(subject, label);
  const touch =
    has(
      /\b(?:touch(?:screen|pad)?|buttons?|keyboard|gamepad|input device|mouse|joystick)\b/i,
    ) && !has(/non-touch/i);
  const clock = has(
    /clock|smartwatch|timepiece|\b(?:watch|watchy)\b|display the time/i,
  );
  const vision = has(
    /computer vision|image (?:detection|classification)|face (?:recognition|detection)|camera|webcam|video capture|RTSP|machine vision/i,
  );
  if (subject === "spectrum" && has(/\b(?:walkie.talkie|intercom|VoIP)\b/i))
    return {
      theme: "acoustic",
      cues: [
        cue("voice", "Voice signal"),
        cue(
          "stream",
          has(/ESP-NOW/i)
            ? "ESP-NOW"
            : has(/\bUDP\b/i)
              ? "UDP broadcast"
              : has(/\bSIP\b/i)
                ? "SIP"
                : "Audio transmission",
        ),
        cue("spectrum", "Received audio"),
      ],
      title: "Sending a voice signal",
      description:
        "Follow a voice waveform to the microphone, then watch the channel levels rise as the sound reaches the speaker.",
    };
  const home = has(
    /home assistant|smart home|home ?automation|local automation|switches, lights/i,
  );
  const screen = has(/\b(?:displays?|panel|screen|LCD|OLED|dashboard|TFT)\b/i);
  // More specific evidence wins over the general topic. Keep the individual
  // sensor channels and their order even when two entries share a category.
  const channels: [RegExp, Cue][] = [
    [/\b(?:pulse|heart[ -]?rate|ECG|PPG|heartbeat)\b/i, cue("pulse", "Pulse")],
    [
      /\b(?:skin |body |air |room )?temperatures?\b|thermometer/i,
      cue(
        "heat",
        has(/skin temperature/i) ? "Skin temperature" : "Temperature",
      ),
    ],
    [/\b(?:barometer|barometric|pressure)\b/i, cue("pressure", "Pressure")],
    [
      /\b(?:motion|accelerometer|IMU|gyros?cope|inertial)\b/i,
      cue("tilt", "Motion"),
    ],
    [/\b(?:humidity|moisture|hygrometer)\b/i, cue("moisture", "Moisture")],
    [
      /\b(?:CO2|air[ -]quality|particulates?|carbon dioxide|air pollution)\b/i,
      cue("air", "Air quality"),
    ],
  ];
  const active = channels
    .filter(([re, channel]) => {
      // A camera's Motion JPEG stream and radar motion detection are
      // different from inertial measurements such as an accelerometer.
      if (
        channel.kind === "tilt" &&
        (vision || has(/radar|motion sensing|motion detection/i))
      )
        return has(/accelerometer|\bIMU\b|gyroscope|inertial/i);
      return has(re);
    })
    .sort(([a], [b]) => text.search(a) - text.search(b))
    .map(([, c]) => c)
    .slice(0, 4);
  if (
    active.length &&
    !["layers", "profile", "joints", "mesh", "orbit"].includes(subject) &&
    (!has(
      /radar|channel state information|motion sensing|motion detection|camera|RTSP/i,
    ) ||
      cap("cap-bio-sensors")) &&
    (cap("cap-bio-sensors") ||
      has(
        /\b(?:earphone|sensors?|environmental|monitor|station|weather|measures?|wearable|thermometer|meteorological)\b/i,
      ))
  ) {
    const ear = has(/\bear(?:phones?| canal)\b/i);
    const labels = active.map((c) => c.label.toLowerCase());
    return {
      subject: "sensors",
      theme: "lab",
      cues:
        active.length > 1
          ? active
          : [...active, cue("scope", "Sampled signal")],
      title: ear
        ? "Sensing inside the ear"
        : active.length === 1
          ? "Measuring " + labels[0]
          : "Reading several sensors",
      description:
        (labels.length === 1
          ? "Compare the changing " +
            labels[0] +
            " signal with individual samples."
          : "Watch " + list(labels) + " appear in turn.") +
        " The animated readings are illustrative.",
    };
  }
  if (
    has(/rotary (?:encoder|control)|rotary-dial/i) &&
    !has(/haptic|detents?/i)
  )
    return {
      theme: "bench",
      subject: "dial",
      cues: [
        ...(touch ? [cue("press", "Key input")] : []),
        cue("dial", "Rotary input"),
        screen ? cue("pixels", "Display") : cue("digital", "Encoder pulses"),
      ],
      title: "Reading a turn",
      description:
        "Watch a rotation turn into a sequence of signals. An encoder lets software respond to a change in angle.",
    };
  if (has(/\bhaptic|detents?|input knob/i))
    return {
      subject: "dial",
      theme: "bench",
      cues: [
        cue("dial", "Rotation"),
        cue("detents", has(/detent/i) ? "Virtual detents" : "Haptic positions"),
        ...(has(/end[ -]?stops?/i) ? [cue("stops", "End stops")] : []),
      ],
      title: "How a knob gets its feel",
      description:
        "The pointer follows a turn. The highlighted positions show where a rotary control can resist movement or settle into a step.",
    };
  if (subject === "orbit") {
    const lte = has(/\bLTE\b/i);
    const ground = has(/\btowers?|terrestrial/i);
    return {
      theme: "sky",
      cues: [
        cue("orbit", "Sky map"),
        cue("pass", lte ? "Satellite LTE" : "Satellite pass"),
        ...(ground
          ? [cue("ground", has(/5G/i) ? "Ground LTE / 5G" : "Ground stations")]
          : []),
      ],
      title: ground
        ? "Satellite or ground tower?"
        : "A signal above the horizon",
      description: ground
        ? "Follow a satellite across the simulated sky. Compare its moving signal path with the fixed paths from nearby towers."
        : "Follow the bright marker over the observing station. The arcs show possible passes. Reception depends on your location and the time.",
    };
  }
  if (subject === "mesh") {
    const network = has(/Bluetooth mesh/i)
      ? "Bluetooth"
      : has(/LoRa/i) || cap("cap-lora-subghz")
        ? "LoRa"
        : "Radio";
    return {
      theme: "valley",
      cues: [
        cue("mesh", network + " mesh"),
        ...(has(/position sharing/i)
          ? [cue("locate", "Position sharing")]
          : []),
        cue("reroute", "Alternate route"),
      ],
    };
  }
  if (has(/\b(?:CNC|Grbl|motion control firmware)\b/i))
    return {
      theme: "bench",
      cues: [cue("travel", "Tool motion"), cue("digital", "Step pulses")],
      title: "From coordinates to motion",
      description:
        "Follow the programmed path across the work surface, then watch a series of electrical pulses. A stepper driver can turn those pulses into small increments of motion.",
    };
  if (has(/\b(?:reflow|soldering)\b/i) && subject === "scope")
    return {
      theme: "bench",
      cues: [cue("heat", "Heating"), cue("scope", "Temperature samples")],
    };
  if (
    has(
      /\b(?:CAN[- ]?bus|OBD[ -]?2|OBD-II|CAN interface|Modbus|logic ?analy[sz]er|OpenTherm)\b/i,
    )
  ) {
    const protocol = text.match(
      /\b(?:CAN[- ]?bus|OBD[ -]?2|OBD-II|CAN interface|Modbus|OpenTherm)\b/i,
    )?.[0];
    return {
      theme: "lab",
      cues: [
        cue("digital", protocol ?? "Logic levels"),
        cue("bits", "Byte values"),
        ...(has(/MQTT/i) ? [cue("stream", "MQTT")] : []),
      ],
      title: "From pulses to data",
      description:
        "A digital signal switches between low and high levels. The dot pattern shows an example with the project name encoded as bytes.",
    };
  }
  if (
    has(
      /\b(?:battery (?:packs?|manage\w*)|(?:micro)?inverters?|EVSE|solar|photovoltaic|charging station|energy (?:monitor\w*|meter)|power meter|UPS Tools)\b/i,
    )
  ) {
    const solar = has(/solar|photovoltaic|microinverter/i);
    const storage = has(/batter(?:y|ies)|EVSE|charging|storage/i);
    return {
      theme: "lab",
      cues: [
        ...(solar ? [cue("sun", "Sunlight")] : []),
        cue("scope", "Power over time"),
        ...(storage
          ? [cue("charge", "Stored energy")]
          : [cue("digital", "Meter readings")]),
      ],
      title:
        solar && storage ? "From sunlight to storage" : "Watching power change",
      description: storage
        ? "A changing power trace gives way to stored energy. Watch how the charge builds up over time. The values are illustrative."
        : "Watch the sample points move along the power curve. A meter turns a changing signal into a series of readings.",
    };
  }
  if (
    has(
      /\b(?:GPS|GNSS|offline maps?|OpenStreetMap|route guidance|satellite navigation|positioning)\b/i,
    ) &&
    ["pixels", "radio"].includes(subject)
  ) {
    return {
      theme: "valley",
      cues: [cue("locate", "Position fix"), cue("route", "Position trail")],
      title: "Putting a position on the map",
      description:
        "A position fix marks one point. Plotting successive positions traces a route across the landscape.",
    };
  }
  if (
    has(
      /\b(?:motion sensing|radar|channel state information|presence detection|motion sensor)\b/i,
    ) &&
    (!vision || has(/\bradar (?:sensor|system|module)|millimeter.wave radar/i))
  ) {
    return {
      theme: "home",
      cues: [cue("radio", "Signal path"), cue("scope", "Signal changes")],
      title: "Measuring a change in the room",
      description:
        "The pulses illustrate a wireless signal crossing a room. The sample points show how a receiver can track changes in that signal.",
    };
  }
  if (
    home &&
    has(/lights?|switches|automation|relay/i) &&
    !has(/LED strip|addressable/i)
  )
    return {
      theme: "home",
      cues: [
        touch ? cue("press", "Touch input") : cue("stream", "Control signal"),
        cue("local", "Control logic"),
        cue("lamp", "Lighting example"),
      ],
      title: "How a switch controls a light",
      description:
        "Follow an example command through the controller to the reading lamp. A home automation rule can link an input to an action.",
    };
  if (
    !clock &&
    /\b(?:RGBW? LEDs?|NeoPixel|WS28\d+\w*|LED(?:s| strip| matrix| lighting)|lighting|smart light|WLED|FastLED)\b/i.test(
      purpose,
    ) &&
    !has(
      /backlight|status lighting|smartwatch|controller with microphone|coding agents|Hacking Tool/i,
    ) &&
    !["layers", "profile", "scope", "joints"].includes(subject)
  ) {
    const network = has(/wi-?fi|wireless|WLAN|networked/i);
    return {
      theme: home || has(/lamp|room/i) ? "home" : "acoustic",
      subject: "light",
      cues: [
        ...(network ? [cue("radio", "Wireless control")] : []),
        cue("light", "Light sequence"),
        cue("pixels", "Color pattern"),
      ],
      title: "From a command to light",
      description:
        "Watch the lights change one by one. Sending different colors to individual pixels makes a pattern travel across the array.",
    };
  }
  if (has(/\b(?:drone|quadcopters?|flight controller)\b/i))
    return {
      theme: "valley",
      cues: [cue("tilt", "Attitude"), cue("link", "Radio path")],
      title: "Steering in three dimensions",
      description:
        "Watch the three axes tilt together as the orientation changes. The arcs illustrate how a radio link can reach across a valley.",
    };
  if (subject === "radio") {
    const local = home || has(/\b(?:room|Matter|HomeKit)\b/i);
    if (has(/\b(?:SDR|software.defined radio|spectrum analy[zs]er)\b/i))
      return {
        theme: "lab",
        cues: [cue("radio", "Radio pulse"), cue("spectrum", "Frequency bands")],
        title: "How a radio signal looks",
        description:
          "The wavefronts show a radio transmission. The columns show how signal energy can be separated into frequency bands.",
      };
    const bands = [
      "Wi-Fi",
      "LoRa",
      "Zigbee",
      "Bluetooth",
      "ESP-NOW",
      "RFID",
      "NFC",
      "sub-GHz",
      "UWB",
      "GPS",
    ].filter((x) =>
      text.toLowerCase().replaceAll("wifi", "wi-fi").includes(x.toLowerCase()),
    );
    return {
      theme: local ? "home" : "valley",
      cues: [
        cue("radio", bands[0] ?? "Radio pulse"),
        cue(
          "link",
          has(/radio control/i) ? "Control link" : (bands[1] ?? "Reception"),
        ),
      ],
    };
  }
  if (subject === "joints") {
    if (
      has(
        /desktop (?:companion|robots?\b)|desk[ -](?:buddy|pet|robot)|companion robot|expressive (?:face|twin antennas)|animated eyes/i,
      ) &&
      !has(/\b(?:walking|biped|legged|quadruped|robot(?:ic)? arm)\b/i)
    )
      return {
        theme: "bench",
        cues: [
          cue("joints", "Head rotation"),
          cue("gesture", "Arm gesture"),
          cue("pixels", "Expression"),
        ],
        title: "Giving a robot expression",
        description:
          "Watch the head tilt, hands wave and eyes blink. Combining these small movements gives a desktop companion a readable gesture.",
      };
    const leg =
      has(
        /\b(?:walk|walks|walking|biped\w*|legged|balanc\w*|quadruped\w*)\b/i,
      ) || e.groups.includes("Microduck");

    if (leg)
      return {
        theme: "lab",
        cues: [cue("tilt", "Balance"), cue("gait", "Foot placement"), base],
        title: "Balancing a step",
        description:
          "Follow the moving center of mass and the alternating footfalls. Each linkage coordinates two joint angles to place a foot.",
      };
    return {
      theme: "bench",
      cues: [
        base,
        cue("tilt", has(/\barm\b/i) ? "Tool orientation" : "Orientation"),
      ],
    };
  }
  if (subject === "layers" || subject === "profile") {
    const slicing =
      subject === "layers" || has(/3D print|slic(?:e|ing)|toolpath/i);
    const curved = has(/non.planar|curved|conformal/i);
    const grid = has(
      /openGrid|Gridfinity|storage|Multiboard|drawer layouts|honeycomb/i,
    );
    const remote = has(
      /remote|MCP|API|web interface|browser interface|plugin|network|command center/i,
    );
    const inspect = has(
      /print.failure|failure detection|monitoring|webcam|camera|spaghetti/i,
    );
    const material = has(
      /toolchang|multi.?material|multi.?colou?r|filament change|MMU /i,
    );
    const calibrate = has(/calibrat|probe|bed mesh|leveling/i);
    const path = cue(
      "layers",
      curved ? "Non-planar layers" : material ? "Material change" : "Toolpath",
    );
    const form = cue(
      "profile",
      has(/enclosure|box generator/i) ? "Enclosure profile" : "Cross sections",
    );
    const gridCue = has(/honeycomb/i)
      ? cue("honeycomb", "Honeycomb")
      : cue("grid", "Modular grid");
    const cues = [
      ...(remote
        ? [cue("stream", has(/MCP/i) ? "MCP request" : "Data exchange")]
        : []),
      ...(grid ? [gridCue] : []),
      ...(calibrate ? [cue("probe", "Calibration")] : []),
      ...(slicing && has(/CoreXY|gantry|motion system|motion controller/i)
        ? [cue("travel", "X and Y travel")]
        : []),
      form,
      ...(slicing ? [path] : []),
      ...(inspect ? [cue("scan", "Print inspection")] : []),
    ];
    if (cues.length === 1)
      cues.unshift(
        cue(
          "sketch",
          has(/OpenSCAD|Python|CadQuery|script/i)
            ? "Sketch from code"
            : "Sketch",
        ),
      );
    return {
      theme: "bench",
      cues: cues.slice(-4),
      ...(grid
        ? {
            title: "Building a modular grid",
            description:
              "Follow the shared edges as each compartment changes height. The spacing of the grid keeps neighboring profiles aligned.",
          }
        : form.label === "Enclosure profile"
          ? {
              title: "Fitting a lid to an enclosure",
              description:
                "The lid and mounting points follow the outline of the box. Watch them stay aligned as its dimensions change.",
            }
          : {}),
    };
  }
  if (subject === "traces") {
    return {
      theme: "bench",
      cues: [
        cue(
          "pads",
          has(/schematic/i) ? "Schematic connections" : "Contact pads",
        ),
        base,
        ...(has(/Gerber|fabrication|manufactur/i)
          ? [
              cue(
                "digital",
                has(/Gerber/i) ? "Gerber data" : "Fabrication data",
              ),
            ]
          : []),
      ],
    };
  }
  if (subject === "pixels") {
    if (
      /\b(?:arcade buttons|gamepads?|game controllers?)\b/i.test(purpose) &&
      !vision
    )
      return {
        theme: "atrium",
        cues: [cue("press", "Button input"), cue("pixels", "Screen response")],
        title: "From a button to a pixel",
        description:
          "Each press moves the glider. A controller sends the input, then the next frame shows the result.",
      };
    const ink = has(/\be[ -]?ink|e-?paper|e-?reader|EPUB/i);
    const input = touch || has(/controller|game console|emulat/i);
    const audio = has(/radio|audio|music|headphone|DAC\b/i);
    if (vision && has(/RTSP|streaming (?:video|image)|Motion JPEG|MJPEG/i))
      return {
        theme: "lab",
        cues: [
          cue("focus", "Image capture"),
          cue("pixels", "Video frame"),
          cue("stream", has(/RTSP/i) ? "RTSP stream" : "Video stream"),
        ],
        title: "From image to video stream",
        description:
          "The camera samples an image into pixels. A stream carries successive frames to a viewer.",
      };
    if (has(/weather|forecast/i) && !clock)
      return {
        theme: "valley",
        cues: [
          cue("weather", "Weather layers"),
          cue("route", "Across the landscape"),
        ],
        title: "Mapping the weather",
        description:
          "Follow the animated clouds over the ridges. A forecast map places changing conditions in their geographic context.",
      };
    return {
      theme: vision ? "lab" : ink ? "bench" : "atrium",
      ...(vision
        ? {
            title: "Tracking a moving subject",
            description:
              "Compare the butterfly's movement with each sampled image. The brackets mark the part of the frame that contains the subject.",
          }
        : clock
          ? {
              title: "Updating a clock face",
              description:
                "The hand sweeps across the dial and the indicator below follows its position. Time is accelerated in this illustration.",
            }
          : ink
            ? {
                title: "Refreshing an e-paper page",
                description:
                  "Follow the changing marks across the panel as the text and picture are redrawn. The refresh timing is illustrative.",
              }
            : {}),
      cues: [
        ...(input
          ? [cue("press", touch ? "Touch input" : "Button input")]
          : []),
        ...(vision
          ? [cue("focus", "Image capture")]
          : audio
            ? [cue("spectrum", "Audio bands")]
            : !input && !clock && !ink
              ? [cue("scan", "Frame scan")]
              : []),
        cue("pixels", ink ? "Pixel refresh" : label),
        ...(clock
          ? [cue("clock", "Time display")]
          : ink
            ? [cue("text", "Text display")]
            : vision
              ? [cue("scan", "Image regions")]
              : []),
      ],
    };
  }
  if (subject === "spectrum" || subject === "wake")
    return {
      theme: "acoustic",
      cues: [
        cue("voice", "Waveform"),
        cue("spectrum", has(/MIDI/i) ? "Frequency bands" : label),
      ],
    };
  if (subject === "stream") {
    const protocol = [
      "MQTT",
      "USB",
      "MCP",
      "REST",
      "WebSocket",
      "HTTP",
      "UART",
    ].find((t) => text.toUpperCase().includes(t));
    return {
      theme: "atrium",
      cues: [
        cue("stream", protocol ?? "Request and reply"),
        cue("local", "Processing"),
      ],
    };
  }
  if (subject === "scope")
    return { theme: "lab", cues: [base, cue("digital", "Digital readings")] };
  if (
    has(
      /firmware|boards?|microcontroller|Arduino|Pico|Web Serial|ESP-IDF|flash/i,
    )
  ) {
    const source = Object.values(e.files ?? {}).find((file) =>
      /\.(py|cpp|ino|rs|ts|c)$/i.test(file),
    );
    return {
      theme: "bench",
      cues: [
        cue("text", source?.split("/").at(-1) ?? e.language ?? "Source text"),
        cue("bits", "Byte encoding"),
        cue("local", "On the board"),
      ],
      title: "What a board reads",
      description:
        "Software represents text as a sequence of bytes. This example uses the project name and shows the bits a processor can read.",
    };
  }
  const files = Object.values(e.files ?? {})
    .map((file) => file.split("/").at(-1)!)
    .filter(Boolean);
  return {
    theme: "bench",
    cues: [
      cue("text", "Project name"),
      base,
      ...files.slice(0, 2).map((file) => cue("file", file)),
    ],
    ...(files.length
      ? {
          title: "Reading the project files",
          description:
            "The first grid spells the project name in bytes. Watch the same encoding turn filenames from the repository into bits.",
        }
      : {}),
  };
}
