import { notFound } from "next/navigation";
import { Breadcrumb, DetailIntro, SectionNav } from "@/components/PageKit";
import { Specs } from "@/components/LibraryKit";
import { PcbIcon } from "@/components/PcbIcon";
import { Schema } from "@/components/Schema";
import { ActionLink } from "@/components/ShellKit";
import { base, pageInfo } from "@/lib";
import {
  originals,
  originalPath,
  zodiacSet,
  findOriginal,
  marketPath,
  originator,
  remixPath,
} from "@/lib/pcb-art-studio/originals";
import { printFor, printSchema } from "@/lib/pcb-art-studio/prints";
import Viewer from "./Viewer";
import Order from "./Order";
import "@/app/tools/pcb-art-studio/studio.css";
import "../marketplace.css";

export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return originals.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const item = findOriginal((await params).slug);
  if (!item) notFound();
  return pageInfo(originalPath(item));
}

export default async function OriginalPage({ params }: Props) {
  const item = findOriginal((await params).slug);
  if (!item) notFound();
  const work = printFor(item);
  const seriesIndex = zodiacSet.findIndex((slot) => slot.item === item);
  const next =
    (seriesIndex >= 0 &&
      zodiacSet[(seriesIndex + 1) % zodiacSet.length].item) ||
    originals[(originals.indexOf(item) + 1) % originals.length];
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
          <ActionLink primary href="#make">
            Order this board <PcbIcon name="down" size={16} />
          </ActionLink>
          <ActionLink href={remixPath(item)}>
            Personalize <PcbIcon name="arrow" size={16} />
          </ActionLink>
        </div>
        <p className="artSpec">{work.label}</p>
        <div className="artEdition">
          <span className="artEditionBadge">Numbered edition</span>
          <span aria-label="Sample edition number">07 / 100</span>
          <small>Example only. Add your own number on the back.</small>
        </div>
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
              ["Personalize", work.slots],
              ["Thickness", work.thickness + " mm FR-4"],
              [
                "Design rules",
                item.archive
                  ? "KiCad DRC · 0 errors"
                  : "Checked for your fab before download",
              ],
            ]}
          />
          {item.code && <p>Printed series code · {item.code}</p>}
          {item.archive ? (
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
        <Order work={work} />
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
