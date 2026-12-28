export const devices = [
  ["m5stack-stackchan", "M5Stack StackChan"],
  ["espressif-esp32-s3-box-3", "ESP32-S3-BOX-3"],
  ["pollen-robotics-reachy-mini", "Reachy Mini"],
  ["nvidia-jetson-orin-nano-super-developer-kit", "Jetson Orin Nano Super"],
] as const;
export const phases = {
  bits: "01 / Bits",
  pcb: "02 / PCB",
  assembly: "03 / Atoms",
  hold: "03 / Atoms",
  scatter: "01 / Bits",
};
