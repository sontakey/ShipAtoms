import { tinymlLinks } from "@/lib/tinyml-links";
import { ActionLink, HardwareThumb } from "@/components/ShellKit";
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
export function Connections({
  href,
  embedded,
}: {
  href: string;
  embedded?: boolean;
}) {
  const x = items.find((r) => r.href === href)!;
  const collections = hubs.filter((h) => match(x, h.filter));
  const groups = new Map<string, Item[]>();
  const linked = related(href);
  const hardware = linked.filter((row) => row.type.includes("hardware"));
  for (const row of linked) {
    if (hardware.includes(row)) continue;
    const device = row.device.find((d) => x.device.includes(d));
    const chip = row.chip.find((c) => x.chip.includes(c));
    const collection = collections.find((h) => match(row, h.filter));
    const heading = device
      ? "Same device · " + labels.device[device]
      : chip
        ? "Same chip · " + labels.chip[chip]
        : collection
          ? "Same collection · " + collection.name
          : "More references";
    const group = groups.get(heading) ?? [];
    group.push(row);
    groups.set(heading, group);
  }
  return (
    <section className={embedded ? "unified" : "wrap unified"}>
      <SectionHeading id="explore-catalog">Explore the catalog</SectionHeading>
      <SectionNav label="Related collections">
        {tinymlLinks.has(href) && (
          <a href="/collections/tinyml-sensors">
            TinyML for Audio &amp; Sensors
          </a>
        )}
        {x.topic.includes("physical-ai") && (
          <a href="/physical-ai">Physical AI build guide</a>
        )}
        {x.topic.includes("pcb") && (
          <ActionLink href="/pcb-tools">PCB viewers and converters</ActionLink>
        )}
        {x.topic.includes("microduck") && (
          <a href="/microduck">Microduck playground</a>
        )}
        {collections.map((h) => (
          <a key={h.slug} href={"/collections/" + h.slug}>
            {h.name} collection
          </a>
        ))}
        {platforms
          .filter((p) => x.brand.includes(p.slug))
          .map((p) => (
            <a key={p.slug} href={"/platforms/" + p.slug}>
              <HardwareThumb src={cardMedia("/platforms/" + p.slug)} />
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
      {hardware.length > 0 && (
        <>
          <SectionHeading meta={hardware.length}>
            Related hardware
          </SectionHeading>
          <CardGrid
            compact
            items={hardware.map((r) => ({
              href: r.href,
              title: r.name,
              image: r.image || undefined,
            }))}
          />
        </>
      )}
      {[...groups].map(([title, rows]) => (
        <details className="supplement" key={title}>
          <summary>
            {title} ({rows.length})
          </summary>
          <CardGrid
            compact
            items={rows.map((r) => ({
              href: r.href,
              title: r.name,
              image: r.image || undefined,
              meta: types[r.type[0] as keyof typeof types],
            }))}
          />
        </details>
      ))}
    </section>
  );
}
