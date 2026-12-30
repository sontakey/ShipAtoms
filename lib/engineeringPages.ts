import type { Resource, Source } from "./resources";
import { specs } from "./spec";
import { trace } from "./engineering";

const pin = "/tools/esp32-pinout",
  board = "/products/espressif-esp32-s3-devkitc-1-n8r8",
  project = "/projects/m5stack--m5cardputer-userdemo";
const sheets: Source[] = ["esp32", "esp32-s3", "esp32-c3", "esp32-c6"].map(
  (chip) => [
    chip.toUpperCase() + " datasheet",
    "https://www.espressif.com/sites/default/files/documentation/" +
      chip +
      "_datasheet_en.pdf",
  ],
);
export const engineeringPages: Resource[] = [
  {
    section: "tools",
    slug: "pcb-trace-width-calculator",
    art: "layers",
    title: "PCB trace width calculator",
    answer:
      "Estimate copper width in mils and millimeters with the IPC-2221 curve fit. Enter a length to check voltage drop and heating along one trace.",
    headers: [
      "Current at 10 C rise",
      "External, 1 oz (mil)",
      "Internal, 1 oz (mil)",
    ],
    rows: [0.25, 0.5, 1, 2, 3, 5].map((i) => [
      i + " A",
      ...[false, true].map((inner) => trace(i, 10, 1, inner, 0).mil.toFixed(2)),
    ]),
    notes: [
      [
        "How width follows current",
        "Area in square mils = (I / (k x rise^0.44))^(1/0.725). Use 0.048 outside and 0.024 inside. Divide area by (1.378 x copper weight in oz per square foot) for mils, then multiply by 0.0254 for mm. The table rounds to two decimals.",
      ],
      [
        "Check the voltage budget",
        "R = resistivity x length / area in SI units. Copper resistivity is modeled as 1.724e-8 ohm m at 20 C times (1 + 0.00393 x rise). Drop is IR and loss is I squared times R. A 50 mV budget at 2 A allows only 25 milliohms across the entire loop. Include connectors and vias.",
      ],
    ],
    faq: [
      [
        "Is this a guaranteed current rating?",
        "No. Check finished copper, nearby planes, airflow and local necks. Use IPC-2152 guidance and measure the hottest point under sustained load.",
      ],
      [
        "Why does a short trace still have the same width?",
        "The curve has no length term. Length changes resistance. Use the larger of the calculated width and your fabricator minimum.",
      ],
    ],
    sources: [
      ["AdvancedPCB curve fit", specs.trace],
      ["IPC standards", "https://www.ipc.org/ipc-standards"],
    ],
    link: "/tools/mm-to-mil-converter",
    related: [
      "/charts/pcb-trace-width-current-chart",
      "/compare/jlcpcb-vs-pcbway",
      "/glossary/gerbers",
      "/blog/kicad-tutorial",
    ],
  },
  {
    section: "tools",
    slug: "led-resistor-calculator",
    title: "LED resistor calculator",
    art: "layers",
    answer:
      "Size a series resistor for one LED or a string. Compare E12 and E24 values rounded up, then check the current and heat at each resistance.",
    headers: ["Supply", "One red LED at 2 V", "Target", "Resistance"],
    rows: [
      ["3.3 V", "1.3 V across resistor", "5 mA", "260 ohm"],
      ["5 V", "3 V across resistor", "20 mA", "150 ohm"],
      ["12 V", "10 V across resistor", "20 mA", "500 ohm"],
    ],
    notes: [
      [
        "Start with the voltage left over",
        "Subtract count times forward voltage from the supply. Divide by current in amperes for ohms. At 12 V with one 2 V LED and 20 mA, E12 gives 560 ohm and E24 gives 510 ohm. Divide 10 V by each value for actual nominal current.",
      ],
      [
        "Check the hottest corner",
        "Power = voltage across the resistor squared divided by resistance. Repeat at maximum supply, minimum forward voltage and minimum resistance including tolerance. Check the package rating at enclosure temperature.",
      ],
    ],
    faq: [
      [
        "Can a GPIO supply 20 mA?",
        "Check pin and total chip limits and output voltage under load. Start with a lower indicator current or use a transistor driver.",
      ],
      [
        "Do parallel LEDs share one resistor?",
        "Give each string a resistor. Small forward-voltage differences can steer most of the current into one branch. Color presets are examples. Use the LED data sheet at your operating current.",
      ],
    ],
    sources: [
      [
        "DigiKey LED resistor reference",
        "https://www.digikey.com/en/resources/conversion-calculators/conversion-calculator-led-series-resistor",
      ],
      [
        "Vishay standard values",
        "https://www.vishay.com/docs/28372/e-series.pdf",
      ],
    ],
    link: pin,
    related: ["/esp32-projects", board],
  },
  {
    section: "tools",
    slug: "battery-life-calculator",
    title: "ESP32 battery life calculator",
    art: "layers",
    answer:
      "Estimate IoT runtime from wake time, deep sleep and usable battery capacity. Compare the charge spent transmitting with the charge lost between wakes.",
    headers: ["Phase", "Current", "Time", "Charge"],
    rows: [
      ["Wake", "120 mA", "3 s", "360 mA s"],
      ["Sleep", "7 uA", "597 s", "4.179 mA s"],
      ["Whole cycle", "0.606965 mA average", "600 s", "364.179 mA s"],
    ],
    notes: [
      [
        "Integrate one full cycle",
        "Multiply each current in mA by seconds and sum. Divide by total seconds for average mA. Duty cycle is active seconds divided by total seconds. Multiply charge in mA s by nominal volts and divide by 1000 for joules. Divide usable mAh by average mA for hours.",
      ],
      [
        "Measure at the battery connector",
        "Capture association, retries and transmit peaks over several cycles. Disconnect USB and include regulator losses, power LEDs and sensor standby. Check for brownouts near cutoff. A radio burst can reset a board even when average current is low.",
      ],
    ],
    faq: [
      [
        "Does a 10 minute reporting period mean 600 seconds asleep?",
        "Subtract the wake duration. A three second transaction leaves 597 seconds asleep.",
      ],
      [
        "Why derate the cell?",
        "Temperature, aging and cutoff voltage reduce usable charge. Replace 80% with discharge data. In series, matched AA cells add voltage and retain the single-cell mAh rating. Long estimates omit self-discharge.",
      ],
    ],
    sources: sheets.slice(1),
    link: "/flash",
    related: [pin, "/blog/cyberdeck", board, project],
  },
  {
    section: "tools",
    slug: "esp32-simulator",
    art: "layers",
    title: "ESP32 simulator guide",
    answer:
      "Choose Wokwi for a virtual breadboard, Espressif QEMU for supported firmware targets or Renode for a modeled system. Check the exact processor and devices before committing to a test.",
    headers: ["Environment", "First test", "Coverage check"],
    rows: [
      [
        "Wokwi",
        "Button, LED and display",
        "Board, display controller and network gateway",
      ],
      [
        "Espressif QEMU",
        "Boot image, serial output and errors",
        "Target machine and emulated peripherals",
      ],
      [
        "Renode",
        "Scripted sensor and UART scenarios",
        "CPU, interrupt controller and device models",
      ],
    ],
    notes: [
      [
        "Build a repeatable GPIO test",
        "In Wokwi wire a supported input pin to ground through a button and enable its pull-up. Log each press and toggle an LED. Hold the button across several loop iterations. Require one transition per press and test release before the next press.",
      ],
      [
        "Exercise a display without the sensor",
        "Feed the renderer fixed samples at zero, the largest expected value and a missing reading. Match the controller, bus address and dimensions. Check clipping and stale values. A simulated frame cannot establish sunlight readability or bus rise time.",
      ],
      [
        "Break the network deliberately",
        "Separate the MQTT client from sample collection. Stub connect, publish and acknowledgement. Drop the first acknowledgement and replay a sample ID after reconnect. Bound the queue and verify duplicate handling. Wokwi can also reach a test broker through its network gateway. Keep production credentials out of shared projects.",
      ],
      [
        "Choose an emulator by its machine definition",
        "For Espressif QEMU, build for a supported target and capture boot logs with idf.py qemu monitor. In Renode inspect the platform description before loading firmware. A RISC-V CPU alone cannot boot an arbitrary C3 or C6 image. If devices are absent, test portable logic with a modeled UART or move to hardware.",
      ],
    ],
    faq: [
      [
        "Can simulation prove Wi-Fi range or battery life?",
        "No. Measure antenna performance, sleep leakage, regulator transients and reconnect time on the intended board.",
      ],
      [
        "What should I repeat on hardware?",
        "Cold boot with peripherals attached, flash recovery, button bounce, bus timing and loss of access point power. Compare serial logs against the simulated sequence.",
      ],
    ],
    sources: [
      ["Wokwi ESP32 support", "https://docs.wokwi.com/guides/esp32"],
      ["Wokwi networking", "https://docs.wokwi.com/guides/esp32-wifi"],
      [
        "Espressif QEMU",
        "https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-guides/tools/qemu.html",
      ],
      [
        "Renode platform descriptions",
        "https://renode.readthedocs.io/en/latest/advanced/platform_description_format.html",
      ],
    ],
    link: pin,
    related: [board, project, "/flash", "/compare/arduino-vs-esp32"],
  },
  {
    section: "compare",
    slug: "arduino-vs-esp32",
    art: "layers",
    title: "Arduino vs ESP32 for embedded projects",
    answer:
      "Choose a 5 V Uno for compatible shields or a 3.3 V ESP32 for integrated wireless. Compare the Uno R3 and R4 with four ESP32 chips before wiring a sensor.",
    headers: ["Controller", "GPIO", "Max MHz", "SRAM", "Flash", "Radio"],
    rows: [
      ["Uno R3", "5 V", "16", "2 KB", "32 KB", "None"],
      ["Uno R4 Minima", "5 V", "48", "32 KB", "256 KB", "None"],
      [
        "Uno R4 WiFi",
        "5 V",
        "48",
        "32 KB",
        "256 KB",
        "S3 coprocessor for Wi-Fi and BLE",
      ],
      [
        "ESP32",
        "3.3 V",
        "240",
        "520 KB",
        "Module dependent",
        "Wi-Fi 4, Classic and BLE",
      ],
      [
        "ESP32-S3",
        "3.3 V",
        "240",
        "512 KB",
        "Module dependent",
        "Wi-Fi 4, BLE",
      ],
      [
        "ESP32-C3",
        "3.3 V",
        "160",
        "400 KB",
        "Module dependent",
        "Wi-Fi 4, BLE",
      ],
      [
        "ESP32-C6",
        "3.3 V",
        "160",
        "512 KB HP",
        "Module dependent",
        "2.4 GHz Wi-Fi 6, BLE, 802.15.4",
      ],
    ],
    notes: [
      [
        "Protect the input first",
        "A USB-powered ESP32 board still uses 3.3 V GPIO. Check shield pull-ups with a meter. Use a bidirectional translator for a 5 V I2C bus. Confirm the receiver high threshold in the reverse direction.",
      ],
      [
        "Budget memory with the radio running",
        "The table lists main controller SRAM before firmware reservations. Check the module suffix for flash and PSRAM. For example, S3 N8R8 modules have 8 MB flash and 8 MB PSRAM. Reserve space for both application slots if using dual-image updates. Measure free heap after TLS connects.",
      ],
      [
        "Calibrate analog measurements",
        "Uno R3 has a 10-bit ADC. R4 supports up to 14 bits with resolution configured. More counts do not guarantee accuracy. On ESP32 check attenuation and calibration against two known voltages. On the original ESP32 use ADC1 when Wi-Fi owns ADC2.",
      ],
      [
        "Port one driver before choosing",
        "Arduino sketches can target ESP32 through Arduino-ESP32. AVR register access and timing loops need review even on R4. Compile the actual display and sensor libraries, then test interrupt latency during network traffic.",
      ],
    ],
    faq: [
      [
        "Which board suits a battery beacon?",
        "Start with a C3 for BLE and measure a whole advertising cycle. Compare sleep current at the battery including USB bridge and regulator. Clock rate alone cannot predict runtime.",
      ],
      [
        "When should I use the other chips?",
        "Use an S3 for native USB and memory-heavy displays, a C6 for Thread or Zigbee development, or an original ESP32 for Bluetooth Classic. Confirm the required profiles in your software stack.",
      ],
    ],
    sources: [
      ...["uno-rev3", "uno-r4-minima", "uno-r4-wifi"].map((id): Source => [
        id,
        "https://docs.arduino.cc/hardware/" + id + "/",
      ]),
      ...sheets,
    ],
    link: pin,
    related: [
      board,
      project,
      "/tools/battery-life-calculator",
      "/tools/esp32-simulator",
    ],
  },
];
