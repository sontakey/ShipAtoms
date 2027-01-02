import { Specs } from "@/components/LibraryKit";
import { Table } from "@/components/Table";
import { IterxGuide } from "@/components/IterxGuide";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/products/iterx-a1");
export default function Page() {
  return (
    <IterxGuide
      slug="iterx-a1"
      sections={[
        [
          "specs",
          "A1 specifications",
          <>
            <p>
              IterxAI calls the A1 a PCB printer. It is a computer numerical
              control (CNC) mill that cuts copper-clad blanks, for short runs you
              want today.
            </p>
            <Specs
              rows={[
                [
                  "Process",
                  "Mills copper away, no chemical etching",
                ],
                [
                  "Board layers",
                  "One or two, with an automatic 180-degree flip fixture",
                ],
                ["Outside dimensions", "250 mm wide, 339 mm deep, 300 mm high"],
                ["Controls", "Color touchscreen and physical stop button"],
                [
                  "Toolpaths",
                  "CAM, NC and G-code from the IterxAI desktop app",
                ],
                ["Finishes", "No solder mask or printed silkscreen"],
                [
                  "Availability",
                  "Preorder. Inventory and certifications unpublished.",
                ],
              ]}
            />
          </>,
        ],
        [
          "cut",
          "How the A1 makes a trace",
          <>
            <p>
              The cutter clears a gap around each trace. A shallow cut can leave
              a copper bridge that shorts two traces, so inspect the gaps before
              you solder.
            </p>
            <p>
              A fixture flips two-sided blanks 180 degrees to align the faces,
              but doesn’t connect them. Plan how to join layers and check
              continuity with power disconnected.
            </p>
          </>,
        ],
        [
          "bench",
          "Before the first cut",
          <p>
            The outside size doesn’t give the largest blank, so confirm the
            usable area and cutter limits. Milling throws copper chips and
            dust. Secure the blank, check the toolpath, use the enclosure and
            follow IterxAI’s protection and cleanup steps. Wait for moving
            parts to stop before opening it. In a classroom, a trained adult
            runs setup and cleanup.
          </p>,
        ],
        [
          "fab",
          "Mill locally or order from a fab?",
          <>
            <Table
              stackOnMobile
              headers={[
                "Decision",
                "Desktop mill",
                "Board house such as JLCPCB",
              ]}
              rows={[
                [
                  "First revision",
                  "Cut a blank and test the connector fit.",
                  "Upload layer and drill files, check the preview, wait for delivery.",
                ],
                [
                  "Two-sided boards",
                  "Align both faces and plan each through-board connection.",
                  "Order plated holes and check the drill limits.",
                ],
                [
                  "Cost",
                  "Machine time, cutters, blanks, failed cuts and cleanup.",
                  "Delivered batch price with freight and taxes.",
                ],
                [
                  "Best fit",
                  "A quick change to a simple carrier.",
                  "Repeat boards with solder mask and labels.",
                ],
              ]}
            />
            <p>
              For a one-off connector check, compare any Bantam, Carvera or LPKF
              mill you can use. Ask how it aligns the second side, which cutters
              it needs and how long a failed cut takes. Count blanks, bit wear
              and operator time.
            </p>
            <p>
              The A1 makes bare boards, with no solder mask (the coating over
              copper) or silkscreen (labels). For those, plated holes, over two
              layers or matching copies, get a JLCPCB quote. Read the{" "}
              <a href="/guides/prototype-to-manufacturing">factory handoff</a>{" "}
              before ordering.
            </p>
          </>,
        ],
        [
          "status",
          "Availability and certification",
          <>
            <p>
              IterxAI hasn’t published inventory or certifications. Check what
              paperwork your lab needs.
            </p>
            <p>
              The Super Early Bird preorder is{" "}
              <strong>US$539</strong> outside mainland China and{" "}
              <strong>CNY 3,599</strong> inside it, paid in full at checkout.
              Import duties and taxes are extra.
            </p>
            <p>
              IterxAI estimates shipping in three to six months in mainland
              China and within twelve months elsewhere. Don’t plan a lab session
              around these dates.
            </p>
          </>,
        ],
      ]}
      sources={[
        [
          "A1 dimensions, controls and fixture",
          "https://www.iterx.ai/en/products/pcb-printer",
        ],
        [
          "A1 specifications, preorder terms and process limits",
          "https://www.iterx.ai/en/docs/pcb-printer",
        ],
      ]}
    />
  );
}
