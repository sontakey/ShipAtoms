export type IssueEntry = [href: string, title: string, body: string];
export type IssueMedia = {
  image: string;
  alt: string;
  label: string;
  source: string;
  daily: string;
} | null;
export type Issue = {
  slug: string;
  number: string;
  date: string;
  title: string;
  intro: string;
  entries: IssueEntry[];
  media?: IssueMedia[];
};
export const issues: Issue[] = [
  {
    slug: "2026-12-28-field-notes-02",
    number: "02",
    date: "December 28, 2026",
    title: "Seven open hardware projects to study this week",
    intro:
      "Start with the question, not the parts list. This issue walks through seven open hardware, firmware and design projects from the past week of the ShipAtoms Daily Five, and ends each one with a small bench test you can try before you flash, print or order anything.",
    entries: [
      [
        "/projects/pollen-robotics--microduck",
        "Microduck: read the brain of a walking robot",
        "Pollen Robotics open-sourced the onboard software for Microduck, a small biped about 25 cm tall and 800 g. A 50 Hz control loop on a Rockchip RK3566 drives fifteen servos from neural policies, and the training recipe lives in the companion microduck_rl repository, which uses MuJoCo and PPO. That split lets you study both halves of a learned gait: the policy and the body it has to move. A controller can balance in simulation and still stumble if the real leg moves differently. Bench test: Compare the training model with the joint layout, then predict which joint would have to compensate if one foot landed early.",
      ],
      [
        "/projects/gamer92000--echo-dot-assist",
        "Echo Dot Assist: keep the microphones, replace Alexa",
        "This project turns supported older Amazon Echo devices into local Home Assistant voice satellites. The Echo keeps Amazon's microphone processing and wake word engine, while a small daemon called hassmic replaces the Alexa client and is discovered by Home Assistant as an ESPHome device. It is a clear lesson in reusing good audio hardware. The README warns that the code was written with Claude, tried on a limited set of devices, and that installation unlocks the bootloader and can brick the speaker. Bench test: Without modifying a speaker, trace a voice command through the project diagram and mark where the Echo stops processing sound and Home Assistant takes over.",
      ],
      [
        "/projects/ruvnet--ruview",
        "RuView: what Wi-Fi signals can and cannot tell you",
        "RuView reads channel state information from low-cost ESP32 sensors and uses changes in Wi-Fi signals to estimate presence and motion without a camera. The repository also describes breathing and heart-rate estimates and Home Assistant integration over MQTT. It is a good project for learning the limits of radio sensing, because a changed signal shows that something disturbed the room but not what did it. Bench test: Record an empty room, then run a fan with the room still empty. If the fan registers as motion, you have found a false detection worth filtering.",
      ],
      [
        "/projects/78--xiaozhi-esp32",
        "XiaoZhi: follow a spoken question through an ESP32",
        "XiaoZhi is the official open-source ESP32 reference firmware for the XiaoZhi voice and multimodal assistant. The board handles offline wake word detection, audio capture, echo cancellation and Opus encoding, then streams audio to a conversational service. The documented production default is MQTT for control with encrypted UDP audio. Because the work is split between the board and the service, the delay between a question and the first spoken reply is easier to locate. Bench test: Trace a spoken request through the MQTT and UDP protocol notes. Mark where recording stops and where the first reply can start playing.",
      ],
      [
        "/projects/apirrone--open_duck_mini",
        "Open Duck Mini: match the printed leg to the simulation",
        "Open Duck Mini is a community project building a miniature walking robot inspired by Disney's BDX droid, about 42 cm tall with its legs extended. The repository is a hub for the mechanical design, bill of materials and walking policies, and the authors estimate the full bill of materials at under $400. Pairing printable parts with reinforcement-learning code makes it a practical way to see how mechanical tolerances affect a learned gait. Bench test: Follow one leg from its printed links to the simulation model, and check that the virtual knee bends around the same axis as the real servo.",
      ],
      [
        "/projects/codeofaxel--kiln",
        "Kiln: keep every revision of a printed part",
        "Kiln is an open-source MCP server that lets an AI agent design a 3D model with OpenSCAD, check it, and print it on a connected printer. It keeps every design version, so a revision that fails on the bench can be compared with the last one that fit. A threaded jar shows why that matters: a lid can start smoothly and bind after one turn. Kiln is licensed AGPL-3.0, so review those terms before adapting it. Bench test: Print a small fit sample of a threaded lid, then change only one thing, such as clearance, and compare the result with the saved earlier version.",
      ],
      [
        "/trends/daily/2026-12-27#pick-4",
        "Multi-Agent CAD: see which dimensions the model guessed",
        "MAC, from Tsinghua University's College AI, turns a written design brief into editable CAD code built with build123d, and can export STEP, STL and GLB files. Separate agents plan the shape, build it and check the result. Because the output is code, you can read which dimensions came from your brief and which the model filled in. The project has no separate ShipAtoms project page yet, so the link above opens its Daily Five entry. Bench test: Describe a two-hole bracket twice, once with the hole spacing and once without it. Compare the generated dimensions before printing either part.",
      ],
      [
        "/trends/daily",
        "More from the ShipAtoms bench",
        "Browse every Daily Five edition, check an ESP32 pinout before wiring, or size a heat-set insert before printing a test coupon.",
      ],
    ],
    media: [
      {
        image: "/images/newsletter/fn02-microduck.jpg",
        alt: "Microduck by Pollen Robotics",
        label: "Robotics / Daily Five, December 27",
        source: "https://github.com/pollen-robotics/microduck",
        daily: "/trends/daily/2026-12-27#pick-1",
      },
      {
        image: "/images/newsletter/fn02-echo-dot-assist.jpg",
        alt: "Echo Dot Assist diagram: the Echo keeps its microphones, audio front end and wake word engine, and hassmic connects it to Home Assistant",
        label: "Voice / Daily Five, December 28",
        source: "https://github.com/Gamer92000/echo-dot-assist",
        daily: "/trends/daily/2026-12-28#pick-1",
      },
      {
        image: "/images/newsletter/fn02-ruview.jpg",
        alt: "RuView project banner showing Wi-Fi sensing for pose, vital signs and presence",
        label: "Sensing / Daily Five, December 27",
        source: "https://github.com/ruvnet/RuView",
        daily: "/trends/daily/2026-12-27#pick-2",
      },
      {
        image: "/images/newsletter/fn02-xiaozhi.jpg",
        alt: "XiaoZhi diagram: an ESP32 connects to a language model for device control and cloud control through MCP",
        label: "Voice / Daily Five, December 27",
        source: "https://github.com/78/xiaozhi-esp32",
        daily: "/trends/daily/2026-12-27#pick-3",
      },
      {
        image: "/images/newsletter/fn02-open-duck-mini.jpg",
        alt: "Open Duck Mini walking robot",
        label: "Robotics / Daily Five, December 28",
        source: "https://github.com/apirrone/Open_Duck_Mini",
        daily: "/trends/daily/2026-12-28#pick-4",
      },
      {
        image: "/images/newsletter/fn02-kiln.jpg",
        alt: "Kiln logo on a rendered printed jar",
        label: "Fabrication / Daily Five, December 28",
        source: "https://github.com/codeofaxel/Kiln",
        daily: "/trends/daily/2026-12-28#pick-5",
      },
      {
        image: "/images/newsletter/fn02-multi-agent-cad.jpg",
        alt: "White 3D-printed parts generated with Multi-Agent CAD, including a phone stand and a threaded tower",
        label: "CAD / Daily Five, December 27",
        source: "https://github.com/Pan-Chera/Multi-Agent-CAD",
        daily: "/trends/daily/2026-12-27#pick-4",
      },
      null,
    ],
  },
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
