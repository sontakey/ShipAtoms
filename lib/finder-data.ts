import { projects, projectLabel } from "./catalog";
import { products, software, repoPath } from "./bench";
import { items } from "./unified";
import { profiles } from "./profiles";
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
// Only map identifiable models. Configuration-only presets stay separate.
export const aliases: Record<string, string> = {
  [pico]: "raspberry-pi-pico",
  [xiao]: "seeed-studio-xiao-esp32s3",
  [core]: "m5stack-core2",
  "ESP32-S3-Touch-LCD-4.3 (capacitive)": "waveshare-esp32-s3-touch-lcd-4-3",
  "ESP32-S3-Touch-LCD-1.28": "waveshare-esp32-s3-touch-lcd-1-28",
  "Pico-ePaper-2.13 monochrome V4": "waveshare-pico-epaper-2-13",
  "Raspberry Pi 5": "raspberry-pi-5",
  "Arduino UNO R3": "arduino-uno-r3",
  "Circuit Playground Express": "adafruit-circuit-playground-express",
  "T-Display-S3 AMOLED (non-touch)": "lilygo-t-display-s3-amoled",
  "M5Stack StackChan K151": "m5stack-stackchan",
  "m5stack-atoms3": "m5stack-atoms3",
  "m5stack-stamps3": "m5stack-m5stamp-s3",
  "m5stick-c-plus2": "m5stack-m5stickc-plus2",
  "lilygo-t-display-s3": "lilygo-t-display-s3",
  "T-Deck": "lilygo-t-deck",
  seeed_xiao_esp32s3: "seeed-studio-xiao-esp32s3",
  seeed_xiao_esp32c3: "seeed-studio-xiao-esp32c3",
  waveshare_rp2040_zero: "waveshare-rp2040-zero",
  rpipicow: "raspberry-pi-pico-w",
  rpipico2: "raspberry-pi-pico-2",
  esp32cam_ai_thinker: "ai-thinker-ai-thinker-esp32-cam",
  esp32cam_espressif_esp_eye: "espressif-esp-eye",
  um_tinys3: "unexpected-maker-tinys3",
  adafruit_feather_esp32s3: "adafruit-esp32-s3-feather",
  megaatmega2560: "arduino-mega-2560-rev3",
  arduino_nano_esp32_nut: "arduino-nano-esp32",
};
for (const b of experiments) b.parts = b.parts.map((x) => aliases[x] ?? x);
const variants: Record<string, string> = {
  "waveshare-pico-epaper-2-13": " · monochrome V4",
  "waveshare-esp32-s3-touch-lcd-4-3": " · capacitive",
  "lilygo-t-display-s3-amoled": " · non-touch",
  "m5stack-core2": " · original",
};
export const devices = products.map((p) => ({
  id: p.slug,
  brand: p.brand,
  name:
    (p.name.toLowerCase().startsWith(p.brand.toLowerCase())
      ? p.name
      : p.brand + " " + p.name) + (variants[p.slug] ?? ""),
  image: p.image.path,
}));
// These are portable Wire examples, not a claim that the author tested each host.
// Require exposed I2C on a short list of general-purpose Arduino-core boards.
export const hosts = [
  "espressif-esp32-devkitc-v4-wroom-32e",
  "espressif-esp32-s2-devkitc-1-n4",
  "espressif-esp32-s3-devkitc-1-n8r8",
  "espressif-esp32-c3-devkitm-1-n4",
  "waveshare-esp32-s3-zero",
  "seeed-studio-xiao-esp32c3",
  "seeed-studio-xiao-esp32s3",
  "adafruit-esp32-s3-feather",
  "adafruit-metro-esp32-s3",
  "arduino-nano-esp32",
  "arduino-uno-r3",
  "arduino-mega-2560-rev3",
  "raspberry-pi-pico",
  "raspberry-pi-pico-w",
  "raspberry-pi-pico-2",
  "raspberry-pi-pico-2-w",
];
export const modules = [
  [
    "BME280",
    "Measure humidity and pressure",
    "Adafruit_BME280_Library",
    "bme280test",
  ],
  [
    "BMP280",
    "Read barometric pressure",
    "Adafruit_BMP280_Library",
    "bmp280test",
  ],
  [
    "MPU6050",
    "Compare acceleration and rotation",
    "Adafruit_MPU6050",
    "basic_readings",
  ],
  ["LIS3DH", "Measure tilt on three axes", "Adafruit_LIS3DH", "acceldemo"],
  [
    "MCP9808",
    "Log ambient temperature",
    "Adafruit_MCP9808_Library",
    "mcp9808test",
  ],
  [
    "BME680",
    "Observe gas resistance as air changes",
    "Adafruit_BME680",
    "bme680test",
  ],
  ["VL53L0X", "Measure distance with light", "Adafruit_VL53L0X", "vl53l0x"],
  ["Si7021", "Compare temperature and humidity", "Adafruit_Si7021", "si7021"],
  ["AHT20", "Read relative humidity", "Adafruit_AHTX0", "adafruit_aht_test"],
  [
    "VEML7700",
    "Watch illuminance change in lux",
    "Adafruit_VEML7700",
    "veml7700_test",
  ],
  ["LTR390", "Measure ultraviolet light", "Adafruit_LTR390", "ltr390_test"],
  [
    "BMP390",
    "Estimate altitude from pressure",
    "Adafruit_BMP3XX",
    "bmp3xx_simpletest",
  ],
  ["ADS1015", "Sample four analog inputs", "Adafruit_ADS1X15", "singleended"],
  ["DS3231", "Keep time with a real-time clock", "RTClib", "ds3231"],
  ["MPR121", "Detect capacitive touch", "Adafruit_MPR121", "MPR121test"],
  ["SGP30", "Observe changes in estimated CO2", "Adafruit_SGP30", "sgp30test"],
  ["SHT40", "Measure temperature and humidity", "Adafruit_SHT4X", "SHT4test"],
  ["LIS3MDL", "Map a magnetic field", "Adafruit_LIS3MDL", "lis3mdl_demo"],
];
const unique = (values: string[]) => [...new Set(values)].sort();
export const examples: Build[] = modules.map(
  ([sensor, name, repo, example]) => ({
    name,
    parts: [sensor],
    href:
      "https://github.com/adafruit/" + repo + "/tree/HEAD/examples/" + example,
    note: "Adapt Adafruit’s I2C sketch. Check SDA/SCL, logic voltage and the breakout address, then inspect the serial output.",
    level: 2,
    minutes: 30,
  }),
);
const presets: Record<string, string> = {
  d1_mini: "LOLIN D1 mini",
  nodemcuv2: "NodeMCU 1.0",
  "esp32doit-devkit-v1": "DOIT ESP32 DevKit V1",
  "m5stick-c": "M5Stack M5StickC",
  tinypico: "Unexpected Maker TinyPICO",
  lolin_s3_mini: "LOLIN S3 Mini",
  lolin_s2_mini: "LOLIN S2 Mini",
  lolin_c3_mini: "LOLIN C3 Mini",
};
const unified = new Map(items.map((i) => [i.href, i]));
export const leads = projects.map((p) => {
  const href = "/projects/" + p.slug;
  const requirements = profiles[p.slug]?.hardwareAndRequirements;
  const supported = requirements?.supportedHardware.join(" · ") ?? "";
  const targets = unique(
    (sources[p.slug]?.boards ?? []).map((t) => aliases[t] ?? t),
  );
  // A profile mention is a lead, never proof of a complete parts list.
  const named = products
    .filter((d) => {
      const model = d.name.toLowerCase();
      if (
        model.length < 5 ||
        [
          "zero",
          "pico",
          "pico 2",
          "pico w",
          "nano",
          "t-deck",
          "cardputer",
        ].includes(model)
      )
        return false;
      const i = supported.toLowerCase().indexOf(model);
      return (
        i >= 0 &&
        !/[a-z0-9-]/i.test(supported[i - 1] ?? "") &&
        !/^[a-z0-9-]|^ (sense|plus|pro|adv)\b/i.test(
          supported.slice(i + model.length),
        )
      );
    })
    .map((d) => d.slug);
  const mentioned = modules
    .map((m) => m[0])
    .filter((m) => new RegExp("\\b" + m + "\\b", "i").test(supported));
  const chips = (
    supported.match(
      /\b(?:ESP32(?:-[CSHP]\d)?|RP2040|RP2350|STM32|ESP8266|nRF52840)\b/gi,
    ) ?? []
  ).map((x) => x.toUpperCase());
  const related = unified.get(href)?.device ?? [];
  return {
    name: [p.name, projectLabel(p.repo)].filter(Boolean).join(" · "),
    href,
    note: p.summary,
    image: unified.get(href)?.image,
    requirements: supported.slice(0, 155) + (supported.length > 155 ? "…" : ""),
    targets: unique([...targets, ...named, ...mentioned]),
    related,
    families: unique([...p.chips, ...chips]).map((c) => c + " family"),
  };
});
export const libraries = software
  .map((s) => ({
    href: repoPath(s),
    name: s.repo,
    note: s.description,
    image: unified.get(repoPath(s))?.image,
    related: unique([
      ...(unified.get(repoPath(s))?.device ?? []).filter(
        (id) => s.compatibleHardware.includes(id) || !s.projectSlug,
      ),
      ...products
        .filter((p) => p.compatibleSoftware.includes(s.slug))
        .map((p) => p.slug),
    ]),
  }))
  .filter((s) => s.related.length);
const ids = new Set(devices.map((d) => d.id));
export const groups = {
  "Sensors & modules": unique(
    [
      ...experiments.flatMap((b) => b.parts.slice(1)),
      ...modules.map((m) => m[0]),
    ].filter((x) => !ids.has(x)),
  ),
  "Other boards": Object.keys(presets).filter((x) =>
    leads.some((l) => l.targets.includes(x)),
  ),
  "Chip families": unique(leads.flatMap((p) => p.families)),
};
export const labels: Record<string, string> = {
  ...presets,
  ...Object.fromEntries(devices.map((d) => [d.id, d.name])),
};
export const legacy = unique(
  Object.values(sources)
    .flatMap((s) => s.boards)
    .filter((t) => !aliases[t] && !presets[t]),
);
