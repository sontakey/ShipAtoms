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
      ["/collections/ai-underwater-robots", "Underwater robots"],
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
    slug: "ai-underwater-robots",
    name: "Underwater Robots & Marine AI",
    summary: "Start here with VIAME. Find fish in recorded dive footage, then explore how a robot sees, measures depth and finds its way without GPS.",
    firstBuild: "Detect fish in dive footage",
    steps: [
      "Start on a laptop with VIAME Desktop and the default-fish add-on. Open examples/object_detection and launch the run_fish_without_motion script on the supplied image list. Inspect the boxes before trying your own dive footage. A GPU can speed up inference.",
      "Pick 20 frames from a different dive before looking at predictions. Mark visible fish by hand. Match each detection to at most one fish. Count misses and extra boxes separately. Raise the confidence threshold and repeat on the same frames.",
      "Compare clear water with a cloudy section. Move lights away from the camera axis to reduce bright reflections from suspended particles. Keep the original recording and timestamps. A track can break when a fish turns, so count crossings at a fixed line instead of adding boxes.",
      "For a tethered remotely operated vehicle (ROV), check the BlueOS camera feed in Cockpit with thruster power isolated. Pressure measures depth below the surface. Downward sonar measures clearance. An autonomous underwater vehicle (AUV) also needs a position estimate. Replay a harbor run to see how that estimate drifts.",
      "Before a supervised shallow-water test, check seals, buoyancy, tether strain relief and loss-of-link behavior. Keep people clear of propellers, follow the thruster maker’s immersion limits and isolate power before handling the vehicle. Keep detections advisory until a pilot has reviewed the failures.",
    ],
    related: [
      ["/collections/ai-drones-rovers", "Drones and rovers"],
      ["/collections/edge-ai-vision", "Edge AI vision"],
      ["/collections/ai-lab-instruments", "Lab instruments"],
      ["/physical-ai", "Physical AI"],
      ["/platforms/raspberry-pi", "Raspberry Pi"],
      ["/projects/raspberrypi--picamera2", "Picamera2"],
      ["/authors/raspberrypi", "Raspberry Pi projects"],
      ["/catalog?topic=ai-underwater-robots#atlas", "Project map"],
    ],
  },
  {
    slug: "ai-precision-agriculture",
    name: "AI Precision Agriculture & Crop Monitoring Hardware",
    summary: "Start here with PlantCV. Measure a seedling from above, count insect visits and check soil readings before watering.",
    firstBuild: "Track one seedling",
    steps: [
      "Clamp a phone above a pot. Tape a scale beside the leaves at canopy height. Lock exposure and photograph the same area daily under diffuse light. For greenhouse time-lapses use a Pi with Picamera2. A microcontroller with an analog input is enough for a soil log.",
      "In PlantCV, separate green pixels from soil. Try excess green (2G - R - B) on RGB photos, then train a color classifier on one frame. Compare both masks with a hand outline on a different day. Divide leaf pixels by tray pixels to track canopy cover.",
      "For disease detection, set aside whole plants for testing. Count healthy leaves flagged in shadow. If you need NDVI, use aligned, calibrated near-infrared and red reflectance: (NIR - red) / (NIR + red). Mask zero denominators. RGB alone cannot supply NIR. Treat AGIcam’s estimate as camera-specific.",
      "Mark probe depth and record pot weight and voltage after drainage and through a dry-down. Set an alert at a crop-appropriate weight and check it on another pot. Confirm by hand, water a measured amount and recheck after drainage. Keep valves off on missing readings.",
    ],
    related: [
      ["/collections/edge-ai-vision", "Edge AI vision"],
      ["/collections/tinyml-sensors", "TinyML"],
      ["/platforms/raspberry-pi", "Raspberry Pi"],
      ["/projects/raspberrypi--picamera2", "Picamera2"],
      ["/authors/raspberrypi", "Raspberry Pi projects"],
      ["/catalog?topic=ai-precision-agriculture#atlas", "Project map"],
    ],
  },
  {
    slug: "ai-audio-dsp",
    name: "AI Audio, Synths & Embedded DSP Hardware",
    summary: "Start here with the Daisy Seed oscillator, or try MiniDexed on Raspberry Pi. Both teach the basics before you model a guitar pedal.",
    firstBuild: "Shape a note",
    steps: [
      "Choose Daisy Seed for a dedicated pedal, Raspberry Pi for plugins with a USB audio interface, or ESP32 with an external codec for a programmable synth. Digital signal processing (DSP) changes a stream of samples. A codec converts between analog audio and digital samples. I2S carries those samples between chips using bit clock, word select and data.",
      "With power off, follow the seed/Osc wiring diagram for the button and knob. Check ground, pin numbering and logic voltage. Route line output to a powered monitor with volume down. Never connect a speaker-level output to a line input. Flash Osc, tap the button and bring the monitor up slowly.",
      "Shorten the decay in Osc and listen again. At 48,000 samples per second per channel, a block of 48 frames gives the callback 1 ms to finish. Compare 48 and 96 frames in a simple pass-through test. Larger buffers give more time but add delay. Record a click on dry and processed channels together. Divide the sample offset by the sample rate to measure the extra latency, including conversion.",
      "For guitar, try a PiPedal preset first. To capture your own pedal, route the interface output through a reamp box and the pedal into a high-impedance input. Train with Neural Amp Modeler, then load a compatible .nam file in PiPedal. Compare the same dry take through the pedal and the model at equal loudness. For synthesis, move from MiniDexed to differentiable DSP (DDSP), where a network steers oscillators and noise.",
      "For timbre transfer, try a RAVE model in nn~ on a computer. Listen for how much of your input rhythm survives the change in tone. Stem separation instead estimates individual sources from a mix. Test a short recording you own offline and listen for drums leaking into the vocal. Neither task is wake-word detection or speech control.",
    ],
    related: [
      ["/collections/tinyml-sensors", "TinyML"],
      ["/collections/voice-assistants", "Voice assistants"],
      ["/collections/esp32-s3", "ESP32-S3"],
      ["/platforms/raspberry-pi", "Raspberry Pi"],
      ["/projects/pschatzmann--arduino-audio-tools", "Arduino Audio Tools"],
      ["/authors/marcel-licence", "Marcel Licence"],
      ["/authors/shorepine", "Shore Pine"],
      ["/catalog?topic=ai-audio-dsp#atlas", "Project map"],
    ],
  },
  {
    slug: "ai-3d-printing",
    name: "AI 3D Printing & Additive Manufacturing Automation",
    summary: "Start here with a webcam and Obico. Learn to spot loose filament before giving software control. Stay with the printer and keep thermal runaway protection on.",
    firstBuild: "Test a camera alert",
    steps: [
      "Mount a camera outside the toolhead path. With the bed cold, check focus at all four corners. Use Moonraker Obico on a Klipper host or the Obico plugin on an OctoPrint single-board computer. For a Bambu P1S, try Notify Only in P1S AI Print Monitor.",
      "Choose where frames go. A local Obico server can run on a spare PC, with an optional GPU for faster inference. Cloud detection sends images off site. Crop out people and private drawings, check retention and keep printer access codes out of prompts.",
      "Watch a small square print. Look for gaps between lines or ridges where the nozzle drags. A wide camera may catch a nest of loose filament but miss poor first-layer adhesion. Compare saved failures with clean frames under two lighting conditions. Count missed failures and false alerts separately.",
      "Try a second part from text or a sketch. Measure the hole spacing, check the CAD dimensions and use Mesh Repair MCP in Hardware Design to inspect open edges. Preview every layer. Have OrcaSlicer MCP propose one profile change at a time. Print a flow coupon within the filament maker's limits and measure it before saving the preset.",
      "Keep dispatch separate from detection. A Model Context Protocol (MCP) tool like Kiln can send a real job. Check machine, nozzle, material and bed clearance before each release, even in a farm. Use a suitable ventilated enclosure and firmware thermal runaway protection. Never rely on a camera to run unattended.",
    ],
    related: [
      ["/collections/ai-hardware-design", "Hardware design"],
      ["/collections/edge-ai-vision", "Vision"],
      ["/collections/local-ai-devices", "Local AI"],
      ["/collections/ai-lab-instruments", "Lab instruments"],
      ["/projects/thespaghettidetective--obico-server", "Obico server"],
      ["/authors/thespaghettidetective", "Obico team"],
      ["/platforms/raspberry-pi", "Raspberry Pi"],
      ["/projects/codeofaxel--kiln", "Kiln"],
      ["/projects/maxellis--orcaslicer-mcp", "OrcaSlicer MCP"],
      ["/catalog?topic=ai-3d-printing#atlas", "Project map"],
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
      ["/collections/ai-underwater-robots", "Underwater robots"],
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
      ["/collections/ai-underwater-robots", "Underwater robots"],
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
