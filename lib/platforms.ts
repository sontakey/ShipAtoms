export type Platform = {
  slug: string;
  name: string;
  summary: string;
  boards: [string, string, string][];
  existing: string[];
};
export const platforms: Platform[] = [
  {
    slug: "waveshare",
    name: "Waveshare",
    summary:
      "Choose a display first. A round gauge, a wall panel and a paper label need different drivers, even when the boards share a processor.",
    boards: [
      [
        "RP2040-Zero",
        "RP2040 up to 133 MHz · 264 KB SRAM, 2 MB flash",
        "https://www.waveshare.com/wiki/RP2040-Zero",
      ],
      [
        "RP2040-Touch-LCD-1.28",
        "RP2040 up to 133 MHz · 264 KB SRAM, 4 MB flash",
        "https://www.waveshare.com/wiki/RP2040-Touch-LCD-1.28",
      ],
      [
        "ESP32-S3-Touch-LCD-4.3",
        "ESP32-S3 up to 240 MHz · 16 MB flash, 8 MB PSRAM",
        "https://www.waveshare.com/wiki/ESP32-S3-Touch-LCD-4.3",
      ],
      [
        "Pico-ePaper-2.13",
        "Pico host required · Uses host memory for the image",
        "https://www.waveshare.com/wiki/Pico-ePaper-2.13",
      ],
      [
        "ESP32-S3-Touch-LCD-1.28",
        "ESP32-S3 up to 240 MHz · 16 MB flash, 2 MB PSRAM",
        "https://www.waveshare.com/wiki/ESP32-S3-Touch-LCD-1.28",
      ],
      [
        "RP2350-Zero",
        "RP2350A up to 150 MHz · 520 KB SRAM, 4 MB flash",
        "https://www.waveshare.com/wiki/RP2350-Zero",
      ],
      [
        "ESP32-S3-Zero",
        "ESP32-S3FH4R2 up to 240 MHz · 4 MB flash, 2 MB PSRAM",
        "https://www.waveshare.com/wiki/ESP32-S3-Zero",
      ],
    ],
    existing: [
      "mx3353672833-debug--moto-gps-waveshare",
      "infinition--waveshare-watch-rs",
    ],
  },
  {
    slug: "raspberry-pi",
    name: "Raspberry Pi",
    summary:
      "Pick a Pico for timing a signal or reading a switch. For a camera pipeline that needs Linux, start with a Pi computer and the camera tools.",
    boards: [
      [
        "Pico",
        "RP2040 up to 133 MHz · 264 KB SRAM, 2 MB flash",
        "https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf",
      ],
      [
        "Pico 2",
        "RP2350A up to 150 MHz · 520 KB SRAM, 4 MB flash",
        "https://datasheets.raspberrypi.com/pico/pico-2-datasheet.pdf",
      ],
      [
        "Raspberry Pi 5",
        "BCM2712, four Cortex-A76 cores at 2.4 GHz · 1 to 16 GB LPDDR4X by model",
        "https://datasheets.raspberrypi.com/rpi5/raspberry-pi-5-product-brief.pdf",
      ],
      [
        "Pico W",
        "RP2040 up to 133 MHz · 264 KB SRAM, 2 MB flash",
        "https://datasheets.raspberrypi.com/picow/pico-w-datasheet.pdf",
      ],
      [
        "Pico 2 W",
        "RP2350 up to 150 MHz · 520 KB SRAM, 4 MB flash",
        "https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf",
      ],
    ],
    existing: [],
  },
  {
    slug: "seeed-studio",
    name: "Seeed Studio",
    summary:
      "Compare XIAO boards for a compact sensor or display. Check the exact module before allocating pins for a camera or a Grove expansion.",
    boards: [
      [
        "XIAO ESP32S3",
        "ESP32-S3R8 up to 240 MHz · 8 MB flash, 8 MB PSRAM",
        "https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/",
      ],
      [
        "XIAO RP2040",
        "RP2040 up to 133 MHz · 264 KB SRAM, 2 MB flash",
        "https://wiki.seeedstudio.com/XIAO-RP2040/",
      ],
      [
        "XIAO SAMD21",
        "SAMD21G18 up to 48 MHz · 32 KB SRAM, 256 KB flash",
        "https://wiki.seeedstudio.com/Seeeduino-XIAO/",
      ],
      [
        "XIAO nRF52840 Sense",
        "Nordic nRF52840 at 64 MHz · 256 KB RAM, 1 MB internal and 2 MB onboard flash",
        "https://wiki.seeedstudio.com/XIAO_BLE/",
      ],
      [
        "XIAO ESP32S3 Sense",
        "ESP32-S3R8 up to 240 MHz · 8 MB flash, 8 MB PSRAM",
        "https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/",
      ],
    ],
    existing: ["limengdu--seeedstudio-xiao-esp32s3-sense-camera"],
  },
  {
    slug: "adafruit",
    name: "Adafruit",
    summary:
      "Try a light pattern on Circuit Playground Express, or choose a Feather for a sensor you want to plug in over STEMMA QT.",
    boards: [
      [
        "Feather RP2040",
        "RP2040, dual Cortex-M0+ · 264 KB RAM, 8 MB flash",
        "https://learn.adafruit.com/adafruit-feather-rp2040-pico",
      ],
      [
        "Circuit Playground Express",
        "ATSAMD21 at 48 MHz · 2 MB external flash",
        "https://learn.adafruit.com/adafruit-circuit-playground-express",
      ],
      [
        "QT Py RP2040",
        "RP2040, dual Cortex-M0+ · 264 KB RAM, 8 MB flash",
        "https://www.adafruit.com/product/4900",
      ],
      [
        "ESP32-S3 Feather",
        "ESP32-S3, two 240 MHz cores · 512 KB SRAM, 8 MB flash, no PSRAM on #5323",
        "https://www.adafruit.com/product/5323",
      ],
    ],
    existing: ["adafruit--adafruit_webserial_esptool"],
  },
  {
    slug: "arduino",
    name: "Arduino",
    summary:
      "Follow a sketch down to the board core. The UNO R3 and R4 WiFi share a familiar outline, but the processor and compiler target change.",
    boards: [
      [
        "UNO R3",
        "ATmega328P at 16 MHz · 2 KB SRAM, 32 KB flash",
        "https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf",
      ],
      [
        "UNO R4 WiFi",
        "Renesas RA4M1 at 48 MHz · 32 KB SRAM, 256 KB flash on RA4M1",
        "https://docs.arduino.cc/resources/datasheets/ABX00087-datasheet.pdf",
      ],
      [
        "UNO R4 Minima",
        "Renesas RA4M1 at 48 MHz · 32 KB SRAM, 256 KB flash",
        "https://docs.arduino.cc/resources/datasheets/ABX00080-datasheet.pdf",
      ],
      [
        "Mega 2560 Rev3",
        "ATmega2560 at 16 MHz · 8 KB SRAM, 256 KB flash",
        "https://docs.arduino.cc/resources/datasheets/A000067-datasheet.pdf",
      ],
    ],
    existing: [],
  },
  {
    slug: "m5stack",
    name: "M5Stack",
    summary:
      "Compare touch screens, a pocket keyboard and a desktop robot. Check the controller tables before assigning pins to an extra module.",
    boards: [
      [
        "Core2",
        "ESP32-D0WDQ6-V3 at 240 MHz · 16 MB flash, 8 MB PSRAM",
        "https://docs.m5stack.com/en/core/Core2",
      ],
      [
        "Cardputer",
        "ESP32-S3FN8 at 240 MHz · 8 MB flash",
        "https://docs.m5stack.com/en/core/Cardputer",
      ],
      [
        "CoreS3",
        "ESP32-S3 at 240 MHz · 16 MB flash, 8 MB PSRAM",
        "https://docs.m5stack.com/en/core/CoreS3",
      ],
      [
        "AtomS3",
        "ESP32-S3FN8 at 240 MHz · 8 MB flash",
        "https://docs.m5stack.com/en/core/AtomS3",
      ],
      [
        "StackChan",
        "ESP32-S3 at 240 MHz · 16 MB flash, 8 MB PSRAM",
        "https://docs.m5stack.com/en/StackChan",
      ],
    ],
    existing: [
      "m5stack--stackchan",
      "m5stack--m5cardputer",
      "m5stack--m5cardputer-userdemo",
    ],
  },
  {
    slug: "lilygo",
    name: "LILYGO",
    summary:
      "Match the full product suffix before opening a display example. A different panel or touch option can change the bus configuration.",
    boards: [
      [
        "T-Display-S3",
        "ESP32-S3R8 · 16 MB flash, 8 MB PSRAM",
        "https://lilygo.cc/products/t-display-s3",
      ],
      [
        "T-Display-S3 AMOLED",
        "ESP32-S3R8 · 16 MB flash, 8 MB PSRAM",
        "https://lilygo.cc/products/t-display-s3-amoled",
      ],
      [
        "T-Deck",
        "ESP32-S3FN16R8 · 16 MB flash, 8 MB PSRAM",
        "https://lilygo.cc/products/t-deck",
      ],
      [
        "T-Dongle-S3",
        "ESP32-S3 · 16 MB flash",
        "https://lilygo.cc/products/t-dongle-s3",
      ],
    ],
    existing: [
      "xinyuan-lilygo--t-display-s3",
      "xinyuan-lilygo--t-deck",
      "xinyuan-lilygo--t-embed-cc1101",
      "xinyuan-lilygo--lilygo-epd47",
      "xinyuan-lilygo--lilygo-t-call-sim800",
      "xinyuan-lilygo--t-dongle-s3",
      "xinyuan-lilygo--t-embed",
    ],
  },
];
