import { cardMedia } from "@/lib/cardMedia";
import { SectionNav } from "./PageKit";
import { CardGrid, SectionHeading } from "@/components/LibraryKit";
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
            <SectionHeading meta={list.length}>{types[k]}</SectionHeading>
            <CardGrid
              compact
              items={list.map((r) => ({
                href: r.href,
                title: r.name,
                image: r.image || undefined,
              }))}
            />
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
      <SectionHeading id="explore-catalog">Explore the catalog</SectionHeading>
      <SectionNav label="Related collections">
        {x.topic.includes("physical-ai") && (
          <a href="/physical-ai">Physical AI build guide</a>
        )}
        {x.topic.includes("pcb") && (
          <a className="btn" href="/pcb-tools">
            PCB viewers and converters
          </a>
        )}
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
              <img
                className="hardware-thumb"
                src={cardMedia("/platforms/" + p.slug)}
                alt=""
                width="52"
                height="38"
                loading="lazy"
              />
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
      </SectionNav>
      <Groups rows={related(href)} />
    </section>
  );
}
