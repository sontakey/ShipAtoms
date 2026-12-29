// Retain only public technical vocabulary. Never fall back to raw free text.
const terms = new Set(
  "arduino adafruit esp espressif raspberry pi pico pico2 zero w esp32 esp8266 esp32s3 esp32c3 esp32c6 stm32 teensy feather seed seeed xiao m5stack lilygo nordic nrf rp2040 rp2350 devkit wifi wi-fi ble bluetooth zigbee lora thread matter mqtt robot motor servo audio display oled lcd eink e-ink camera sensor battery power usb can gps imu microphone i2c i2s spi uart gpio pinout wiring firmware sdk driver linux python micropython circuitpython esp-idf esphome home assistant wled mesh meshtastic board hat keyboard robotics arm ai voice touch watch wearable led rgb serial flash psram arduino-esp32".split(
    " ",
  ),
);
export function cleanQuery(input) {
  if (!input || typeof input !== "object") return "";
  return [
    "query",
    "board",
    "slug",
    "brand",
    "platform",
    "wireless",
    "category",
    "license",
    "track",
  ]
    .flatMap((k) =>
      typeof input[k] === "string"
        ? input[k].slice(0, 200).toLowerCase().split(/\s+/)
        : [],
    )
    .filter(
      (v) =>
        terms.has(v) ||
        /^(?:esp32-[schp]\d{1,2}|(?:rp|nrf|stm32|esp|ssd|bme|bmp|mpu|ina|bq|icm|lis|st|ili|sx|tca|cc|ov|ads|rpi)\d{2,5}[a-z]?)$/.test(
          v,
        ),
    )
    .join(" ")
    .slice(0, 80);
}
export function callLog(tool, count, input, invalid = false) {
  return {
    event: "shipatoms.mcp",
    tool,
    count,
    empty: count === 0,
    ...(invalid
      ? { invalid: true }
      : count === 0
        ? { query: cleanQuery(input) }
        : {}),
  };
}
