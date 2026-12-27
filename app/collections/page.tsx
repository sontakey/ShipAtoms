import { CardGrid, SectionHeading } from "@/components/LibraryKit";
import { PageHero } from "@/components/PageKit";
import { products } from "@/lib/bench";
import { exhibits } from "@/lib/showcases";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { hubs } from "@/lib/filters";
export const metadata = pageInfo("/collections");
export default function Collections() {
  return (
    <>
      <Schema path={"/collections"} />
      <div className="wrap unified">
        <a href="/catalog">Unified catalog</a>
        <PageHero
          art="featured-collections"
          summary="Start with a device, then follow its firmware, examples and community builds."
        >
          Device collections
        </PageHero>
        <CardGrid
          eagerCount={3}
          items={hubs.map((h) => ({
            href: "/collections/" + h.slug,
            title: h.name,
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
