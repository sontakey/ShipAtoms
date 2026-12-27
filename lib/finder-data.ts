import { projects } from "./catalog";
import { sources } from "./source";
import { builds } from "./planner/platform-builds";
import type { Build } from "./finder";
const pico = "Raspberry Pi Pico (RP2040)";
const xiao = "XIAO ESP32S3";
const core = "M5Stack Core2 (original)";
// Editorial estimates for the first check with tools installed, not measured durations.
const recipes: Record<string, [string[], number, number]> = {
  "ESP32-S3-Touch-LCD-4.3": [["ESP32-S3-Touch-LCD-4.3 (capacitive)"], 2, 35],
  "Pico-ePaper-2.13": [[pico, "Pico-ePaper-2.13 monochrome V4"], 2, 40],
  "ESP32-S3-Touch-LCD-1.28": [["ESP32-S3-Touch-LCD-1.28"], 2, 30],
  Pico: [[pico], 1, 15],
  "Raspberry Pi 5": [
    ["Raspberry Pi 5", "Camera Module 3", "Standard–Mini camera cable"],
    2,
    25,
  ],
  [xiao]: [[xiao, "Round Display for XIAO"], 2, 30],
  "UNO R3": [["Arduino UNO R3"], 1, 10],
  "Circuit Playground Express": [["Circuit Playground Express"], 1, 15],
  Core2: [[core], 2, 25],
  "T-Display-S3 AMOLED": [["T-Display-S3 AMOLED (non-touch)"], 2, 35],
};
const sensors = [
  ["BMP280", "i2c", "Read air pressure"],
  ["LIS3DH", "i2c", "Measure tilt"],
  ["MCP9808", "i2c", "Set a temperature alert"],
  ["MPU6050", "i2c", "Track rotation"],
  ["BME280", "spi", "Measure humidity"],
  ["MPU9250", "spi", "Read motion over SPI"],
];
export const experiments: Build[] = builds.flatMap((b) => {
  const recipe = recipes[b.board];
  if (!recipe) return [];
  const [parts, level, minutes] = recipe;
  return [
    {
      parts,
      level,
      minutes,
      name: b.title,
      note: b.verify[0],
      href: "/build-planner?project=" + b.slug,
    },
  ];
});
for (const [sensor, bus, title] of sensors)
  experiments.push({
    name: title,
    parts: [pico, sensor],
    level: 2,
    minutes: bus === "spi" ? 45 : 30,
    note:
      "Check the " +
      bus.toUpperCase() +
      " pins in the example before connecting a 3.3 V breakout.",
    href:
      "https://github.com/raspberrypi/pico-examples/tree/0d62f75bafc2c8120d3276c3343d1a9195e909e9/" +
      bus +
      "/" +
      sensor.toLowerCase() +
      "_" +
      bus,
  });
const labels: Record<string, string> = {
  seeed_xiao_esp32s3: xiao,
  "m5stack-core2": core,
};
export const leads = projects
  .map((p) => ({
    name: p.name,
    href: "/projects/" + p.slug,
    targets: (sources[p.slug]?.boards ?? [])
      .filter(
        (t) =>
          !/^(esp32dev|esp8266_1M|esp32s3_flash_16MB|esp32s3_n16r8|esp32-s3-fh4r2|esp12e|esp01|esp07|esp_wroom_02)$/i.test(
            t,
          ),
      )
      .map((t) => labels[t] ?? t),
    families: p.chips.map((c) => c + " family"),
  }))
  .filter((p) => p.targets.length || p.families.length);
const unique = (items: string[]) => [...new Set(items)].sort();
export const groups = {
  Boards: unique([
    ...experiments.map((b) => b.parts[0]),
    ...leads.flatMap((p) => p.targets),
  ]),
  "Sensors & modules": unique(experiments.flatMap((b) => b.parts.slice(1))),
  "Chip families": unique(leads.flatMap((p) => p.families)),
};
