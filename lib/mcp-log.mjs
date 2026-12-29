// Retain only public technical vocabulary. Never fall back to raw free text.
const terms = new Set(
  "pcb kicad cad cnc printer 3d slicer drone rover quadruped humanoid wearable ppg ecg emg eeg biosignal solar charger relay led-matrix matrix tft amoled eink e-paper epaper sdr lte cellular modem gps gnss lora lorawan zigbee matter homekit mqtt node-red freertos zephyr rust micropython circuitpython platformio platformio-ide jetson nvidia coral tpu npu camera lidar ultrasonic encoder stepper bldc esc imu accelerometer gyroscope magnetometer barometer temperature humidity co2 air quality weather clock watch smartwatch ring glasses headset speaker amplifier dac adc i2s pwm can bus obd obd2 rs485 modbus ethernet poe usb-c lipo bms buck boost ldo fpga riscv risc-v avr atmega attiny samd stm8 pic ch32 ch32v003 gd32 nrf52 nrf52840 nrf54 bk7231 tuya sonoff shelly tasmota openhasp lvgl stackchan m5cardputer cardputer cores3 atoms3 waveshare pimoroni sparkfun beaglebone orange banana rockchip rk3588 rk3566 allwinner jetson-nano orin uno nano mega micro leonardo due giga teensy4 kb2040 qtpy xiao-esp32s3 xiao-esp32c3 heltec lilygo-t-deck t-deck t-embed t-display cyd cheap yellow microduck lerobot so-101 so101 reachy open-source hardware sensor-node gateway bridge hub automation home-assistant smart home irrigation plant greenhouse aquarium terrarium telescope satellite radio fm am ham aprs meshtastic meshcore reticulum keyboard macropad mouse gamepad joystick retro emulator console synth midi synthesizer oscilloscope multimeter logic analyzer power-supply bench lab microscope centrifuge pump valve thermostat hvac fan lighting led strip ws2812 neopixel neopixel-strip arduino adafruit esp espressif raspberry pi pico pico2 zero w esp32 esp8266 esp32s3 esp32c3 esp32c6 stm32 teensy feather seed seeed xiao m5stack lilygo nordic nrf rp2040 rp2350 devkit wifi wi-fi ble bluetooth zigbee lora thread matter mqtt robot motor servo audio display oled lcd eink e-ink camera sensor battery power usb can gps imu microphone i2c i2s spi uart gpio pinout wiring firmware sdk driver linux python micropython circuitpython esp-idf esphome home assistant wled mesh meshtastic board hat keyboard robotics arm ai voice touch watch wearable led rgb serial flash psram arduino-esp32".split(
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
        ? input[k]
            .slice(0, 200)
            .toLowerCase()
            .split(/[\s,;]+/)
            .flatMap((v) => (terms.has(v) || /^esp32-[schp]\d{1,2}$/.test(v) || !/^[a-z0-9]+(?:-{1,2}[a-z0-9]+)+$/.test(v) ? [v] : v.split(/-+/)))
        : [],
    )
    .filter(
      (v) =>
        terms.has(v) ||
        /^(?:esp32-[schp]\d{1,2}|stm32[a-z]\d{1,4}[a-z0-9]{0,4}|(?:rp|nrf|esp|ssd|bme|bmp|mpu|ina|bq|icm|lis|st|ili|sx|tca|cc|ov|ads|rpi|max|sht|scd|vl|hx|ds|ws|sk|gc|ch|atmega|attiny|samd|rk|imx|lsm|bmi|bno|aht|dht|mq|hc|sg|mg|pca|mcp|tmc|drv|a4988)\d{2,5}[a-z]{0,2})$/.test(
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
