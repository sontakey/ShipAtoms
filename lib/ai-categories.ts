import type data from "@/data/ai-categories.json";
export type AiSlug = keyof typeof data;
export type AiProject = (typeof data)[AiSlug][number] & { repoLabel?: string };
// Collapse display-only synonyms without merging the independent filter facets.
export function distinctCardLabels(track: string, platform: string) {
  const normalize = (label: string) => label.toLowerCase()
    .replace(/[- ]+/g, " ")
    .replace(/\banaly[sz]ers?$/, "analysis")
    .trim();
  return normalize(track) === normalize(platform) ? [platform] : [track, platform];
}

export const aiCategories = [
  {
    slug: "edge-ai-vision",
    name: "Edge AI Vision & Smart Cameras",
    summary:
      "Start with Picamera2. Lock exposure, run a detector, then count false alarms as the light changes.",
    related: [
      ["/platforms/raspberry-pi", "Raspberry Pi"],
      ["/platforms/seeed-studio", "Seeed Studio"],
      ["/collections/local-ai-devices", "Local AI"],
    ],
  },
  {
    slug: "local-ai-devices",
    name: "Local AI on Small Devices",
    summary:
      "Start with Ollama. Run one prompt offline, measure memory use, then add speech with whisper.cpp.",
    related: [
      ["/collections/voice-assistants", "Voice assistants"],
      ["/platforms/m5stack", "M5Stack"],
      ["/collections/edge-ai-vision", "Vision"],
    ],
  },
  {
    slug: "ai-smart-glasses",
    name: "AI Smart Glasses & HUDs",
    summary:
      "Start with Even Demo. Send a line to the display, test paging, then add voice input with consent.",
    related: [
      ["/collections/open-wearables", "Open wearables"],
      ["/collections/edge-ai-vision", "Smart cameras"],
      ["/collections/voice-assistants", "Voice assistants"],
    ],
  },
  {
    slug: "ai-hardware-design",
    name: "AI Tools for Hardware Design",
    summary:
      "Start with mesh2cad. Recover a bracket, change one dimension, then measure the export. Use scripts to check AI edits.",
    related: [
      ["/pcb-tools", "PCB tools"],
      ["/physical-ai", "Physical AI"],
      ["/compare/ai-schematic-generators", "Schematic generators"],
    ],
  },
  {
    slug: "open-biosignal-ai",
    name: "Open-Source BCI, EMG & Biosignal AI Hardware",
    summary: "Start here with a simulated EEG in OpenBCI GUI. Learn to spot noise before you train a muscle gesture classifier. Electrodes on skin? Battery only, never mains. These builds are not medical devices.",
    firstBuild: "Find a signal in OpenBCI GUI",
    steps: [
      "Choose Synthetic in OpenBCI GUI and start streaming. Compare a repeating wave in the time plot with its peak in the frequency plot. A brain-computer interface (BCI) needs a reliable signal before it can infer a command.",
      "Choose your sensor. EEG records scalp voltage, EMG records muscle activity and ECG records heart electrical activity. Optical PPG follows blood volume changes. EDA measures skin conductance. Gel electrodes lower contact impedance. Dry contacts are reusable but can shift with motion.",
      "Keep this exercise simulated. Whenever electrodes touch a person, use purpose-built, isolated, battery-only hardware with wireless transfer. Never connect to mains, USB, a charger or bench equipment. Battery power alone does not guarantee safety.",
      "For a 40 Hz EEG band, try 250 samples per second with anti-alias filtering. Raw EMG up to 400 Hz needs more than 800 samples per second. Compare input-referred noise in microvolts RMS over the same bandwidth. Gain amplifies noise too.",
      "Try BrainFlow for repeatable playback or MyoWare Gesture for classification. Test on a separate session and count false commands at rest before connecting any actuator.",
    ],
    related: [
      ["/collections/open-wearables", "Wearables"],
      ["/collections/tinyml-sensors", "TinyML"],
      ["/physical-ai", "Physical AI"],
      ["/projects/upsidedownlabs--bioamp-exg-pill", "BioAmp EXG Pill"],
      ["/authors/upsidedownlabs", "Upside Down Labs"],
      ["/platforms/arduino", "Arduino"],
      ["/catalog?topic=open-biosignal-ai#atlas", "Project map"],
    ],
  },
  {
    slug: "ai-eink-gadgets",
    name: "AI E-Ink & Ambient Desk Gadgets",
    summary:
      "Build a morning display with InkyPi. Learn when to refresh the screen, which feeds can stay local and where an AI briefing needs a cloud service.",
    firstBuild: "Make a morning frame",
    steps: [
      "With a Pi Zero 2 W powered off, fit a supported Inky Impression display. Boot from a fresh Raspberry Pi OS card and install InkyPi.",
      "Open the web interface from the same network. Display the clock and time one full refresh.",
      "Upload a high-contrast note and schedule it after the clock in a morning playlist. Neither screen needs a model key.",
      "Read the note from your desk. Enlarge any hard-to-read text and choose an interval that leaves time to read it between redraws.",
    ],
    related: [
      ["/collections/ai-smart-home", "Smart home"],
      ["/collections/local-ai-devices", "Local AI"],
      ["/catalog?topic=ai-eink-gadgets#atlas", "Project map"],
    ],
  },
  {
    slug: "ai-lab-instruments",
    name: "AI Lab Instruments, Test Gear & Automated Workbenches",
    summary:
      "Measure a pulse, test a board and automate a bench check. Most tools use fixed rules. RIGOL MCP lets an AI assistant read a scope.",
    firstBuild: "Measure a pulse in PulseView",
    steps: [
      "Open a new PulseView session and select the demo device. No hardware is needed.",
      "Click Run, capture a few cycles and stop. Zoom in on a repeating digital signal.",
      "Enable the cursors and place them at the start and end of one high pulse. Record its width.",
      "Move the second cursor to the next rising edge. Divide the high time by this full period and multiply by 100 to find the duty cycle.",
    ],
    related: [
      ["/pcb-tools", "PCB tools"],
      ["/collections/ai-hardware-design", "Hardware design"],
      ["/catalog?topic=ai-lab-instruments#atlas", "Project map"],
    ],
  },
  {
    slug: "ai-drones-rovers",
    name: "Open-Source AI Drones & Autonomous Rovers",
    summary:
      "Learn how a robot senses obstacles, picks a path and controls its motors. Start with a simulated PX4 drone on your computer.",
    firstBuild: "Inspect a virtual drone",
    steps: [
      "Install the PX4 development environment with Gazebo and open the PX4-Autopilot folder.",
      "Run make px4_sitl gz_x500. Open QGroundControl and check the simulated position on the map.",
      "Stop the simulation and run make px4_sitl gz_x500_depth to add a depth camera.",
      "Place a box in front of the camera in Gazebo. Move it closer and compare the depth images. Detecting the box is only the first step toward avoiding it.",
    ],
    related: [
      ["/physical-ai", "Physical AI"],
      ["/collections/edge-ai-vision", "Edge AI vision"],
      ["/catalog?topic=ai-drones-rovers#atlas", "Project map"],
    ],
  },
  {
    slug: "ai-smart-home",
    firstBuild: "Control a lamp by voice",
    steps: [
      "Choose one lamp in Home Assistant, give it a short name and expose it to Assist.",
      "Test the command in Assist with text. Fix any naming conflicts before adding audio.",
      "Flash the Atom Echo firmware, add it to Home Assistant and select a local voice pipeline.",
      "Ask for the lamp from across the room. Check the transcript to separate a missed wake word from a misunderstood command.",
    ],
    name: "AI Home Automation & Local Smart-Home Hardware",
    summary:
      "Learn which decisions can stay inside your home. Start with an Atom Echo and one lamp, then try room sensors and power forecasts.",
    related: [
      ["/collections/voice-assistants", "Voice AI"],
      ["/collections/tinyml-sensors", "TinyML"],
      ["/catalog?topic=ai-smart-home#atlas", "Project map"],
    ],
  },
  {
    slug: "tinyml-sensors",
    firstBuild: "Teach the Nano a wave",
    steps: [
      "Flash the Edge Impulse firmware and connect the Nano to Studio.",
      "Record ten waves and ten still periods at the same sampling rate.",
      "Train on both labels, export the model and run it on the board.",
      "Try a new wearer. Count missed waves and false triggers separately.",
    ],
    name: "TinyML for Audio & Sensors",
    summary:
      "Learn how a tiny model turns sound or motion into a decision on the device. Start with a wrist gesture on the Nano 33 BLE Sense.",
    related: [
      ["/collections/voice-assistants", "Voice AI"],
      ["/collections/local-ai-devices", "Local AI"],
      ["/collections/esp32-s3", "ESP32-S3"],
    ],
  },
] satisfies {
  slug: AiSlug;
  firstBuild?: string;
  steps?: string[];
  name: string;
  summary: string;
  related: string[][];
}[];
