import { notFound } from "next/navigation";
import { Breadcrumb, DetailIntro, SectionNav } from "@/components/PageKit";
import { Specs } from "@/components/LibraryKit";
import { PcbIcon } from "@/components/PcbIcon";
import { Schema } from "@/components/Schema";
import { ActionLink } from "@/components/ShellKit";
import { base, pageInfo } from "@/lib";
import {
  listed,
  originalPath,
  zodiacSet,
  findListed,
  marketPath,
  originator,
  remixPath,
} from "@/lib/pcb-art-studio/originals";
import { checkoutEnabled } from "@/lib/checkout/flags";
import { EDITION_SIZE, designFor } from "@/lib/checkout/catalog";
import BuyPanel from "@/app/pcb-art/checkout/BuyPanel";
import { printFor, printSchema } from "@/lib/pcb-art-studio/prints";
import Viewer from "./Viewer";
import Order from "./Order";
import "@/app/tools/pcb-art-studio/studio.css";
import "../marketplace.css";
import "@/app/pcb-art/checkout/checkout.css";

export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return listed.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const item = findListed((await params).slug);
  if (!item) notFound();
  return pageInfo(originalPath(item));
}

export default async function OriginalPage({ params }: Props) {
  const item = findListed((await params).slug);
  if (!item) notFound();
  const work = printFor(item);
  const direct = checkoutEnabled && !!designFor(item.slug)?.sellable;
  const seriesIndex = zodiacSet.findIndex((slot) => slot.item === item);
  const next =
    (seriesIndex >= 0 &&
      zodiacSet[(seriesIndex + 1) % zodiacSet.length].item) ||
    listed[(listed.indexOf(item) + 1) % listed.length];
  return (
    <div className="wrap artMarket artDetail">
      <Schema path={originalPath(item)} objects={[printSchema(item, base)]} />
      <Breadcrumb parent={[marketPath, "PCB Art Marketplace"]}>
        {item.name}
      </Breadcrumb>
      <DetailIntro
        context={
          <div className="artByline">
            {originator}
            {item.zodiac && (
              <span> · Card {String(seriesIndex + 1).padStart(2, "0")}</span>
            )}
          </div>
        }
        title={
          <>
            {item.name}
            {item.edition && (
              <>
                {" "}
                <span>{item.edition}</span>
              </>
            )}
          </>
        }
        summary={item.summary}
        media={<Viewer work={work} />}
      >
        <div className="lead-actions">
          <ActionLink primary href={direct ? "#buy" : "#make"}>
            Order this board <PcbIcon name="down" size={16} />
          </ActionLink>
          {!item.render && (
            <ActionLink href={remixPath(item)}>
              Personalize <PcbIcon name="arrow" size={16} />
            </ActionLink>
          )}
        </div>
        <p className="artSpec">{work.label}</p>
        {direct ? (
          <div className="artEdition">
            <span className="artEditionBadge">Edition of {EDITION_SIZE}</span>
            <small>Numbered edition certificate included.</small>
          </div>
        ) : (
          <div className="artEdition">
            <span className="artEditionBadge">Numbered edition</span>
            <span aria-label="Sample edition number">07 / 100</span>
            <small>Example only. Add your own number on the back.</small>
          </div>
        )}
        {item.archive?.mask === "Blue" && work.mask !== "Blue" && (
          <p className="artColor">
            Blue shown. The 3D preview and order settings use matte black.
          </p>
        )}
      </DetailIntro>
      <div className="artBuild">
        <section className="artFacts">
          <h2>What’s on it</h2>
          <Specs
            rows={[
              ["Format", work.format],
              ["Dimensions", work.w + " × " + work.h + " mm"],
              ["Solder mask", work.mask],
              ["Surface finish", work.finish],
              ["Silkscreen", work.silk],
              ["Copper layers", "2 · 1 oz each"],
              ...(item.render ? [["Outline", item.render.shape] as [string, string]] : []),
              ["Personalize", work.slots],
              ["Thickness", work.thickness + " mm FR-4"],
              [
                "Design rules",
                item.archive || item.render
                  ? "KiCad DRC · 0 errors"
                  : "Checked for your fab before download",
              ],
            ]}
          />
          {item.code && <p>Printed series code · {item.code}</p>}
          {item.render ? (
            <p>
              Download the original KiCad Gerbers below. This design has no
              studio remix yet.
            </p>
          ) : item.archive ? (
            <p>
              Download the original KiCad Gerbers here. The studio exports a
              remix on a 0.2 mm grid.
            </p>
          ) : (
            <p>
              The studio checks the layers and drill file against this board
              before export.
            </p>
          )}
          <a href="/guides/pcb-art">
            How PCB art works <PcbIcon name="arrow" size={16} />
          </a>
        </section>
        <div className="artOrderStack">
          {checkoutEnabled && (
            <div id="buy">
              <BuyPanel slug={item.slug} />
            </div>
          )}
          <Order work={work} />
        </div>
      </div>
      <SectionNav label="Browse original designs" wrap>
        <a href={marketPath}>All designs</a>
        {item.zodiac && <a href={marketPath + "#zodiac"}>Zodiac Card Set</a>}
        <a href={originalPath(next)}>
          Next · {next.name} <PcbIcon name="arrow" size={16} />
        </a>
      </SectionNav>
    </div>
  );
}
