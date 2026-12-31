export type BuildLog = {
  repository?: string;
  setup?: string;
  adapter?: string;
  sha?: string;
  community?: { reporter: string; title: string; url: string }[];
  slug: string;
  title: string;
  summary: string;
  date: string;
  project: string;
  device: string;
  type:
    "Software test" | "Simulation" | "Firmware compilation" | "Physical build";
  outcome: "Passed" | "Fixed" | "Failed";
  revision: string;
  environment: string;
  steps: [string, string, number, number][];
  seconds: number;
  method: string;
  result: string;
  issues: string;
  fix?: string;
  limits: string;
  command: string;
  reference: string;
};
export const logs: BuildLog[] = [
  {
    slug: "stackchan-firmware-2026-12-31",
    title: "Build Stack-chan firmware for M5StackChan CoreS3",
    summary: "After fixing Linux setup and path problems, we compiled the standard Stack-chan release for ESP32-S3. The application was 8,299,008 bytes.",
    date: "2026-12-31",
    project: "stack-chan--stack-chan",
    device: "m5stack-stackchan",
    type: "Firmware compilation",
    outcome: "Fixed",
    revision: "7f8c1113a9197f533ebad39bf737c6d7eccd1504",
    environment: "Debian GNU/Linux 13 x86_64 · Node.js 24.24.0 · npm 11.21.2 · Git 2.47.3 · Python 3.13.5 · GCC and G++ 14.2.0 · xs-dev 1.12.1 · Moddable SDK 10.5.0 · ESP-IDF 6.1 · Xtensa GCC 15.2.0 · CMake 3.31.6 · Ninja 1.12.1 · Python 3.13.5 timer",
    steps: [
      ["Record environment", "20:28:19.123", 0.160117, 0],
      ["Clone Stack-chan", "20:28:19.343", 5.273987, 0],
      ["Record revision", "20:28:24.671", 0.019207, 0],
      ["Install npm dependencies", "20:28:28.731", 7.471621, 0],
      ["Set up Moddable SDK", "20:28:37.113", 0.489495, 1],
      ["Extract private Linux dependencies", "20:28:50.683", 6.548233, 0],
      ["Retry Moddable setup", "20:29:04.515", 65.394841, 1],
      ["Set up ESP-IDF", "20:30:14.791", 100.968933, 1],
      ["Add Python venv command", "20:32:06.207", 0.053314, 0],
      ["Retry ESP-IDF setup", "20:32:06.313", 79.941252, 0],
      ["Check development environment", "20:33:28.867", 0.568217, 0],
      ["Patch and rebuild Moddable linker", "20:33:33.580", 31.912248, 0],
      ["Compile CoreS3 firmware", "20:34:05.547", 3.066819, 1],
      ["Retry CoreS3 firmware build", "20:34:12.960", 194.167552, 0],
      ["Record toolchain versions", "20:37:34.021", 2.384449, 0],
      ["Verify firmware artifacts", "20:37:37.592", 2.394027, 0],
    ],
    seconds: 560.862196,
    method: "We followed the Stack-chan getting-started guide on the default develop branch, starting with a shallow clone over HTTP/1.1 and npm i. We installed Moddable SDK and ESP-IDF with xs-dev, rebuilt the Moddable linker with the upstream patch, and compiled the default release configuration for M5StackChan CoreS3. The test ran inside a bubblewrap sandbox with a private home directory and no access to USB or serial devices. The setup creates its environment file beside the Moddable SDK directory.",
    result: "The successful firmware build took 194.168 seconds and produced a 13,008-byte bootloader, a 3,072-byte partition table and an 8,299,008-byte application. esptool identified both the bootloader and application as ESP32-S3 images, with valid checksums and validation hashes. The application uses 50.9% of the 16,318,464-byte factory partition, leaving 8,019,456 bytes. The application version embedded in the image is 7f8c111, matching the tested commit.",
    issues: "Four recorded commands failed. First, npm run setup tried to install missing Linux packages with sudo apt, but the sandbox blocked sudo from running as root. After we supplied those packages, the same setup command downloaded Moddable and then failed again when it tried sudo make install to install the desktop simulator and debugger. Next, ESP-IDF setup failed when xs-dev tried to install python3-venv with sudo. Providing a venv executable resolved the dependency check. Python provides venv as a module through python3 -m venv. Finally, the first firmware build could not find mcconfig in the login shell used by our test runner. There were also non-blocking warnings: npm reported an unsupported Node.js version for saxophone, deprecated packages, four packages with install scripts that were not covered by allowScripts, and four moderate dependency vulnerabilities. Rebuilding the linker and compiling the firmware produced compiler warnings, deprecation notices and missing-glyph warnings during font generation.",
    fix: "We downloaded and extracted 152 Debian packages into a private directory and mounted them over /usr inside the sandbox. When we reran npm run setup, it passed the Linux dependency check and installed Moddable, stopping only at the later desktop tool installation. We added a private venv command that runs python3 -m venv, and rerunning the ESP-IDF setup then succeeded. We changed our test runner to use a non-login shell and explicitly loaded the SDK environment; rerunning the same firmware build succeeded. We left the desktop simulator installation failure unresolved because those desktop applications were not needed to compile firmware. No Stack-chan source code was changed.",
    limits: "Firmware compilation only. We did not flash a device, boot the firmware, or test the display, servos, audio or network features. We tested the develop branch with Node.js 24; the upstream guide documents Node.js 22 and Ubuntu 24.04. The recorded commands total 500.814 seconds; the overall time also includes reading logs and preparing fixes.",
    command: "cd firmware/ports/moddable\nsource \"$MODDABLE/../xs-dev-export.sh\"\nsource \"$IDF_PATH/export.sh\"\nnpm run build:m5stackchan_cores3",
    reference: "firmware/ports/moddable/scripts/firmware.mjs",
  },
  {
    slug: "microduck-walk",
    project: "pollen-robotics--microduck",
    device: "pollen-robotics-microduck",
    repository: "https://github.com/pollen-robotics/microduck_rl",
    revision: "5cb94acc14fdaeca0e0e2b20e076b18761db0aaf",
    reference: "scripts/infer_policy.py",
    date: "2026-12-27",
    title: "Can Microduck walk and stop in MuJoCo?",
    summary:
      "We gave the pretrained policy four seconds to walk forward. The simulated robot moved 53.1 cm, but its speed settled at half the requested pace.",
    type: "Simulation",
    outcome: "Passed",
    environment:
      "macOS 26.6 arm64 · Python 3.12.16 · uv 0.13.13 · MuJoCo 3.10.0 · ONNX Runtime 1.24.4 · NumPy 2.4.1 · BAM 1.0.1",
    seconds: 92.355654,
    steps: [
      ["Record environment", "19:30:34.601", 0.107876, 0],
      ["Clone Microduck RL", "19:30:34.804", 1.768702, 0],
      ["Record revision", "19:30:36.643", 0.00796, 0],
      ["Create Python environment", "19:31:07.281", 0.077039, 0],
      ["Install CPU dependencies", "19:31:07.408", 4.535492, 0],
      ["Download walking policy", "19:31:24.185", 0.592987, 0],
      ["Hash policy", "19:31:24.833", 0.038148, 0],
      ["Record versions", "19:31:24.932", 0.029254, 0],
      ["Run simulation", "19:31:43.867", 16.39384, 0],
      ["Check recorded positions", "19:32:06.929", 0.027399, 0],
    ],
    method:
      "We followed the Microduck RL quickstart for CPU inference with Pollen’s v12 velstand.onnx. A small adapter replaced the viewer and keyboard, leaving the upstream policy loop, actuator model and physics intact. At 50 commands per second, we waited two seconds, pressed Up for four seconds and sent Space to stop for the final two.",
    result:
      "All 400 control cycles completed over eight simulated seconds. The trunk advanced 53.1 cm along the world X axis during the walk, then another 1.4 cm after the stop command. It moved less than 0.2 mm along X in the last second.",
    issues:
      "No errors or warnings. The last three one-second forward speed averages during the walk were 0.15 m/s against a 0.30 m/s command. We verified movement and stopping. Speed tracking fell short and we did not establish why.",
    limits:
      "One headless CPU run. Actuator delay varies between runs. We used the published weights and skipped CUDA training. This measures simulated motion only.",
    command:
      "cd microduck_rl && PYTHONPATH=src:scripts ../.venv/bin/python ../headless.py --walking ../velstand.onnx --new-cmd-obs",
    adapter:
      '"""Run from microduck_rl with PYTHONPATH=src:scripts."""\nfrom contextlib import nullcontext\nimport numpy as np\nimport infer_policy as sim\n\nclass Replay:\n    frame = -1\n\n    def sync(self):\n        self.frame += 1\n        pose = self.data.qpos[:7]\n        assert np.isfinite(self.data.qpos).all()\n        print("POSE", self.frame, self.data.time, *pose)\n\n    def is_running(self):\n        return self.frame < 400\n\n    def get_keys(self):\n        return {100: ["up"], 300: [" "]}.get(self.frame, [])\n\nreplay = Replay()\n\ndef headless(model, data, **kwargs):\n    replay.data = data\n    print("TIMESTEP", model.opt.timestep)\n    return nullcontext(replay)\n\nsim.TerminalInput = lambda: nullcontext(replay)\nsim.mujoco.viewer.launch_passive = headless\nsim.main()\nassert replay.frame == 400\nassert abs(replay.data.time - 8) < 1e-6\n',
    setup:
      "uv venv --python 3.12\nuv pip install mujoco==3.10.0 numpy==2.4.1 onnxruntime==1.24.4 git+https://github.com/Rhoban/bam.git@7aa9bb8c2d6d926fb60972e3de121893a3d7d6ec\ncurl -q -fsSL https://huggingface.co/pollen-robotics/microduck-policies/resolve/v12/velstand.onnx -o velstand.onnx\nshasum -a 256 velstand.onnx",
    sha: "ce894d30b3343036d499bfac1102bdaa58d59a21c1b58401ecb70fb6a2f63e0a",
  },
  {
    slug: "microduck-kinematics",
    title: "Checking Microduck’s feet and camera across 64 poses",
    summary:
      "Can Microduck calculate where its feet land and where its camera points from joint angles alone? All seven reference points matched MuJoCo’s saved results in every pose.",
    date: "2026-12-27",
    project: "pollen-robotics--microduck",
    device: "pollen-robotics-microduck",
    type: "Software test",
    outcome: "Passed",
    revision: "40f02ee9a4d21d5dd97a4194ff83a688341cf137",
    environment:
      "macOS 26.6 (25G72), arm64 · Rust and Cargo 1.97.1 · Git 2.56.1 · Python 3.15.2 timer",
    steps: [
      ["Record environment", "19:20:06.186", 0.268462, 0],
      ["Shallow clone", "19:20:06.659", 2.158531, 0],
      ["Read revision", "19:20:08.986", 0.040827, 0],
      ["Check Rust tools", "19:20:34.229", 0.664732, 0],
      ["Fetch dependencies, compile and test", "19:20:35.042", 17.834858, 0],
    ],
    seconds: 46.690754,
    method:
      "We loaded the alpha robot model in Rust. For each set of joint angles, the test followed the chain of joints from the trunk to both feet, the camera, the mouth tip, two motion sensors and the depth sensor. It checked position to within one micrometre and orientation using a quaternion tolerance of 0.000001.",
    result:
      "31 unit tests and one integration test passed. That integration test checked 448 poses of individual reference points. Two optional performance probes were ignored by default.",
    issues:
      "No errors or warnings appeared. Nothing broke and we made no changes.",
    limits:
      "The reference data came from MuJoCo. We did not run a live simulation, test walking or connect a robot. The times measure software setup and testing only.",
    command:
      'CARGO_HOME="$PWD/../cargo" cargo test --locked -p kinematics -- --nocapture',
    reference: "kinematics/tests/fk_against_mujoco.rs",
  },
];
export const logPath = (log: BuildLog) => "/build-logs/" + log.slug;
export const logPages = logs.map((log) => ({
  name: log.title,
  summary: log.summary,
  href: logPath(log),
  section: "build-logs",
}));
export const logCard = (log: BuildLog) => ({
  title: log.title,
  href: logPath(log),
  description: log.summary,
  meta: [log.date, log.type, log.outcome, log.seconds.toFixed(2) + " s"].join(
    " · ",
  ),
  art: "research",
});
