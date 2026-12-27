export const exhibits = [
  [
    "m5stack-stackchan",
    "StackChan",
    "Happy|Curious|Sleepy|Surprised|Love|Nod",
    "A few pixels and two moving axes give a desk robot body language. Try a build timer that looks up when the tests finish.",
  ],
  [
    "flipper-zero",
    "Flipper Zero",
    "Dolphin|Sub-GHz",
    "Physical controls make it easy to run a bench test one-handed. Start with an infrared remote for your own desk gear.",
  ],
  [
    "m5stack-cardputer",
    "Cardputer",
    "Terminal|MicroHydra|Files",
    "A full keyboard changes what fits in a pocket. Build a serial console that stores your most-used commands.",
  ],
  [
    "lilygo-t-deck",
    "T-Deck",
    "Mesh map|Ping node|Chat",
    "The trackball leaves room for a real thumb keyboard. Send a check-in between two mesh nodes without a phone.",
  ],
  [
    "m5stack-m5dial",
    "M5Dial",
    "Turn dial",
    "The display sits inside the control. Map a turn to lamp brightness and a press to a saved scene.",
  ],
  [
    "seeed-studio-xiao-esp32s3-sense",
    "XIAO ESP32S3 Sense",
    "Standby|Capture",
    "The stacked camera saves board area. Try a time-lapse rig that wakes for one frame at a time.",
  ],
  [
    "raspberry-pi-pico-2-w",
    "Pico 2 W",
    "Blink|BOOTSEL",
    "Two long rows of pads leave space for probes on a breadboard. Start with a network status light.",
  ],
  [
    "espressif-esp32-s3-box-3",
    "ESP32-S3-BOX-3",
    "Listen|Home",
    "A screen can show what a voice command actually changed. Pair a local wake word with a room control panel.",
  ],
  [
    "sunton-esp32-2432s028-cheap-yellow-display-cyd",
    "ESP32 CYD",
    "Dashboard|Sensors",
    "The display doubles as the front panel. Turn the board over to see where the radio sits, then try a wireless sensor dashboard.",
  ],
  [
    "nvidia-jetson-orin-nano-super-developer-kit",
    "Jetson Orin Nano Super",
    "Quiet|Turbo",
    "Active cooling makes long vision experiments practical. Run a camera feed through a local detector and measure the frame rate.",
  ],
].map(([slug, name, actions, story]) => ({
  slug,
  name,
  actions: actions.split("|"),
  story,
}));
export const exhibitIndex = (slug: string) =>
  exhibits.findIndex((e) => e.slug === slug);

export function backdrop(i: number) {
  const name =
    i < 0
      ? "studio-hero"
      : i === 0
        ? "desktop-robotics"
        : i <= 3
          ? "pocket-handhelds"
          : i === 9
            ? "edge-ai-compute"
            : i === 5 || i === 6
              ? "microcontrollers-vision"
              : "displays-and-dials";
  return { backgroundImage: "url(/showcase/backdrops/" + name + ".webp)" };
}
