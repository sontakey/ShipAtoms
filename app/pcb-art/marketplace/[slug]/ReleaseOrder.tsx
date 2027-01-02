import { ActionLink } from "@/components/ShellKit";
import { PcbIcon } from "@/components/PcbIcon";
import { designFor, money } from "@/lib/checkout/catalog";
import { orderDestination } from "@/lib/pcb-art-studio/fabricators";
import { originalZip } from "@/lib/pcb-art-studio/originals";
import type { Print } from "@/lib/pcb-art-studio/prints";

// DIY handoff for releases without a studio plate: the checked ZIP and an
// ENIG estimate. Server-rendered, no worker or KiCad download.
export default function ReleaseOrder({ work }: { work: Print }) {
  const design = designFor(work.item.slug);
  const quote = orderDestination("JLCPCB");
  return (
    <div className="pcbPanel">
      <h2>Order from a fab</h2>
      <p>
        Upload the ZIP to any fab that makes 0.127 mm lines. Choose 1.6 mm
        FR-4, {work.mask.toLowerCase()} mask and ENIG gold.
      </p>
      {design && (
        <p>
          DIY estimate: {money(design.fabFiveCents)} for 5 boards with ENIG at
          JLCPCB, checked January 2, 2027. Shipping and taxes are extra.
        </p>
      )}
      <div className="lead-actions">
        <ActionLink primary href={originalZip(work.item)} download>
          Download Gerbers <PcbIcon name="download" size={16} />
        </ActionLink>
        {quote && (
          <ActionLink href={quote} rel="noopener" target="_blank">
            Open JLCPCB quote <PcbIcon name="external" size={16} />
          </ActionLink>
        )}
      </div>
    </div>
  );
}
