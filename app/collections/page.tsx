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
        <h1>Device collections</h1>
        {hubs.map((h) => (
          <section key={h.slug}>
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
