import { PillarBacklink } from "@/components/PillarBacklink";
import { CollectionHighlights } from "@/components/CollectionHighlights";
import artwork from "./collection-art.module.css";
import { collectionArt } from "./art";
import { Breadcrumb, PageHero } from "@/components/PageKit";
import { CardGrid, SectionHeading } from "@/components/LibraryKit";
import { products } from "@/lib/bench";
import { exhibits } from "@/lib/showcases";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { hubs } from "@/lib/filters";
const covers: Record<string, string> = {
  "ai-underwater-robots": "/card-media/marine-blueos.webp",
  "ai-precision-agriculture": "/card-media/crop-plantcv.webp",
  "ai-hardware": "/products/brilliant-labs-halo.webp",
  "ai-audio-dsp": "/card-media/audio-guitarpedalstm32.webp",
  "ai-3d-printing": "/card-media/print-forgetti.webp",
  "open-biosignal-ai": "/card-media/bio-max30003.webp",
  "ai-eink-gadgets": "/card-media/ink-inkypi.webp",
  "ai-lab-instruments": "/card-media/lab-scopy.webp",
  "ai-drones-rovers": "/card-media/air-x500.webp",
  "ai-smart-home": "/card-media/home-atom-echo.webp",
  "tinyml-sensors": "/card-media/tiny-nano-sense-rev2.webp",
  "edge-ai-vision": "/products/ai-thinker-ai-thinker-esp32-cam.webp",
  "local-ai-devices": "/products/raspberry-pi-zero-2-w.webp",
  "ai-smart-glasses": "/projects/basedhardware--openglass.webp",
  "ai-hardware-design": "/card-media/mesh2cad-demo.webp",
};
export const metadata = pageInfo("/collections");
export default function CollectionsWithGuide() {
  return (
    <>
      <Collections />
      <PillarBacklink path="/collections" />
    </>
  );
}

function Collections() {
  return (
    <>
      <Schema path={"/collections"} />
      <div className={"wrap unified illustrated " + artwork.directory}>
        <Breadcrumb parent={["/catalog", "Catalog"]}>Collections</Breadcrumb>
        <PageHero
          kinetic="lattice"
          art="featured-hero"
          summary="Pick a hardware experiment, explore the code and compare community builds."
        >
          Hardware collections
        </PageHero>
        <CollectionHighlights group="all" />
        <CardGrid
          eagerCount={4}
          items={hubs.map((h) => ({
            href: "/collections/" + h.slug,
            title: h.name,
            image: covers[h.slug],
            photoArt: collectionArt(h.slug),
            description: h.summary,
          }))}
        />
        <SectionHeading action={<a href="/showcase">Open studio</a>}>
          Hardware studio
        </SectionHeading>
        <CardGrid
          compact
          items={exhibits.map((e) => ({
            href: "/products/" + e.slug,
            title: e.name,
            meta: "Studio",
            image: products.find(p=>p.slug===e.slug)?.image.path,
          }))}
        />
      </div>
    </>
  );
}
