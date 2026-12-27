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
