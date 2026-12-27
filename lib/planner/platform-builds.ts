export type Recipe = {
  slug: string;
  board: string;
  title: string;
  parts: string[];
  connections: string[];
  tools: string;
  setup: string[];
  verify: string[];
  guide?: string;
};
// Board labels are deliberately exact. Similar product names do not inherit a review.
export const builds: Recipe[] = [
  {
    slug: "waveshareteam--esp32-s3-touch-lcd-4.3",
    board: "ESP32-S3-Touch-LCD-4.3",
    title: "Touch dashboard",
    parts: [
      "4.3-inch capacitive touch variant",
      "USB-C data cable",
      "Computer with a free USB port",
    ],
    connections: [
      "Use the onboard USB-to-UART port for the first upload. Leave CAN, RS485 and the battery disconnected.",
      "Touch uses GPIO8 for SDA, GPIO9 for SCL and GPIO4 for interrupt. Reset runs through EXIO1 on the CH422G expander. These are internal connections.",
    ],
    tools:
      "Arduino IDE, ESP32 board package and the libraries bundled with the Waveshare Arduino demos.",
    setup: [
      "Confirm the panel has the touch ribbon installed. Follow the board wiki’s Arduino setup and match its memory options.",
      "Run 08_DrawColorBar first. Open 09_lvgl_Porting from the same demo set and check that touch is enabled for the panel.",
      "Select the serial port, upload and reset the board.",
    ],
    verify: [
      "Check for uninterrupted color bands across the full 800 × 480 panel.",
      "Tap controls on both sides. If the image works but touch does not, check the variant and touch configuration before changing the display timing.",
    ],
  },
  {
    slug: "waveshareteam--pico_epaper_code",
    board: "Pico-ePaper-2.13",
    title: "Pico paper label",
    parts: [
      "Raspberry Pi Pico (RP2040) with headers",
      "Waveshare Pico-ePaper-2.13 monochrome V4 module",
      "Micro USB data cable and host computer",
    ],
    connections: [
      "Unplug USB. Align the Pico and module headers as shown in the wiki. The module uses 3.3 V logic.",
      "SPI data in connects to GP11, clock to GP10 and chip select to GP9.",
      "Data/command uses GP8, reset GP12 and busy GP13. These are GPIO numbers, not physical header positions.",
    ],
    tools: "Pico C/C++ SDK, CMake and the C examples from Pico_ePaper_Code.",
    setup: [
      "Read the panel revision before selecting code. Stop if the module is not V4.",
      "Follow the wiki’s C setup and select the EPD_2in13_V4_test example for the original Pico.",
      "Build the UF2, hold BOOTSEL while attaching USB and copy the file to the Pico drive.",
    ],
    verify: [
      "Wait for a full refresh. Confirm the border and text fit the 250 × 122 image.",
      "If the demo hangs, check BUSY and the panel selection. Follow the module’s refresh and sleep guidance before looping updates.",
    ],
  },
  {
    slug: "waveshareteam--esp32-s3-touch-lcd-1.28",
    board: "ESP32-S3-Touch-LCD-1.28",
    title: "Round motion gauge",
    parts: [
      "ESP32-S3R2 round touch board",
      "USB-C data cable",
      "Host computer",
    ],
    connections: [
      "Use USB-C for power and programming. The GC9A01 screen uses SPI and the CST816S touch controller uses I2C.",
      "Use the onboard QMI8658 motion sensor. No external sensor wiring is needed.",
    ],
    tools:
      "Arduino IDE with Arduino-ESP32 3.3.11 and the repository’s shared libraries.",
    setup: [
      "Check for ESP32-S3 on the board. The RP2040 version takes different firmware.",
      "Open ESP32-S3-Touch-LCD-1.28-Test under examples/arduino/examples. Select ESP32S3 Dev Module and copy the example’s board settings.",
      "Upload the test over USB before trying the LVGL example.",
    ],
    verify: [
      "Check that touches near the edge register and the motion values change when tilted.",
      "Return the board to its starting position and confirm that the displayed orientation settles.",
    ],
  },
  {
    slug: "raspberrypi--pico-examples",
    board: "Pico",
    title: "Pico heartbeat",
    parts: [
      "Original Raspberry Pi Pico",
      "Micro USB data cable",
      "Host computer",
    ],
    connections: [
      "Connect USB only. The original Pico LED is wired to GP25. The Pico W routes its LED differently.",
    ],
    tools: "Pico C/C++ SDK with CMake and an Arm cross-compiler.",
    setup: [
      "Set the SDK path and select pico as the board. Configure pico-examples in a fresh build directory.",
      "Build the blink target and locate blink.uf2.",
      "Hold BOOTSEL during USB connection. Release it when the drive appears and copy the UF2.",
    ],
    verify: [
      "Check that the drive disconnects and the LED pulses repeatedly.",
      "Power-cycle without BOOTSEL. Confirm the program starts on its own.",
    ],
  },
  {
    slug: "raspberrypi--rpicam-apps",
    board: "Raspberry Pi 5",
    title: "Linux camera check",
    parts: [
      "Raspberry Pi 5 with a suitable USB-C supply",
      "Boot media with Raspberry Pi OS",
      "Camera Module 3 and a Standard–Mini camera cable",
      "Display and keyboard for the preview",
    ],
    connections: [
      "Shut down and unplug the Pi. Fit the mini 22-pin end into CAM/DISP0 or CAM/DISP1. The wider standard end goes to the camera.",
      "Follow the installation guide’s contact orientation and lock both latches before applying power.",
    ],
    tools: "Raspberry Pi OS with rpicam-apps and a local terminal.",
    setup: [
      "Boot to the desktop. Remove any lens film and point the camera at a well-lit stationary object.",
      "Run rpicam-hello for a short preview.",
      "Run rpicam-still --output test.jpg from a writable directory.",
    ],
    verify: [
      "Open test.jpg and inspect focus and exposure. Repeat with a changed scene to rule out a stale file.",
      "If no camera appears, power down before reseating the cable.",
    ],
    guide:
      "https://github.com/raspberrypi/documentation/blob/master/documentation/asciidoc/accessories/camera/install.adoc",
  },
  {
    slug: "seeed-studio--seeed_arduino_rounddisplay",
    board: "XIAO ESP32S3",
    title: "XIAO round display",
    parts: [
      "Seeed Studio XIAO ESP32S3 with headers",
      "Seeed Studio Round Display for XIAO",
      "USB-C data cable and computer",
    ],
    connections: [
      "With power removed, match the XIAO USB end to the orientation in the Seeed guide. Seat both header rows evenly.",
      "The expansion board routes the display bus. Use the XIAO Round Display driver configuration and leave other modules disconnected.",
    ],
    tools:
      "Arduino IDE, XIAO ESP32S3 board support, Seeed RoundDisplay library, LVGL and the dependencies listed in the README.",
    setup: [
      "Install the matching libraries in an isolated sketchbook. Use the README’s TFT_eSPI path with Setup66_Seeed_XIAO_RoundDisplay enabled.",
      "Copy lv_conf.h into the libraries directory. Select one display driver and open HardTest.",
      "Select XIAO ESP32S3 and the USB port, then compile and upload.",
    ],
    verify: [
      "Check that the test image fills the circle and the touch response follows a finger.",
      "If the screen stays blank, check for competing display libraries and verify header alignment with USB removed.",
    ],
    guide: "https://wiki.seeedstudio.com/using_lvgl_and_tft_on_round_display/",
  },
  {
    slug: "arduino--arduinocore-avr",
    board: "UNO R3",
    title: "UNO status light",
    parts: ["UNO R3", "USB-B data cable", "Host computer"],
    connections: [
      "Power from USB. LED_BUILTIN on the UNO R3 uses digital pin 13. Leave the header free.",
    ],
    tools: "Arduino IDE and Arduino AVR Boards.",
    setup: [
      "Choose Arduino Uno from the AVR package and select the port that appears on connection.",
      "Open File > Examples > 01.Basics > Blink. Compile and upload without edits.",
    ],
    verify: [
      "Observe the built-in L indicator over several cycles.",
      "Change one delay and upload again. Check that only the intended interval changes.",
    ],
    guide:
      "https://github.com/arduino/arduino-examples/blob/main/examples/01.Basics/Blink/Blink.ino",
  },
  {
    slug: "adafruit--circuitpython",
    board: "Circuit Playground Express",
    title: "Color sequence",
    parts: [
      "Circuit Playground Express",
      "Micro USB data cable",
      "Host computer",
    ],
    connections: [
      "Use USB power. The ten onboard pixels use board.NEOPIXEL. No external LED strip or supply is needed.",
    ],
    tools:
      "CircuitPython for Express, NeoPixel module and a text editor with serial console.",
    setup: [
      "Back up CIRCUITPY if present. Follow the Express guide to install the matching UF2.",
      "Check the neopixel import in the serial console. Use the linked lesson’s ten-pixel example at low brightness.",
      "Save the program as code.py and monitor the console for import errors.",
    ],
    verify: [
      "Check all ten pixels through a complete color cycle.",
      "Reset once and verify that the pattern starts without reopening the editor.",
    ],
    guide:
      "https://learn.adafruit.com/adafruit-circuit-playground-express/circuitpython-neopixel",
  },
  {
    slug: "m5stack--m5gfx",
    board: "Core2",
    title: "Display alignment",
    parts: ["Original M5Stack Core2", "USB-C data cable", "Computer"],
    connections: [
      "Connect USB-C and leave the Grove connector empty. The touch controller shares G21 and G22 with onboard I2C devices.",
    ],
    tools: "Arduino IDE, M5Stack board support and M5GFX.",
    setup: [
      "Select the Core2 target and open a graphics example from M5GFX.",
      "Initialize the display, draw a border using the reported width and height, then add a center mark.",
      "Upload once before changing the orientation.",
    ],
    verify: [
      "Look for a one-pixel gap or clipped edge on each side.",
      "Rotate by a quarter turn in software, read the dimensions again and repeat the border test.",
    ],
  },
  {
    slug: "xinyuan-lilygo--t-display-s3-amoled",
    board: "T-Display-S3 AMOLED",
    title: "AMOLED factory test",
    parts: ["Non-touch T-Display-S3 AMOLED", "USB data cable", "Host computer"],
    connections: [
      "Use the native ESP32-S3 USB connection. Keep the factory pin map for the onboard screen.",
      "Check the SPI or QSPI option in examples/factory/pins_config.h before changing the display bus.",
    ],
    tools:
      "Arduino IDE with ESP32 board support and the libraries supplied in the project.",
    setup: [
      "Confirm the non-touch model. Install the bundled libraries in a clean sketchbook.",
      "Match the board options in the README and upload the factory sketch.",
      "If USB upload fails, follow the documented BOOT and reset sequence.",
    ],
    verify: [
      "Confirm a stable image after a cold boot and check both keys in the demo.",
      "Keep a copy of the working bus selection before experimenting with display speed.",
    ],
  },
];
export function reviewedBuild(slug: string, board: string) {
  return builds.find((b) => b.slug === slug && b.board === board);
}
