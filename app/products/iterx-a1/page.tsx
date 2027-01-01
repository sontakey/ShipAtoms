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
              IterxAI calls the A1 a PCB printer. It uses computer numerical
              control (CNC) to guide a rotating cutter over a copper-clad blank.
              It suits short runs where you want to change a connector or try a
              layout without waiting for shipping.
            </p>
            <Specs
              rows={[
                [
                  "Process",
                  "Mechanical copper removal without chemical etching",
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
              The cutter clears narrow gaps around each electrical path. Copper
              left between the gaps carries current. A shallow cut can leave a
              bridge that shorts two paths together, so inspect the gaps before
              soldering.
            </p>
            <p>
              For a double-sided prototype, a fixture turns the board 180
              degrees automatically. That helps align the two faces. It does not
              establish an electrical connection between them. Plan how to join
              layers and check continuity with power disconnected.
            </p>
          </>,
        ],
        [
          "bench",
          "Before the first cut",
          <p>
            The outside dimensions do not tell you how large a blank will fit.
            Confirm the usable area and cutter limits before drawing the
            outline. Milling produces copper chips and dust. Secure the blank,
            check the toolpath, use the enclosure and follow the manufacturer’s
            protection and cleanup instructions. Wait for moving parts to stop
            before opening the machine. In a classroom, put a trained adult in
            charge of setup and cleanup.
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
                  "Cut a blank locally and try the connector fit.",
                  "Upload the layer and drill files, review the preview and wait for delivery.",
                ],
                [
                  "Two-sided boards",
                  "Align both faces and plan each connection through the board.",
                  "Specify plated holes and check the factory’s drill limits.",
                ],
                [
                  "Cost",
                  "Count machine time, cutters, blanks, failed cuts and cleanup.",
                  "Compare the delivered batch price, including freight and taxes.",
                ],
                [
                  "Best fit",
                  "A quick change to a simple carrier.",
                  "Repeatable boards with a protective coating and printed labels.",
                ],
              ]}
            />
            <p>
              For a one-off connector check, compare the A1 with a Bantam,
              Carvera or LPKF mill you can access. Ask how each setup registers
              the second side, which cutters you need and how long a failed cut
              takes to repeat. Include copper blanks, bit wear and operator time
              in the cost.
            </p>
            <p>
              The A1 workflow stops at a bare prototype. It does not apply
              solder mask, the protective coating over copper, or silkscreen,
              the printed labels. For those finishes, plated holes, more than
              two layers or matching copies, compare a JLCPCB quote including
              shipping. Inspect the{" "}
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
              Preorder only. IterxAI has not published inventory or
              certifications. Confirm the documentation your lab requires before
              planning access.
            </p>
            <p>
              IterxAI lists its Super Early Bird preorder at{" "}
              <strong>US$539</strong> outside mainland China and{" "}
              <strong>CNY 3,599</strong> in mainland China. Full payment is due
              at checkout. Import duties and taxes are excluded.
            </p>
            <p>
              The manufacturer estimates shipment in three to six months for
              mainland China and within twelve months of purchase elsewhere.
              Allow extra time for delivery. These estimates do not guarantee a
              board will be ready for a scheduled lab session.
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
