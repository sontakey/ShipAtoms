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
        "Pollen Robotics open-sourced Microduck's onboard software. The biped is about 25 cm and 800 g. A 50 Hz loop on a Rockchip RK3566 drives fifteen servos from neural policies, trained with MuJoCo and PPO in microduck_rl. Simulated balance can fail on real legs. Bench test: Using the training model and joint layout, predict which joint covers an early footfall.",
      ],
      [
        "/projects/gamer92000--echo-dot-assist",
        "Echo Dot Assist: keep the microphones, replace Alexa",
        "Supported older Amazon Echos become local Home Assistant voice satellites. Amazon's microphone processing and wake word engine stay; the hassmic daemon replaces Alexa and appears as an ESPHome device. README caveats: Claude-written, few devices tested, and installing unlocks the bootloader and can brick the speaker. Bench test: Without touching a speaker, find the Home Assistant handoff on the diagram.",
      ],
      [
        "/projects/ruvnet--ruview",
        "RuView: what Wi-Fi signals can and cannot tell you",
        "RuView estimates presence and motion without a camera, from Wi-Fi channel state information on low-cost ESP32 sensors. Its repository also describes breathing and heart-rate estimates and Home Assistant integration over MQTT. A changed signal shows something disturbed the room, not what. Bench test: Run a fan in an empty room. If it reads as motion, filter that false detection.",
      ],
      [
        "/projects/78--xiaozhi-esp32",
        "XiaoZhi: follow a spoken question through an ESP32",
        "XiaoZhi is the official open-source ESP32 reference firmware for the XiaoZhi voice and multimodal assistant. The board runs offline wake word detection, audio capture, echo cancellation and Opus encoding, then streams to a conversational service. Documented production default: MQTT control, encrypted UDP audio. Bench test: In the protocol notes, mark where recording stops and the reply can start.",
      ],
      [
        "/projects/apirrone--open_duck_mini",
        "Open Duck Mini: match the printed leg to the simulation",
        "Open Duck Mini is a community walking robot inspired by Disney's BDX droid, about 42 cm tall with legs extended. Its repository holds the mechanical design, walking policies and bill of materials, which the authors estimate at under $400. Bench test: Trace one printed leg into the simulation model. Does the virtual knee bend on the real servo's axis?",
      ],
      [
        "/projects/codeofaxel--kiln",
        "Kiln: keep every revision of a printed part",
        "Kiln, an open-source MCP server, lets an AI agent design, check and print OpenSCAD models on a connected printer. It keeps every version, so a lid that binds after one turn can be compared with the last that fit. Review its AGPL-3.0 terms before adapting it. Bench test: Print a threaded lid sample, change only the clearance, and compare.",
      ],
      [
        "/trends/daily/2026-12-27#pick-4",
        "Multi-Agent CAD: see which dimensions the model guessed",
        "MAC, from Tsinghua University's College AI, turns a design brief into editable build123d CAD code and exports STEP, STL and GLB. Agents plan, build and check the shape, and the code shows which dimensions the model guessed. The link opens its Daily Five entry; no project page yet. Bench test: Describe a two-hole bracket with and without hole spacing; compare.",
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
