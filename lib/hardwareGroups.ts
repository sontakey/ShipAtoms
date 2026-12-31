// Ordered canonical destinations and the distinguishing features for each build.
export const hardwareGroups = [
  {
    id: "desktop-robots",
    name: "Desktop robots",
    intro:
      "Start with a screen expression on StackChan before moving its servos. For a walking robot, try the gait in simulation first. HachimoDock shows agent activity without moving parts and restricts commercial reuse.",
    devices: [
      [
        "/products/m5stack-stackchan",
        "ESP32-S3 · Two feedback servos · 90° tilt",
      ],
      ["/products/hachimodock", "ESP32-P4 · 480 × 640 display · USB"],
      [
        "/products/pollen-robotics-reachy-mini",
        "Twin antennas · Motorized head · Python SDK",
      ],
      [
        "/products/pollen-robotics-microduck",
        "RK3566 · Front camera · Grasping beak",
      ],
      ["/products/xgo-duck", "Arduino UNO Q · 15 servos"],
      [
        "/products/open-duck-mini",
        "Printable biped · Simulated walking policies",
      ],
      [
        "/projects/flashcat-jordan--flashduck",
        "ESP32-S3 · Six servos · XiaoZhi voice",
        "Flashduck",
      ],
      [
        "/projects/skiokk--jarvis",
        "ESP32-S3 · Local wake word · Groq speech processing",
        "JARVIS desk bot",
      ],
    ],
  },
  {
    id: "ai-glasses",
    name: "AI glasses",
    intro:
      "Halo puts information in your field of view. Try drawing a line with Lua. To study camera input, follow a single frame to the browser in OpenGlass, a design that BasedHardware no longer supports.",
    devices: [
      [
        "/products/brilliant-labs-halo",
        "Balletto B1 · Bluetooth LE 5.3 · MIPI-DSI display",
      ],
      [
        "/projects/basedhardware--openglass",
        "XIAO ESP32-S3 Sense · Camera · Browser client",
        "OpenGlass",
      ],
    ],
  },
  {
    id: "ai-wearables",
    name: "AI wearables",
    intro:
      "Record a short phrase of your own and check where transcription happens. For motion experiments, start with open-source InfiniTime firmware or a Bangle.js app. These watches can supply sensor data to a model running elsewhere.",
    devices: [
      [
        "/products/seeed-respeaker-clip",
        "nRF5340 · Dual microphones · Wi-Fi 6",
      ],
      [
        "/projects/basedhardware--omi",
        "Wearable microphone · Phone transcription workflow",
        "Omi",
      ],
      [
        "/products/pine64-pinetime",
        "nRF52832 · 240 × 240 touchscreen · Bluetooth LE",
      ],
      ["/products/espruino-bangle-js-2", "nRF52840 · GPS · 176 × 176 LCD"],
      [
        "/projects/sqfmi--watchy",
        "ESP32 · E-paper display · Accelerometer",
        "Watchy",
      ],
    ],
  },
] as const;
