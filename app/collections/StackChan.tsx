import { BuildReference } from "@/components/BuildReference";

export const stackQuestions = [
  ["What does StackChan do?", "StackChan turns its head and shows expressions on screen. M5Stack’s firmware adds voice conversation. Community firmware lets you write your own reactions."],
  ["How do I talk to StackChan?", "On the M5Stack factory build, finish network setup and activation first. Say “Hi, StackChan” or tap the screen. Wait for the green light before speaking."],
  ["Does StackChan have a camera?", "Yes, the M5Stack K151 uses a CoreS3 head with a camera. For a custom build, check which controller the builder used and whether the firmware enables vision."],
] as const;

export function StackChan() {
  return (
    <BuildReference title="Which StackChan project fits your build?"
      headers={["Project and source", "Hardware and setup", "Try this first"]}
      rows={[
        ["Original Stack-chan", "M5StackChan CoreS3 is the default target. Select the matching profile for older controllers.", "Run a JavaScript MOD in the simulator before installing it.", "https://github.com/stack-chan/stack-chan"],
        ["M5Stack StackChan", "K151 robot with CoreS3 head", "Start with the factory voice assistant and test wake-up.", "https://github.com/m5stack/StackChan"],
        ["StackChan-BSP", "K151 body and CoreS3 controller", "Test touch and servo movement before adding speech.", "https://github.com/m5stack/StackChan-BSP"],
        ["Dotty", "CoreS3 and servo kit, Dotty firmware fork and a separate host", "Set up the XiaoZhi voice server and connect a local coding agent.", "https://github.com/BrettKinny/dotty-stackchan"],
      ]} items={stackQuestions}>
      <p>See the <a href="https://docs.m5stack.com/en/StackChan">M5Stack setup and troubleshooting guide</a> for activation and microphone tests.</p>
      <p>Check the <a href="/products/m5stack-stackchan">K151 hardware specifications</a>, try the <a href="/lessons/stackchan">StackChan face display lesson</a> or open the <a href="/flash/apps/stack-chan">Stack-chan firmware installer guide</a>.</p>
    </BuildReference>
  );
}
