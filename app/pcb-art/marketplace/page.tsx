import { Breadcrumb, DetailIntro, SectionNav } from "@/components/PageKit";
import { ActionLink } from "@/components/ShellKit";
import { Schema } from "@/components/Schema";
import { PcbIcon } from "@/components/PcbIcon";
import { base, pageInfo } from "@/lib";
import {
  marketPath,
  originals,
  originator,
  originalPath,
  originalTitle,
} from "@/lib/pcb-art-studio/originals";
import { printFor, printSchema } from "@/lib/pcb-art-studio/prints";
import { studioPath } from "@/lib/pcb-art-studio/share";
import Gallery from "./Gallery";
import "./marketplace.css";

export const metadata = pageInfo(marketPath);
export default function MarketplacePage() {
  const collection = {
    "@type": "ItemList",
    itemListElement: originals.map((item) => ({
      name: originalTitle(item),
      url: base + originalPath(item),
    })),
  };
  return (
    <div className="wrap artMarket">
      <Schema
        path={marketPath}
        objects={[
          collection,
          ...originals.map((item) => printSchema(item, base)),
        ]}
      />
      <Breadcrumb parent={[studioPath, "PCB Art Studio"]}>
        Marketplace
      </Breadcrumb>
      <DetailIntro
        context={<div className="artByline">{originator}</div>}
        title="PCB Art Marketplace"
        summary="Pick a board to remix or send to a fabricator."
        media={
          <ActionLink primary href={studioPath}>
            Design your own <PcbIcon name="arrow" />
          </ActionLink>
        }
      />
      <Gallery works={originals.map(printFor)} />
      <section className="artCreators" aria-labelledby="creators">
        <div>
          <div className="artByline">ShipAtoms Creator Program</div>
          <h2 id="creators">Creators: apply to sell</h2>
          <p>Send a board render and a link to your work.</p>
          <ActionLink href="mailto:hello@shipatoms.com?subject=PCB%20Art%20Marketplace%20Creator%20Application">
            Apply by email <PcbIcon name="external" />
          </ActionLink>
        </div>
        <dl>
          <div>
            <dt>Founding creators</dt>
            <dd>
              30% of Pro revenue
              <br />
              25% of traceable fab commission
            </dd>
          </div>
          <div>
            <dt>Community creators</dt>
            <dd>
              20% of Pro revenue
              <br />
              20% of traceable fab commission
            </dd>
          </div>
        </dl>
      </section>
      <SectionNav label="PCB art resources">
        <a href={studioPath}>PCB Art Studio</a>
        <a href="/guides/pcb-art">PCB art guide</a>
        <a href="/tools/pcb-art">Image converter</a>
      </SectionNav>
    </div>
  );
}
