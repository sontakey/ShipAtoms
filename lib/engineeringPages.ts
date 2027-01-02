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
    slug: "3d-print-cost-calculator",
    title: "3D print cost calculator",
    art: "layers",
    checkedOn: "2027-01-02",
    answer: "Enter filament weight and print time from your slicer. See what a finished part costs after electricity and failed prints.",
    referenceTitle: "Example costs at $20 per kilogram and $0.20 per kWh",
    headers: ["Plate", "Filament", "Time at 125 W", "One attempt"],
    rows: [
      ["Bracket", "50 g", "4 hours", "$1.10"],
      ["Case", "100 g", "8 hours", "$2.20"],
    ],
    notes: [
      ["Start with the whole plate", "Include supports, brims and purge material. Divide the spool price by its net filament weight, then multiply by the grams used. A 50 g bracket uses $1 of a $20, 1,000 g spool."],
      ["Measure average power", "Use a plug meter over a typical print. A printer averaging 125 W for four hours uses 0.5 kWh. At $0.20 per kWh that adds ten cents. The power supply rating gives a limit, not an average."],
      ["Allow for retries", "Divide the cost of one attempt by the chance of success. At a 10% failure rate, $1.10 becomes about $1.22 per successful plate. This assumes every failure uses a full plate of material and power. Early stops cost less."],
    ],
    faq: [
      ["How do I price several identical parts?", "Slice them together. Enter totals for the plate and the number of good parts on a successful plate. Each part gets an equal share."],
      ["What does the estimate leave out?", "Labor, machine wear, finishing and hardware. Before printing a full enclosure, check the [3D print tolerance chart](/charts/3d-print-tolerance-chart) and test a small section."],
    ],
    sources: [
      ["Prusa 3D printing price calculator", "https://blog.prusa3d.com/3d-printing-price-calculator_38905/"],
      ["US Energy Information Administration, measuring electricity", "https://www.eia.gov/energyexplained/electricity/measuring-electricity.php"],
    ],
    link: "/charts/3d-print-tolerance-chart",
    related: ["/tools/heat-set-insert-calculator", "/charts/heat-set-insert-dimensions"],
  },
  {
    section: "tools",
    slug: "voltage-divider-calculator",
    title: "Voltage divider calculator",
    art: "layers",
    checkedOn: "2027-01-01",
    answer: "Find output voltage, current and resistor power. Add a load to see the voltage drop or enter a target to compare E12 and E24 resistor pairs.",
    referenceTitle: "Illustrative examples with a 5 V input",
    headers: ["Divider", "Load", "Output", "Input current"],
    rows: [
      ["Two 10 kΩ resistors", "Open", "2.5 V", "0.25 mA"],
      ["Equal 10 kΩ arms", "10 kΩ", "1.67 V", "0.333 mA"],
    ],
    notes: [
      ["How the voltage divides", "Connect R1 from the source to OUT and R2 from OUT to ground. With no load, Vout = Vin × R2 / (R1 + R2). For the first example, 5 V across 20 kΩ gives 0.25 mA. Each resistor drops 2.5 V and dissipates 2.5 V × 0.25 mA = 0.625 mW."],
      ["What changes under load?", "A resistive load from OUT to ground sits in parallel with R2, so replace R2 with R2 × Rload / (R2 + Rload). In the second example the lower branch becomes 5 kΩ and OUT falls to 5 × 5 / 15 = 1.67 V. R1’s current splits at OUT, so find each resistor’s heat from its own drop: V² / R."],
      ["Illustrative design for a 3.3 V analog input", "For a sensor that reaches 5 V, try 10 kΩ above 18 kΩ. The unloaded peak is 3.214 V, and 5.25 V gives 3.375 V before resistor tolerance. Check the highest sensor voltage, lowest R1 and highest R2 against the range and pin limits of the analog-to-digital converter (ADC). Leave margin and connect the grounds."],
      ["Check the sampling time", "Larger resistors draw less current but charge the ADC sampling capacitor more slowly. An ideal source makes the ADC see R1 and R2 in parallel, about 6.43 kΩ here. Compare that with the data sheet’s source impedance guidance. A fixed load only approximates DC leakage. On a board like the [Cardputer demo](/projects/m5stack--m5cardputer-userdemo), look for an existing divider first."],
    ],
    faq: [
      ["Can a divider power a 3.3 V board?", "Use a regulator for a power rail. As the board wakes or transmits, its current changes and the divider voltage moves. A high impedance signal input draws much less current."],
      ["How are E12 and E24 pairs chosen?", "The calculator compares nominal values from 100 Ω through 100 kΩ, with 12 or 24 values per decade. It minimizes absolute voltage error with the specified load. The percentage is 100 × (output − target) / target. A positive result exceeds the target."],
      ["What does a blank load mean?", "An open circuit draws no load current. Zero ohms would short the output to ground. This calculator accepts only positive resistances."],
    ],
    sources: [
      ["Analog Devices MT-090, Sample-and-Hold Amplifiers", "https://www.analog.com/media/en/training-seminars/tutorials/MT-090.pdf"],
      ["Vishay standard resistor values", "https://www.vishay.com/docs/28372/e-series.pdf"],
      ["OpenStax University Physics, Resistors in Series and Parallel", "https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel"],
    ],
    link: "/guides/electronics-fundamentals-and-calculators",
    related: ["/tools/ohm-law-calculator", "/tools/led-resistor-calculator", pin, project],
  },
  {
    section: "tools",
    slug: "ohm-law-calculator",
    title: "Ohm’s law calculator",
    art: "layers",
    checkedOn: "2026-12-31",
    answer:
      "Ohm’s law is V = I × R. Enter any two of voltage, current, resistance and power to find the other two. For example, 5 V across 500 Ω draws 10 mA and dissipates 50 mW.",
    referenceTitle: "Ohm’s law and power formulas",
    headers: ["Known values", "First result", "Second result"],
    rows: [
      ["Voltage and resistance", "I = V / R", "P = V² / R"],
      ["Voltage and current", "R = V / I", "P = V × I"],
      ["Voltage and power", "I = P / V", "R = V² / P"],
      ["Current and resistance", "V = I × R", "P = I² × R"],
      ["Current and power", "V = P / I", "R = P / I²"],
      ["Resistance and power", "V = √(P × R)", "I = √(P / R)"],
    ],
    notes: [
      [
        "Read the units first",
        "The table uses volts (V), amperes (A), ohms (Ω) and watts (W). I means current. A milliamp is 0.001 A, a microamp is 0.000001 A and a kilohm is 1,000 Ω. Example: a 4.7 kΩ pull-up held low on 3.3 V. 3.3 / 4,700 = 0.702 mA, and 0.702 mA × 3.3 V = 2.32 mW.",
      ],
      [
        "How hot will a load resistor run?",
        "A 120 Ω dummy load across 5 V takes 41.7 mA. It turns 25 / 120 = 0.208 W into heat. At 5.25 V and the low end of a 5% tolerance, the same design reaches 27.5625 / 114 = 0.242 W. A 0.25 W rating leaves just 8 mW of margin before temperature derating.",
      ],
      [
        "Check the actual part",
        "Vishay rates the D12/CRCW0805 e3 at 0.125 W in standard operation at 70 °C, so even the nominal load above is too much. Above 70 °C the limit falls: read the derating graph on page 6 at your hottest ambient. Leave margin there, then check working voltage, board cooling and pulse limits. Watts alone can’t predict surface temperature.",
      ],
      [
        "Two resistors on a 6 V rail",
        "In series, 100 Ω and 200 Ω make 300 Ω. Both carry 20 mA, so they drop 2 V and 4 V. In parallel, R1 × R2 / (R1 + R2) = 66.7 Ω and both see 6 V. The currents add: 60 + 30 = 90 mA. Check each branch. The 100 Ω part now dissipates 0.36 W, nine times its series loss.",
      ],
      [
        "LEDs and other nonlinear loads",
        "LED current rises steeply with voltage, so apply Ohm’s law to its series resistor. For 5 V and a 2 V forward drop, enter 3 V and 10 mA: 300 Ω, 30 mW. Pick a standard value with the [LED resistor calculator](/tools/led-resistor-calculator). For a loaded two-resistor midpoint, use the [voltage divider calculator](/tools/voltage-divider-calculator). Motors and switching regulators need several readings.",
      ],
      [
        "Check a surprising meter reading",
        "Measure voltage across the resistor. For current, power off, select the fused current jack and range, break the branch and insert the meter in series. A current input across a supply can short it, so return the lead to the voltage jack after. Before measuring resistance, disconnect power and discharge capacitors. Low? Lift one lead to exclude parallel paths.",
      ],
      [
        "Find a wiring loss",
        "A 2 A load sees 4.8 V from a 5 V source. Enter the missing 200 mV and 2 A: the loop has 0.1 Ω and loses 0.4 W. Probe each connector and both conductors under load to find the drop. Estimate cable loss with the [wire gauge amp chart](/charts/wire-gauge-amp-chart) and copper loss with the [PCB trace calculator](/tools/pcb-trace-width-calculator).",
      ],
    ],
    noteSources: [[0, 1], [1], [2], [3], [4], [5], [1]],
    sources: [
      ["NIST SI units", "https://physics.nist.gov/cuu/Units/units.html"],
      [
        "SparkFun electric power",
        "https://learn.sparkfun.com/tutorials/electric-power/all",
      ],
      [
        "Vishay D/CRCW e3 datasheet",
        "https://www.vishay.com/docs/20035/dcrcwe3.pdf",
      ],
      [
        "SparkFun series and parallel circuits",
        "https://learn.sparkfun.com/tutorials/series-and-parallel-circuits/all",
      ],
      [
        "SparkFun Ohm’s law and LED example",
        "https://learn.sparkfun.com/tutorials/voltage-current-resistance-and-ohms-law/all",
      ],
      [
        "SparkFun multimeter walkthrough",
        "https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter/all",
      ],
    ],
    faq: [
      [
        "Why can’t I solve for resistance with zero volts and zero amps?",
        "Every finite resistor can have zero current at zero voltage. Enter a known positive resistance with zero volts to get zero current and power.",
      ],
      [
        "Why is my answer off by a factor of 1,000?",
        "Check the unit selector. Enter 10 with mA selected or 0.01 with A selected. Converting twice makes the current a thousand times too small.",
      ],
      [
        "Can I use this for AC?",
        "For a pure resistor use RMS voltage and RMS current to find average power. For reactive loads you also need phase information or a direct measurement of real power.",
      ],
    ],
    link: "/guides/electronics-fundamentals-and-calculators",
    related: [
      "/tools/led-resistor-calculator",
      "/tools/pcb-trace-width-calculator",
      "/blog/kicad-tutorial",
      "/glossary/erc-drc",
      "/projects/wled--wled",
      "/research/analogcoder",
    ],
  },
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
        "R = resistivity x length / area in SI units, with copper at 1.724e-8 ohm m at 20 C times (1 + 0.00393 x rise). Drop is IR and loss is I squared times R: enter current and trace resistance in the [Ohm’s law calculator](/tools/ohm-law-calculator). A 50 mV budget at 2 A allows 25 milliohms for the whole loop, connectors and vias included.",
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
        "Subtract count times forward voltage from the supply and divide by current in amperes. At 12 V with one 2 V LED and 20 mA, E12 gives 560 ohm and E24 gives 510 ohm. Divide 10 V by each for the nominal current. Check resistor power in the [Ohm’s law calculator](/tools/ohm-law-calculator). The [voltage divider calculator](/tools/voltage-divider-calculator) suits resistive loads, not LEDs.",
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
        "Capture association, retries and transmit peaks over several cycles. Disconnect USB and include regulator losses, power LEDs and sensor standby. Check for brownouts near cutoff. A radio burst can reset a board even when average current is low. Check peak sag with the [wire voltage drop calculator](/charts/wire-gauge-amp-chart).",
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
      ["From simulation to a carrier", "Wokwi is convenient for a browser experiment. Use [IterxAI](/software/iterxai) when the same module choices need to feed a carrier board. Compare the simulated pin labels with the physical headers and measure supply voltage on the bench."],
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
