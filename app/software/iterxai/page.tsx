import { IterxGuide } from "@/components/IterxGuide";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/software/iterxai");
export default function Page() {
  return (
    <IterxGuide
      slug="iterxai"
      sections={[
        [
          "workflow",
          "From a brief to a working device",
          <>
            <p>
              IterxAI combines a circuit editor, a programming environment and a
              board layout tool. It suits a maker who can describe what a device
              should do and wants to see how the parts connect before soldering.
            </p>
            <ol>
              <li>
                Describe the inputs, outputs, power source and size limit.
                Review the proposed architecture, a diagram of which modules
                handle each job.
              </li>
              <li>
                Check the bill of materials against the exact boards you can
                obtain. Compare the supply voltage, connector orientation and
                pin names before wiring.
              </li>
              <li>
                Generate the firmware and run a simulation. Repeat the same test
                on wired modules to catch real timing, power and connector
                problems.
              </li>
              <li>
                Replace the jumper wires with a carrier board. Inspect the
                routed traces and fabrication files, then check the case around
                the assembled parts.
              </li>
            </ol>
          </>,
        ],
        [
          "tradeoffs",
          "Finished modules or individual parts?",
          <>
            <p>
              A display breakout may already contain the controller, connector
              and supporting resistors. A beginner can concentrate on the
              signals between boards while keeping a proven circuit intact. If a
              module fails, a socket can make replacement easy.
            </p>
            <p>
              Stacked boards add height. Buying a connector and regulator on
              every module can also raise the unit cost. A custom circuit using
              individual chips can fit a narrower case and share a power supply,
              but you must design and validate that supply, lay out smaller
              footprints and arrange assembly. Price both versions at the
              quantity you expect to build.
            </p>
          </>,
        ],
        [
          "modules",
          "What goes on the carrier?",
          <>
            <p>
              Ask for a desk display that shows a counter and resets when you
              press a button. Shenzhen-based IterxAI drafts a module diagram, a
              bill of materials (BOM) and the wiring. Start with finished
              modules so the development board already handles USB and the
              display breakout already holds its controller.
            </p>
            <p>
              The carrier is the printed circuit board (PCB) that replaces
              jumper wires with copper. Specify the header spacing, which way
              the screen faces and where the USB plug enters the enclosure. A
              pin diagram leaves all three decisions open.
            </p>
          </>,
        ],
        [
          "simulate",
          "Check one change at a time",
          <>
            <p>
              The app generates code for ESP32, Arduino and STM32 projects. In
              live simulation, hold the button down and watch for a single
              reset. Change the input pin and check both the wiring diagram and
              firmware definition.
            </p>
            <p>
              For a quick browser experiment, start with Wokwi in the{" "}
              <a href="/tools/esp32-simulator">ESP32 simulator guide</a>.
              IterxAI makes sense when the same layout will drive a board and
              enclosure. Confirm model support first. Measure power draw and try
              the real cable before freezing the layout.
            </p>
          </>,
        ],
        [
          "export",
          "Choose the output",
          <p>
            Review the autorouter’s copper paths and run design rule checks
            (DRC) for clearances. For milling, computer-aided manufacturing
            (CAM) converts the layout to toolpaths such as G-code. For a
            factory, inspect the Gerber layers and drill files or the JLCPCB
            package. Check the enclosure against the tallest header and leave
            room to unplug the cable.
          </p>,
        ],
        [
          "install",
          "Desktop requirements",
          <p>
            The free v0.3.1 download runs on Windows 10 or later and macOS 12 or
            later on Apple Silicon. No Intel Mac or Linux desktop build is
            listed. AI features draw on an account quota.
          </p>,
        ],
        [
          "background",
          "Who makes IterxAI?",
          <p>
            IterxAI says the team came through Innox at Shenzhen X-Institute.
            Its <a href="https://www.iterx.ai/en">homepage</a> credits Ciyuan
            Kaiwu with winning the Hardware Interaction track of the TRAE AI
            Creativity Competition on August 21, 2026, for its AI hardware
            design system.
          </p>,
        ],
      ]}
      sources={[
        ["About IterxAI and Innox", "https://www.iterx.ai/en/about"],
        ["IterxAI platform and location", "https://www.iterx.ai/en"],
        ["Desktop workflow", "https://www.iterx.ai/en/products/ai-ide"],
        [
          "Module design approach",
          "https://www.iterx.ai/en/blog/what-is-vibe-hardware",
        ],
        ["Downloads and release notes", "https://www.iterx.ai/en/download"],
        ["Exports and account limits", "https://www.iterx.ai/llms-full.txt"],
      ]}
    />
  );
}
