type Lesson = {
  name: string;
  summary: string;
  kit: string;
  goals: [string, string, string][];
  faq: [string, string][];
};

export const lessons: Partial<Record<string, Lesson>> = {
  "/chips/esp32-c3": {
    name: "ESP32-C3 projects for Wi-Fi and BLE sensors",
    summary:
      "ESP32-C3 projects for compact sensors and e-paper readers. Match a board, flash your first program and plan a deep-sleep wake cycle.",
    kit: "ESP32-C3-DevKitM-1",
    goals: [
      [
        "Detect a hand near a sensor",
        "microbotsio--codecell",
        "CodeCell C3 Light with onboard light and proximity sensing",
      ],
      [
        "Read a book on e-paper",
        "crosspoint-reader--crosspoint-reader",
        "Xteink X4 or X3. Check the model suffix before installing.",
      ],
    ],
    faq: [
      [
        "What can I build with an ESP32-C3?",
        "Try a proximity indicator on CodeCell C3 Light. For a Wi-Fi logger, start by sending one reading each time the board wakes.",
      ],
      [
        "Can I keep a BLE connection in deep sleep?",
        "No. Deep sleep powers down the wireless peripherals. Allow time to reconnect after waking or choose a connected power-saving mode.",
      ],
      [
        "Why does my sleeping board still draw current?",
        "The chip is only part of the load. Check the regulator, power indicator and attached sensors. Measure the complete board over a full wake and sleep cycle.",
      ],
      [
        "Can I reuse another C3 board’s pin numbers?",
        "Check both schematics first. A pin exposed on one header may drive an onboard peripheral on another. Check strapping pins before adding pull resistors.",
      ],
      [
        "Can the C3 join Thread directly?",
        "It lacks the integrated 802.15.4 radio used by Thread. Choose a C6 for a single-chip Thread endpoint.",
      ],
    ],
  },
  "/chips/esp32-c6": {
    name: "ESP32-C6 projects for Matter, Thread and Wi-Fi 6",
    summary:
      "ESP32-C6 projects for Matter lights and touch displays. Flash a first build and check what Home Assistant needs for Thread or Zigbee.",
    kit: "ESP32-C6-DevKitC-1",
    goals: [
      [
        "Control a light with Matter",
        "swiftlang--swift-matter-examples",
        "ESP32-C6-DevKitC-1-N8. Follow the Swift example’s own SDK versions.",
      ],
      [
        "Build a touch radio",
        "giacomo--esp32-c6-touch",
        "ESP32-C6 Touch LCD with ES7210 and ES8311 audio hardware",
      ],
    ],
    faq: [
      [
        "Is ESP32-C6 good for smart home projects?",
        "Yes, especially if you want to try both Wi-Fi and 802.15.4 designs on one development board. Check which protocol the chosen firmware implements.",
      ],
      [
        "Does Wi-Fi 6 mean 6 GHz?",
        "No. The C6 uses 2.4 GHz Wi-Fi 6. Check that your access point offers a 2.4 GHz network.",
      ],
      [
        "Does Matter require Thread?",
        "Matter can run over Wi-Fi too. A Matter-over-Wi-Fi light can join your existing network without a Thread border router.",
      ],
      [
        "Can Home Assistant use a Thread light?",
        "For a Matter-over-Thread light, set up the Matter integration and a reachable Thread border router. Check that the phone has the correct Thread credentials before pairing.",
      ],
      [
        "Can a Zigbee device join a Thread network?",
        "The two protocols share a radio standard but use different networks. For Home Assistant ZHA, pair Zigbee firmware with a supported coordinator.",
      ],
    ],
  },
};
