import { PageHero } from "@/components/PageKit";
import { sceneFor } from "@/lib/sceneFor";
import { Scene } from "@/components/Scene";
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
        <a href="/showcase">Hardware studio · 11 devices</a>
        <div className="uLinks">
          {exhibits.map((e) => (
            <a key={e.slug} href={"/products/" + e.slug}>
              {e.name} · Studio
            </a>
          ))}
        </div>
        {hubs.map((h) => (
          <section className="scene-collection" key={h.slug}>
            <Scene art={sceneFor(h.slug)} />
            <h2>
              <a href={"/collections/" + h.slug}>{h.name}</a>
            </h2>
            <p>{h.summary}</p>
          </section>
        ))}
      </div>
    </>
  );
}
