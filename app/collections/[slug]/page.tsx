import { Family } from "@/app/microduck/Play";
import "@/app/microduck/duck.css";
import { Scene } from "@/components/Scene";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { Groups } from "@/components/Connections";
import { items } from "@/lib/unified";
import { hubs, match, query } from "@/lib/filters";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return hubs.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  return pageInfo("/collections/" + (await params).slug);
}
export default async function Collection({ params }: Props) {
  const { slug } = await params,
    h = hubs.find((x) => x.slug === slug)!;
  const rows = items.filter((x) => match(x, h.filter));
  return (
    <>
      <Schema path={"/collections/" + slug} />
      <div className="wrap unified">
        <a href="/collections">All collections</a>{" "}
        {slug === "microduck" && (
          <a href="/microduck"> · Play with Microduck in 3D</a>
        )}
        <h1>
          <Scene
            eager
            variant="banner"
            art={slug === "microduck" ? "abstract" : "collections"}
          >
            {h.name}
          </Scene>
        </h1>
        <p>{h.summary}</p>
        <h2>Where to start</h2>
        <p>{h.guide}</p>
        <div className="uLinks">
          <a href={"/catalog?" + query(h.filter)}>
            Explore all {rows.length} in the catalog
          </a>
        </div>
        {slug === "microduck" && (
          <div className="mdHub">
            <Family />
          </div>
        )}
        <Groups rows={rows} />
      </div>
    </>
  );
}
