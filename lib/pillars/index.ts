import clusters from "../../data/pillar-clusters.json";
import { index } from "../index";
import { sceneFor } from "../sceneFor";

const pocket = "talismandesign--pocketmage_pda";
const weather = "lmarzen--esp32-weather-epd";
const knob = "scottbez1--smartknob";
const board = "xinyuan-lilygo--t-display-s3";
const meter = "circuitsetup--expandable-6-channel-esp32-energy-meter";
const arm = "peng-zhihui--dummy-robot";
const esp = "https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf";

type Topic = {
  href: keyof typeof clusters;
  keyword: string;
  label: string;
  summary: string;
  source: [string, string];
  keyFacts: [string, string][];
  diagram: { steps: [string, string, string, string] | [string, string, string, string, string, string]; caption: string };
  heroProjects: [string, string];
};

const topics: Topic[] = [
  {
    href: "/guides/vibe-hardware",
    keyword: "vibe hardware",
    label: "Vibe hardware",
    summary: "Build a USB-powered status light and check the agent’s files against a working circuit.",
    source: ["Kelvin Agent Mode manual", "https://trykelvin.app/manual/ai/#agent-mode"],
    keyFacts: [["Example supply", "3.3 V"], ["Red LED example", "2 V"], ["Series resistor", "470 ohms"], ["Estimated current", "2.8 mA"]],
    diagram: { steps: ["Output pin", "Resistor", "LED", "Ground"], caption: "Follow the current when the output goes high. Compare the pin number in the program with the header label and the copper trace leading to the resistor." },
    heroProjects: [board, weather],
  },
  {
    href: "/blog/3d-printing-for-beginners",
    keyword: "3d printing for beginners",
    label: "3D printing for beginners",
    summary: "Learn how to slice a model and check the fit of a small part before printing a whole case.",
    source: ["Prusa layer height guide", "https://help.prusa3d.com/article/layer-height_1886"],
    keyFacts: [["Example nozzle diameter", "0.4 mm"], ["Layer height", "0.2 mm"], ["Layers per millimeter", "5"], ["Layers in a 12 mm wall", "60"]],
    diagram: { steps: ["Model", "Slicer", "Toolpath", "Part"], caption: "The slicer divides the model into layers and plans each pass of the nozzle. Preview the first layer to see which edges touch the bed." },
    heroProjects: ["vorondesign--voron-trident", "vorondesign--voron-stealthburner"],
  },
  {
    href: "/blog/cyberdeck",
    keyword: "cyberdecks",
    label: "Cyberdecks",
    summary: "Plan a portable computer around its keyboard, display, battery and the cables that have to fit inside.",
    source: ["Raspberry Pi Zero 2 W specifications", "https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/"],
    keyFacts: [["Zero 2 W board", "65 × 30 mm"], ["Memory", "512 MB"], ["Video output", "Mini HDMI"], ["USB data port", "Micro USB OTG"]],
    diagram: { steps: ["Battery", "Regulator", "Computer", "Display"], caption: "A regulator supplies the computer at a steady voltage. Check whether the display needs a separate power lead before you cut the case." },
    heroProjects: [pocket, knob],
  },
  {
    href: "/blog/text-to-cad",
    keyword: "ai cad",
    label: "AI CAD and text-to-CAD",
    summary: "Describe a part with dimensions you can change, then check the generated model against the hardware.",
    source: ["CadQuery examples", "https://cadquery.readthedocs.io/en/latest/examples.html"],
    keyFacts: [["Example panel width", "40 mm"], ["Centered slot width", "12 mm"], ["Material on each side", "14 mm"], ["Slot center from left", "20 mm"]],
    diagram: { steps: ["Prompt", "Sketch", "Solid", "STEP file"], caption: "Check the slot in the flat sketch before adding thickness. Open the exported STEP file in a second viewer and measure the slot again." },
    heroProjects: [pocket, arm],
  },
  {
    href: "/blog/ai-pcb-design-tools",
    keyword: "ai pcb design",
    label: "AI PCB design tools",
    summary: "Check a generated circuit against the component data sheets and inspect the layout before ordering boards.",
    source: ["KiCad PCB Editor manual", "https://docs.kicad.org/9.0/en/pcbnew/pcbnew.html"],
    keyFacts: [["One mil", "0.0254 mm"], ["10 mil trace width", "0.254 mm"], ["100 mil pin pitch", "2.54 mm"], ["Copper layers on a two-sided board", "2"]],
    diagram: { steps: ["Schematic", "Pin map", "Layout", "Gerbers"], caption: "Follow one connector pin from the schematic to its copper pad. Inspect the exported Gerber files to check what the factory will receive." },
    heroProjects: [meter, board],
  },
  {
    href: "/blog/esp32-projects-for-beginners",
    keyword: "esp32 projects for beginners",
    label: "ESP32 projects for beginners",
    summary: "Choose a board, wire a button and read its state over USB before adding a wireless connection.",
    source: ["Espressif ESP32 data sheet", esp],
    keyFacts: [["Classic ESP32 Wi-Fi", "2.4 GHz"], ["Maximum CPU clock", "240 MHz"], ["On-chip SRAM", "520 KB"], ["Input-only pins", "GPIO 34–39"]],
    diagram: { steps: ["Button", "Input pin", "Program", "Serial log"], caption: "With a pull-up resistor and a button wired to ground, the input reads low when pressed. Log both states before adding Wi-Fi." },
    heroProjects: [weather, board],
  },
  {
    href: "/blog/esp32-home-assistant-projects",
    keyword: "esp32 home assistant projects",
    label: "ESP32, Home Assistant and ESPHome",
    summary: "Connect an ESPHome device to Home Assistant and check what happens when the network goes down.",
    source: ["ESPHome native API settings", "https://esphome.io/components/api/"],
    keyFacts: [["Native API transport", "TCP"], ["Default port", "6053"], ["Encryption key", "32 bytes"], ["Default API reboot timeout", "15 minutes"]],
    diagram: { steps: ["Sensor", "ESPHome", "Native API", "Dashboard"], caption: "ESPHome publishes the sensor reading over the local network. Compare the device log with the value shown in Home Assistant." },
    heroProjects: ["jlpouffier--voice-assistant-esphome-tutorial", "codemk8--esp32-box3-voice-assistant"],
  },
  {
    href: "/guides/electronics-fundamentals-and-calculators",
    keyword: "electronics calculators",
    label: "Electronics fundamentals and calculators",
    summary: "Use voltage, current and resistance to choose parts and estimate how much heat they produce.",
    source: ["SparkFun guide to Ohm’s law", "https://learn.sparkfun.com/tutorials/voltage-current-resistance-and-ohms-law/all"],
    keyFacts: [["Voltage across resistor", "5 V"], ["Resistance", "1 kΩ"], ["Current", "5 mA"], ["Power dissipated", "25 mW"]],
    diagram: { steps: ["Supply", "Resistor", "LED", "Return"], caption: "In an LED circuit, subtract the LED’s forward voltage from the supply voltage before calculating the current through the resistor." },
    heroProjects: [board, meter],
  },
  {
    href: "/guides/prototype-to-manufacturing",
    keyword: "pcba prototype",
    label: "PCB assembly and manufacturing",
    summary: "Prepare the board files, parts list and assembly instructions, then check the first unit before a production run.",
    source: ["JLCPCB placement file format", "https://jlcpcb.com/help/article/pick-place-file-for-pcb-assembly"],
    keyFacts: [["Component position", "X and Y coordinates"], ["Rotation unit", "Degrees"], ["Assembly sides", "Top and bottom"], ["Part identifier example", "R1"]],
    diagram: { steps: ["Board files", "Parts list", "Placement", "Assembly"], caption: "Match each label on the board to a part number and a placement row. Check the orientation of the first assembled connector against the drawing." },
    heroProjects: [meter, knob],
  },
  {
    href: "/guides/prompt-to-hardware-prototype",
    keyword: "prompt to prototype",
    label: "From a prompt to a hardware prototype",
    summary: "Build a small working circuit and check its output before asking a design tool to turn it into a custom board.",
    source: ["Arduino serial configuration", "https://docs.arduino.cc/language-reference/en/functions/communication/serial/begin/"],
    keyFacts: [["Example serial speed", "9,600 baud"], ["Data bits", "8"], ["Parity", "None"], ["Stop bits", "1"]],
    diagram: { steps: ["Brief", "Circuit", "Firmware", "Test log"], caption: "For a USB logger, specify how often it should send a line. Unplug it, reconnect it and check when the next line arrives." },
    heroProjects: [weather, knob],
  },
  {
    href: "/guides/open-source-wearable-hardware",
    keyword: "open source smartwatch",
    label: "Open-source wearable hardware",
    summary: "Study editable watch designs and check how the display, controls and power source fit together.",
    source: ["Watchy hardware specifications", "https://watchy.sqfmi.com/docs/hardware/"],
    keyFacts: [["Watchy display", "E-paper"], ["Display width", "200 pixels"], ["Display height", "200 pixels"], ["Uncompressed 1-bit frame", "5,000 bytes"]],
    diagram: { steps: ["Button", "Controller", "Frame", "E-paper"], caption: "A button wakes the controller, which prepares a new image. Measure current through the display refresh and the return to standby." },
    heroProjects: ["sqfmi--watchy", "infinition--waveshare-watch-rs"],
  },
  {
    href: "/guides/physical-ai-and-open-robotics",
    keyword: "open source robotics",
    label: "Physical AI and open-source robotics",
    summary: "Trace how a robot turns a camera frame into a motor command and learn where to limit movement.",
    source: ["ROS coordinate conventions", "https://www.ros.org/reps/rep-0103.html"],
    keyFacts: [["Robot forward axis", "+X"], ["Left axis", "+Y"], ["Up axis", "+Z"], ["Rotation unit", "Radians"]],
    diagram: { steps: ["Camera", "Model", "Limits", "Motor"], caption: "Replay a camera frame with the motor disconnected. Check that the controller rejects commands outside the joint’s travel range." },
    heroProjects: [arm, "cgro00--desk-robot"],
  },
  {
    href: "/guides/vibe-manufacturing-platforms",
    keyword: "ai eda",
    label: "AI EDA and vibe manufacturing platforms",
    summary: "Compare design tools, release tags and fabrication interfaces by the files they produce.",
    source: ["KiCad documentation", "https://docs.kicad.org/"],
    keyFacts: [["Platforms tracked", "44"], ["Tool categories", "6"], ["Electrical handoff", "Netlist"], ["Mechanical handoff", "STEP"]],
    diagram: { steps: ["Workspace", "Circuit", "Case", "Parts", "Fab API", "Bridge"], caption: "Read across the stack for a single board. The workspace holds the brief. Circuit and case share an outline. Parts and fabrication depend on the same revision. An agent bridge can connect to several layers." },
    heroProjects: [knob, meter],
  },
  {
    href: "/guides/pcb-art",
    keyword: "pcb art",
    label: "PCB art and circuit board design",
    summary: "Design PCB wall art, backlit FR-4 lamps, conference badges and business cards using copper, soldermask, ENIG gold and silkscreen.",
    source: ["JLCPCB Surface Finishes Guide", "https://jlcpcb.com/help/article/jlcpcb-surface-finish"],
    keyFacts: [["Visual layers", "5 tones"], ["Recommended finish", "ENIG 1u gold"], ["Backlit thickness", "0.8 - 1.0 mm"], ["Standard card", "85 x 55 mm"]],
    diagram: { steps: ["Artwork", "Layers", "Gerbers", "Fab"], caption: "Separate tones into silkscreen, exposed ENIG gold, copper under mask, matte soldermask and optional backlit FR-4 windows before exporting RS-274X Gerbers." },
    heroProjects: [knob, board],
  },
];

export const pillars = topics.map(topic => ({
  ...topic,
  slug: topic.href.split("/")[2],
  kind: topic.href.startsWith("/blog/") ? "blog" as const : "guide" as const,
  heroArt: sceneFor(topic.href),
  paths: clusters[topic.href].map(({ href }) => href).filter(href => index.has(href)),
}));
export type Pillar = (typeof pillars)[number];
