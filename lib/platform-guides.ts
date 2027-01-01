type Guide = {
  org: string;
  focus: string;
  choice: string;
  ecosystem: string;
  steps: string[];
  docs: [string, string][];
  related: [string, string][];
  questions: [string, string][];
};

export const restoreSteps = [
  "Photograph the model and revision. Compare the connectors and touch option with the wiki before choosing a file.",
  "Save settings and back up the original flash using the board’s documented tools. Keep the backup private. If you need the original state and cannot recover it, stop here.",
  "Search Waveshare WaveHub by model. Check official and community listings separately. Keep the matching recovery image and instructions before experimenting.",
  "Use the browser link for a listed ESP32 build or follow the wiki’s offline procedure for your file. Copy the file layout and offsets only from that release. Keep power connected throughout.",
  "Restart and compare the display with the demo. Check each corner for touch response on touch models. Power cycle and repeat.",
  "To restore, reconnect in the model’s documented download mode and write the saved backup or matching factory package with its own settings. Verify the original demo again.",
];

export const guides: Record<string, Guide> = {
  waveshare: {
    org: "waveshareteam",
    focus: "Touch panels, e-paper and compact controller boards",
    choice:
      "For a label that sits unchanged between updates, pair a Pico with the 2.13-inch e-paper module. For a moving needle or frequent taps, choose a round LCD. The ESP32-S3 version can fetch readings over Wi-Fi. The larger 4.3-inch board leaves room for controls and exposes RS485 and CAN.",
    ecosystem:
      "Waveshare publishes separate examples for each display and host. The Pico e-paper repository offers C and Python paths. The ESP32-S3 screen guides cover Arduino and ESP-IDF, with LVGL examples for richer interfaces. Keep a copy of the working driver configuration before changing the layout.",
    steps: [
      "Read the full part number and revision on the board. Compare the connector diagram with the product wiki and check whether the screen needs a separate host.",
      "Run the matching display demo. On the 4.3-inch board, try the color bars before adding touch or a field bus. On e-paper, let the busy signal clear after a full refresh.",
      "Draw a border and label the corners. Test rotation and touch coordinates together before mounting the panel in a case.",
    ],
    docs: [
      ["WaveHub firmware directory", "https://hub.waveshare.com/"],
      ["Waveshare product wiki", "https://www.waveshare.com/wiki/Main_Page"],
      [
        "Pico e-paper wiring and demos",
        "https://www.waveshare.com/wiki/Pico-ePaper-2.13",
      ],
      [
        "4.3-inch panel example index",
        "https://www.waveshare.com/wiki/ESP32-S3-Touch-LCD-4.3",
      ],
    ],
    related: [
      ["raspberry-pi", "Choose a host for a Pico display or Pi HAT."],
      ["lilygo", "Compare portable displays with built-in controls."],
    ],
    questions: [
      ["Where can I find Waveshare ESP32 firmware?", "Search WaveHub with the complete board name. Check the publisher and revision, then compare the release notes with the model wiki. Some demos require compiling source."],
      ["How do I restore the original screen demo?", "Use a verified backup or the matching factory image with that board’s flashing instructions. If only source is available, rebuilding the demo may produce a different image."],
      ["Why does the display work but touch fails?", "Check the touch variant, controller and pin configuration. Test the official touch example before changing rotation or calibration."],
      [
        "Does Pico-ePaper-2.13 run code by itself?",
        "It needs a host. The wiki maps the Pico’s GP11 and GP10 to data and clock, GP9 to chip select, GP8 to data or command, GP12 to reset and GP13 to busy. Check the driver revision and supply before wiring.",
      ],
      [
        "Can the two round 1.28-inch boards share firmware?",
        "Both have 240 × 240 panels, but one runs an RP2040 and the other an ESP32-S3. Use the firmware and pin map for the processor printed on your board.",
      ],
      [
        "When should I avoid e-paper?",
        "Choose an LCD if the interface needs smooth animation or immediate visual feedback. E-paper refreshes take time, and full updates can visibly flash.",
      ],
    ],
  },
  "raspberry-pi": {
    org: "raspberrypi",
    focus: "Microcontroller timing and Linux camera systems",
    choice:
      "Start by deciding where your code will run. A Pico executes firmware directly, which suits pulse timing and sensor sampling. A Pi 5 boots an operating system, making it a better fit for image files, camera services and network applications. Pick a W model if the Pico itself needs a radio.",
    ecosystem:
      "MicroPython offers a quick route to an interactive Pico experiment. For compiled firmware, pair the Pico SDK with the corresponding examples. The Linux camera stack uses rpicam-apps for command-line checks and Picamera2 for Python applications.",
    steps: [
      "For a Pico, identify the exact board including its W suffix. For a Pi 5, prepare boot storage, a suitable USB-C supply and a camera cable matched to the connector.",
      "Try the board-aware blink target on a Pico. On Linux, list detected cameras with rpicam-hello --list-cameras before opening a Python session.",
      "Keep the known-good firmware or a sample still. Change just one setting, such as the sample interval or image dimensions, and compare the result.",
    ],
    docs: [
      [
        "Pico hardware datasheet",
        "https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf",
      ],
      [
        "Pico 2 W hardware datasheet",
        "https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf",
      ],
      [
        "Pi 5 product brief",
        "https://datasheets.raspberrypi.com/rpi5/raspberry-pi-5-product-brief.pdf",
      ],
    ],
    related: [
      ["waveshare", "Find displays, audio boards and rover software."],
      ["seeed-studio", "Compare a smaller RP2040 footprint."],
    ],
    questions: [
      [
        "What changes between Pico and Pico 2?",
        "Pico 2 moves from RP2040 to RP2350, increases SRAM from 264 KB to 520 KB and doubles onboard flash to 4 MB. Rebuild for the new target before transferring firmware.",
      ],
      [
        "Why does a direct GPIO blink fail on Pico W?",
        "The onboard LED is connected through the wireless chip on W boards. Choose the SDK’s blink example with the correct board target so it uses the appropriate path.",
      ],
      [
        "Can I run Picamera2 on a Pico?",
        "Picamera2 depends on the Linux camera stack. Use a Pi computer for that application and reserve the Pico for firmware tasks such as triggering or timestamping an input.",
      ],
    ],
  },
  "seeed-studio": {
    org: "Seeed-Studio",
    focus: "Compact wireless sensors, cameras and motion logging",
    choice:
      "Choose the XIAO by the sensor you would otherwise have to wire. For motion over Bluetooth, the nRF52840 Sense includes an inertial sensor. For images over Wi-Fi, the ESP32S3 Sense adds a camera. The standard RP2040 and SAMD21 keep wired projects simple and compact.",
    ecosystem:
      "Seeed’s board guides include pin maps and setup instructions for each processor. The Arduino libraries cover motion sensing, round displays and vision modules. A Grove Vision AI V1 example and a sensor running SSCMA-Micro use different host libraries, so check the module firmware first.",
    steps: [
      "Compare the pin labels in the exact base, Plus or Sense guide with your expansion board. Reserve the buses the add-on needs.",
      "Install the board package recommended in that guide and upload a small serial sketch. Verify that the host sees its output after reset.",
      "Add one peripheral at a time. For the ESP32S3 Sense, capture a local frame before adding a network stream or writes to a memory card.",
    ],
    docs: [
      ["Seeed Studio Wiki", "https://wiki.seeedstudio.com/"],
      [
        "XIAO ESP32-S3 family comparison",
        "https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/",
      ],
      ["XIAO nRF52840 pinouts", "https://wiki.seeedstudio.com/XIAO_BLE/"],
    ],
    related: [
      ["adafruit", "Compare small boards with plug-in I2C connectors."],
      ["raspberry-pi", "Compare XIAO RP2040 with Pico and Pico 2."],
    ],
    questions: [
      [
        "Does every XIAO ESP32S3 include a camera?",
        "The camera, microphone and card slot come on the Sense expansion. Seeed documents multiple camera revisions. Identify the sensor before choosing its configuration.",
      ],
      [
        "Can I attach a battery to a standard XIAO RP2040?",
        "Seeed specifies USB power for the original board and adds battery management on the Plus version. Follow the power diagram for the exact variant and avoid connecting a cell directly to a GPIO or supply rail.",
      ],
      [
        "Which XIAO has an analog output?",
        "The XIAO SAMD21 guide lists a digital-to-analog converter. Check its pin assignment against any analog inputs already used by your circuit.",
      ],
    ],
  },
  adafruit: {
    org: "adafruit",
    focus: "CircuitPython, LED projects and plug-in I2C sensors",
    choice:
      "Circuit Playground Express gives you lights, inputs and a processor on the same board. For a separate sensor, compare QT Py and Feather. QT Py saves space, while Feather RP2040 adds more exposed pins and battery charging. Choose an ESP32-S3 Feather for wireless data.",
    ecosystem:
      "CircuitPython runs Python programs directly on supported boards. Match the firmware image to the board and the library bundle to the firmware release. Arduino projects can use Adafruit GFX for drawing and a controller-specific driver to talk to the panel.",
    steps: [
      "Find your board in the Learning System and check its exact flash and PSRAM variant. Back up any existing files before installing firmware.",
      "Connect a USB data cable. On a CircuitPython build with a CIRCUITPY drive, edit code.py and check the serial console for import errors.",
      "Try one dim pixel or scan one I2C bus before connecting the rest of the hardware. Record the detected address and connector used.",
    ],
    docs: [
      ["Adafruit Learning System", "https://learn.adafruit.com/"],
      [
        "Feather RP2040 guide",
        "https://learn.adafruit.com/adafruit-feather-rp2040-pico",
      ],
      [
        "Circuit Playground Express lessons",
        "https://learn.adafruit.com/adafruit-circuit-playground-express",
      ],
    ],
    related: [
      ["seeed-studio", "Compare QT Py with XIAO for a small sensor."],
      ["arduino", "Follow the board core behind an Arduino library."],
    ],
    questions: [
      [
        "Why does a QT Py RP2040 scan miss my sensor?",
        "The STEMMA QT connector and breakout pads use separate I2C buses on this model. Verify which bus your code scans and that the sensor receives the right voltage.",
      ],
      [
        "Does more flash mean a larger display buffer?",
        "Flash holds programs and assets. A live image needs working memory. Adafruit’s 8 MB flash ESP32-S3 Feather variant listed here has no PSRAM, so size the frame buffer against available RAM.",
      ],
      [
        "Can Adafruit GFX drive a display on its own?",
        "GFX provides drawing functions. Pair it with the library for the display controller and run that driver’s test before adding your own graphics.",
      ],
    ],
  },
  arduino: {
    org: "arduino",
    focus: "Sketches, shields and multi-port control fixtures",
    choice:
      "Keep an UNO R3 for AVR-specific sketches. Choose R4 Minima for a wired project that needs more RAM or an analog output. R4 WiFi adds networking and a small LED matrix. A Mega 2560 gives a fixture four hardware serial ports when several instruments need to run together.",
    ecosystem:
      "The Arduino IDE selects a board package that supplies compiler settings, pin mappings and upload tools. UNO R3 and Mega use the AVR core, while the two UNO R4 boards use the Renesas core. Inspect boards.txt and the variant files when a peripheral behaves differently after a port.",
    steps: [
      "Read the model and processor on the board. Install the corresponding package in Boards Manager and select the board and port separately.",
      "Upload Blink using LED_BUILTIN. Change the delay and upload again to confirm that you are programming the intended device.",
      "Check the shield pin map and voltage, then compile its simplest example. Test the serial connection before adding more libraries.",
    ],
    docs: [
      ["Arduino documentation", "https://docs.arduino.cc/"],
      [
        "UNO R3 pinout and resources",
        "https://docs.arduino.cc/hardware/uno-rev3/",
      ],
      [
        "UNO R4 WiFi tutorials",
        "https://docs.arduino.cc/hardware/uno-r4-wifi/",
      ],
      ["Mega 2560 resources", "https://docs.arduino.cc/hardware/mega-2560/"],
    ],
    related: [
      ["adafruit", "Find display and LED libraries for sketches."],
      ["seeed-studio", "Move a sensor prototype to a smaller board."],
    ],
    questions: [
      [
        "Will an UNO R3 shield work on R4?",
        "Check the shield’s voltage and pin assignments, then inspect the library for AVR register access or timer assumptions. Matching headers alone cannot confirm software support.",
      ],
      [
        "Which I2C bus reaches the UNO R4 WiFi Qwiic connector?",
        "The board manual identifies Wire1 for the 3.3 V Qwiic connector. The standard I2C header uses Wire. Confirm the device voltage before connecting it.",
      ],
      [
        "When is the Mega useful?",
        "Four hardware UARTs let a sketch receive separate serial streams. Plan the port used for USB debugging before assigning the remaining connections.",
      ],
    ],
  },
  m5stack: {
    org: "m5stack",
    focus: "Enclosed controllers with touch, keyboards or motion",
    choice:
      "Choose the input method first. Core2 puts a touch screen in a case. Cardputer has a keyboard for text entry. AtomS3 works well for a single reading in a tight space. CoreS3 adds a camera and microphone pair for experiments that need more than a display.",
    ecosystem:
      "M5Unified provides a common interface to built-in peripherals, and M5GFX handles drawing. The older M5Core2 repository directs new work to those libraries. Compare the supported-device table and the vendor pin map before moving a program between cases.",
    steps: [
      "Identify the controller revision and its base. Check which pins the screen, microphone and expansion ports already use.",
      "Follow the model’s download-mode instructions. Initialize the display and draw its dimensions to confirm orientation and the selected driver.",
      "Read a built-in control before connecting an external sensor. Record the actual port pin numbers and check the module’s supply requirements.",
    ],
    docs: [
      ["M5Stack hardware reference", "https://docs.m5stack.com/"],
      ["Core2 pin map", "https://docs.m5stack.com/en/core/Core2"],
      [
        "Cardputer keyboard and expansion ports",
        "https://docs.m5stack.com/en/core/Cardputer",
      ],
    ],
    related: [
      ["lilygo", "Compare Cardputer with a trackball-equipped T-Deck."],
      ["waveshare", "Look at larger panels and circular touch displays."],
    ],
    questions: [
      [
        "Can I move a Core2 sketch directly to CoreS3?",
        "Review peripheral initialization and pins. CoreS3 uses an ESP32-S3 and a different camera, sensor and power setup. Test each required device separately after changing the target.",
      ],
      [
        "Should a new Core2 project use M5Core2?",
        "M5Stack marks the board-specific library as deprecated and recommends M5Unified and M5GFX. Keep the original dependencies available when maintaining an older sketch.",
      ],
      [
        "Does the Cardputer base affect portable use?",
        "The documented Cardputer has a 120 mAh internal battery and another 1,400 mAh in the base. Include the base in a runtime test if it will be attached during use.",
      ],
    ],
  },
  lilygo: {
    org: "Xinyuan-LilyGO",
    focus: "Portable displays, handheld terminals and radio boards",
    choice:
      "Use the T-Display-S3 for a compact status view or the AMOLED model for a longer list. T-Deck adds a keyboard and trackball for composing messages. For a readout that stays plugged into a computer, choose the T-Dongle-S3 with an LCD.",
    ecosystem:
      "LILYGO organizes its examples by board family. Start with the repository’s Arduino or PlatformIO configuration and keep its pin definitions together with its library versions. For a radio project, the board selection can determine which pins reach the transceiver.",
    steps: [
      "Read the complete SKU, including touch, screen and radio options. Compare the board photo and connector positions with the official pin diagram.",
      "Build the factory or unit-test example for that variant. Test the screen and keys first, then add the card slot or radio.",
      "Record the display bus, controller and orientation in the project. If a radio is fitted, confirm its frequency, antenna and regional limits before transmitting.",
    ],
    docs: [
      [
        "T-Display-S3 setup and pin maps",
        "https://github.com/Xinyuan-LilyGO/T-Display-S3",
      ],
      [
        "AMOLED model selector",
        "https://github.com/Xinyuan-LilyGO/LilyGo-AMOLED-Series",
      ],
      ["T-Deck example index", "https://github.com/Xinyuan-LilyGO/T-Deck"],
      ["T-Dongle-S3 setup", "https://github.com/Xinyuan-LilyGO/T-Dongle-S3"],
    ],
    related: [
      ["m5stack", "Compare enclosed controllers and keyboards."],
      ["waveshare", "Compare display buses and touch-panel formats."],
    ],
    questions: [
      [
        "Can I use the T-Display-S3 LCD setup on the AMOLED model?",
        "The base LCD uses an ST7789V on a parallel bus. The AMOLED model uses an RM67162 with QSPI in the product specification. Start with the example for the exact panel.",
      ],
      [
        "Does every T-Deck have LoRa?",
        "LILYGO offers a version without the SX1262 and multiple frequency choices with it. Check the order and radio marking before choosing a radio example.",
      ],
      [
        "Which project covers the touch AMOLED board?",
        "The T-Display-S3-AMOLED README explicitly limits that project to the non-touch board. Use the AMOLED series model list linked above to locate the touch configuration.",
      ],
    ],
  },
};
