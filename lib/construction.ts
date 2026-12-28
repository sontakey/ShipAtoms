export const devices = [
  ["m5stack-stackchan", "M5Stack StackChan", "Give my desk a face."],
  ["pollen-robotics-microduck", "Microduck", "Make a robot waddle."],
  ["pollen-robotics-reachy-mini", "Reachy Mini", "Build a listening robot."],
  [
    "nvidia-jetson-orin-nano-super-developer-kit",
    "Jetson Orin Nano Super",
    "Run AI on my desk.",
  ],
] as const;
export const phases = {
  bits: "01 / Bits",
  pcb: "02 / PCB",
  assembly: "03 / Atoms",
  hold: "03 / Atoms",
  scatter: "01 / Bits",
};
