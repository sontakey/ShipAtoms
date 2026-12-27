import { items, labels, related } from "@/lib/unified";
import { keys, hubs, match, types, type Item } from "@/lib/filters";
import { platforms } from "@/lib/platforms";
export function Groups({ rows }: { rows: Item[] }) {
  return (
    <>
      {(["hardware", "project", "software", "research"] as const).map((k) => {
        const list = rows.filter((x) => x.type.includes(k));
        return list.length ? (
          <div key={k}>
            <h3>
              {types[k]} ({list.length})
            </h3>
            <div className="uLinks">
              {list.map((r) => (
                <a key={r.href} href={r.href}>
                  {r.name}
                </a>
              ))}
            </div>
          </div>
        ) : null;
      })}
    </>
  );
}
export function Connections({ href }: { href: string }) {
  const x = items.find((r) => r.href === href)!;
  return (
    <section className="wrap unified">
      <h2 id="explore-catalog">Explore the catalog</h2>
      <div className="uLinks">
        {x.topic.includes("microduck") && (
          <a href="/microduck">Microduck playground</a>
        )}
        {hubs
          .filter((h) => match(x, h.filter))
          .map((h) => (
            <a key={h.slug} href={"/collections/" + h.slug}>
              {h.name} collection
            </a>
          ))}
        {platforms
          .filter((p) => x.brand.includes(p.slug))
          .map((p) => (
            <a key={p.slug} href={"/platforms/" + p.slug}>
              {p.name} guide
            </a>
          ))}
        {keys.flatMap((k) =>
          x[k].map((v) => (
            <a key={k + v} href={"/catalog?" + k + "=" + v}>
              {labels[k][v]}
            </a>
          )),
        )}
      </div>
      <Groups rows={related(href)} />
    </section>
  );
}
