import { IterxGuide } from "@/components/IterxGuide";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/products/iterx-a1");
export default function Page() {
  return (
    <IterxGuide
      slug="iterx-a1"
      sections={[
        [
          "cut",
          "How the A1 makes a trace",
          <>
            <p>
              Start with copper bonded to an insulating board. A
              computer-controlled cutter clears narrow gaps around each
              electrical path. The copper left behind carries current. IterxAI
              calls the A1 a printer, but the process removes material without
              ink or chemical etching.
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
            The enclosure measures 250 mm wide by 339 mm deep by 300 mm high.
            These are outside dimensions. Confirm usable board area, cutter
            limits and dust collection requirements separately. The front
            touchscreen shows job progress and axis coordinates. Preview the
            toolpath, secure the blank and follow the machine instructions for
            containment and cleanup.
          </p>,
        ],
        [
          "fab",
          "Mill locally or order from a fab?",
          <>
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
            <details className="supplement">
              <summary>Preorder pricing</summary>
              <p>
                IterxAI lists a Super Early Bird price of US$539 outside
                mainland China and CNY 3,599 in mainland China. Check freight,
                taxes and consumables separately.
              </p>
            </details>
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
