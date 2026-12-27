export const issues = [
  {
    slug: "2026-12-27-field-notes-01",
    number: "01",
    date: "December 27, 2026",
    title: "What still works when the Wi-Fi drops?",
    intro:
      "Before you print a case for a talking robot, unplug the router. The result tells you which parts of the conversation live on your bench.",
    entries: [
      [
        "/projects/openai--openai-live-esp32",
        "Start with a connected voice loop",
        "OpenAI Live for ESP32 pairs spoken replies with on-screen captions on a Waveshare ESP32-S3. Ask the same short question three times. Time the first audible reply, then disconnect Wi-Fi mid-question. Does the display tell you what went wrong?",
      ],
      [
        "/projects/slvdev--esp32-ai",
        "Try generation in flash",
        "slvDev’s esp32-ai keeps most of a 28.9 million parameter model in flash and generates short stories offline. Start it without a network and time the first word. This tests local text generation. A voice interface still needs audio capture, recognition and playback.",
      ],
      [
        "/products/m5stack-stackchan",
        "Give silence a visible state",
        "M5Stack StackChan gives a desktop assistant a moving head and a face. Sketch three expressions for listening, waiting and offline. Ask someone to identify each one with the speaker muted.",
      ],
      [
        "/products/seeed-studio-xiao-esp32s3",
        "Check the smaller board before shrinking the case",
        "For a compact build, compare the Seeed Studio XIAO ESP32S3 pinout and memory with the original target. Reserve pins for audio and the display before ordering a carrier. Firmware written for a Waveshare board needs a fresh wiring check.",
      ],
      [
        "/catalog",
        "Find a second board",
        "Filter the unified catalog by hardware and compare the software each board supports. Keep a second candidate until you have checked the exact display and microphone connections.",
      ],
      [
        "/pinouts",
        "Make a wiring record",
        "Use the Hacker Hub pinout tool to check the board labels against GPIO numbers. Save your wiring table beside the firmware revision so the next person can repeat the test.",
      ],
      [
        "/flash",
        "Repeat the test on a clean board",
        "Use the browser flasher with a compatible firmware image. Keep the original build and flash offsets handy. Run the same disconnect test before closing the enclosure.",
      ],
    ],
  },
];
export const issuePath = (slug: string) => "/newsletter/issues/" + slug;
