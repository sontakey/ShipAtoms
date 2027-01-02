import { Breadcrumb, DetailIntro, SectionNav } from "@/components/PageKit";
import { ActionLink } from "@/components/ShellKit";
import { Schema } from "@/components/Schema";
import { PcbIcon } from "@/components/PcbIcon";
import { base, pageInfo } from "@/lib";
import {
  marketPath,
  badgePath,
  originalImage,
  features,
  listed,
  originator,
  originalPath,
  originalTitle,
} from "@/lib/pcb-art-studio/originals";
import { printFor, printSchema } from "@/lib/pcb-art-studio/prints";
import { studioPath } from "@/lib/pcb-art-studio/share";
import { artTemplates } from "@/lib/pcb-art-studio/templates";
import Gallery from "./Gallery";
import { checkoutEnabled } from "@/lib/checkout/flags";
import Bundles from "@/app/pcb-art/checkout/Bundles";
import "./marketplace.css";
import "@/app/pcb-art/checkout/checkout.css";

export const metadata = pageInfo(marketPath);
function SeasonalDrop() {
  const [lead, left, right] = features;
  return (
    <section className="artDrop" aria-labelledby="new-year">
      <div className="artDropCopy">
        <div className="artByline">
          Lunar New Year · <time dateTime="2027-02-06">Feb 6, 2027</time>
        </div>
        <h2 id="new-year">
          Year of the
          <br />{" "}
          {(artTemplates.find((t) => t.id === lead.slug)?.name ?? lead.name).replace(/ 20\d\d$/, "")}
        </h2>
        <p>Add a name in gold or white ink and a note on the back.</p>
        <div className="artDropLinks">
          <ActionLink primary href={originalPath(lead)}>
            View card <PcbIcon name="arrow" size={16} />
          </ActionLink>
          <ActionLink href={marketPath + "#zodiac"}>
            See the set <PcbIcon name="down" size={16} />
          </ActionLink>
        </div>
      </div>
      <div className="artDropStage">
        {[left, right, lead].map((item) => (
          <a
            key={item.slug}
            href={originalPath(item)}
            aria-label={"Explore " + item.name}
          >
            <img
              alt={printFor(item).alt}
              width="630"
              height="880"
              src={originalImage(item, "card")}
              srcSet={printFor(item).srcSet}
              sizes="(max-width: 700px) 38vw, 21vw"
              fetchPriority={item === lead ? "high" : "auto"}
              decoding="async"
            />
          </a>
        ))}
      </div>
    </section>
  );
}
export default function MarketplacePage() {
  const collection = {
    "@type": "ItemList",
    itemListElement: listed.map((item) => ({
      name: originalTitle(item),
      url: base + originalPath(item),
    })),
  };
  return (
    <div className="wrap artMarket artLibrary">
      <Schema
        path={marketPath}
        objects={[
          collection,
          ...listed.map((item) => printSchema(item, base)),
        ]}
      />
      <Breadcrumb parent={[studioPath, "PCB Art Studio"]}>
        Marketplace
      </Breadcrumb>
      <DetailIntro
        context={<div className="artByline">{originator}</div>}
        title="PCB Art Marketplace"
        media={
          <ActionLink primary href={studioPath}>
            Design your own <PcbIcon name="arrow" />
          </ActionLink>
        }
      />
      <SeasonalDrop />
      <Gallery works={listed.map(printFor)} />
      {checkoutEnabled ? (
        <Bundles />
      ) : (
        <p className="soonNote">
          Direct checkout opening soon. For now, download the Gerbers and order
          from a fab.
        </p>
      )}
      <section className="artEvents">
        <img
          src="/pcb-art/cards/conference-badge-medium.webp"
          width="640"
          height="500"
          loading="lazy"
          alt="Luna circuit board badge with a lanyard slot"
        />
        <div>
          <div className="artByline">Custom boards</div>
          <h2>Badges for your event</h2>
          <p>Need 25+ boards for an event or team? We quote custom runs.</p>
          <ActionLink href={badgePath}>
            Request a quote <PcbIcon name="arrow" size={17} />
          </ActionLink>
        </div>
      </section>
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
        <a href={badgePath}>Event badges</a>
        <a href="/guides/pcb-art">PCB art guide</a>
        <a href="/tools/pcb-art">Image converter</a>
      </SectionNav>
    </div>
  );
}
