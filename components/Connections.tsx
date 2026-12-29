import { tinymlLinks } from "@/lib/tinyml-links";
import { CardPreview } from "./ReadingKit";
import { SectionNav } from "./PageKit";
import { CardGrid, SectionHeading, type Destination } from "@/components/LibraryKit";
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
              items={list.slice(0, 12).map((r) => ({
                href: r.href,
                title: r.name,
                image: r.image || undefined,
              }))}
            />
            {list.length > 12 && (
              <details className="supplement">
                <summary>More {types[k].toLowerCase()} ({list.length - 12})</summary>
                <ul className="compact-links">
                  {list.slice(12).map(r => <li key={r.href}><a href={r.href}>{r.name}</a></li>)}
                </ul>
              </details>
            )}
          </div>
        ) : null;
      })}
    </>
  );
}
const byPath = new Map(items.map((item) => [item.href, item]));

export function Connections({
  href,
  embedded,
  builds,
  hardware = [],
  references = [],
  children,
}: {
  href: string;
  embedded?: boolean;
  builds?: Destination[];
  hardware?: Destination[];
  references?: Destination[];
  children?: React.ReactNode;
}) {
  const x = byPath.get(href)!;
  const collections = hubs.filter((h) => match(x, h.filter));
  // Group order is independent of the order returned by the catalog.
  const groups = {
    device: new Map<string, Destination[]>(),
    chip: new Map<string, Destination[]>(),
    collection: new Map<string, Destination[]>(),
    hardware: new Map<string, Destination[]>(),
    other: new Map<string, Destination[]>(),
    research: new Map<string, Destination[]>(),
    reading: new Map<string, Destination[]>(),
  };
  const seen = new Set([href]);
  const add = (
    kind: keyof typeof groups,
    heading: string,
    item: Destination,
  ) => {
    if (seen.has(item.href)) return;
    seen.add(item.href);
    const group = groups[kind].get(heading) ?? [];
    group.push(item);
    groups[kind].set(heading, group);
  };
  if (["/projects/mediacutlet--pocket-tank", "/projects/openai--openai-live-esp32"].includes(href))
    add("device", "Same device · Waveshare AMOLED 1.8", {
      href: "/flash/collections/app-pixels",
      title: "App Pixels firmware collection",
      image: "/flash/amoled18.webp",
    });
  for (const item of hardware) add("hardware", "Related hardware", item);
  for (const item of references) {
    if (item.href.startsWith("/research/"))
      add("research", "Related research", item);
    else add("reading", "Related reading", item);
  }
  // Keep the source review's reason and ranking when the catalog also links a build.
  const candidates: Destination[] = [
    ...(builds ?? []),
    ...related(href).map((row) => ({
      href: row.href,
      title: row.name,
      image: row.image || undefined,
      meta: types[row.type[0] as keyof typeof types],
    })),
  ];
  for (const item of candidates) {
    const row = byPath.get(item.href);
    const device = row?.device.find((d) => x.device.includes(d));
    const chip = row?.chip.find((c) => x.chip.includes(c));
    const collection = row && collections.find((h) => match(row, h.filter));
    if (row?.type.includes("hardware"))
      add("hardware", "Related hardware", item);
    else if (device)
      add("device", "Same device · " + labels.device[device], item);
    else if (chip) add("chip", "Same chip · " + labels.chip[chip], item);
    else if (collection)
      add("collection", "Same collection · " + collection.name, item);
    else add("other", "More references", item);
  }
  return (
    <section
      className={(embedded ? "" : "wrap ") + "unified connections"}
      id={builds ? "similar" : undefined}
    >
      <SectionHeading id="explore-catalog">
        {builds ? "Related" : "Explore the catalog"}
      </SectionHeading>
      {builds && <h3>Explore the catalog</h3>}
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
          <a href="/pcb-tools">PCB viewers and converters</a>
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
              {p.name} guide
            </a>
          ))}
        {keys.flatMap((k) =>
          x[k].slice(0, 8).map((v) => (
            <a key={k + v} href={"/catalog?" + k + "=" + v}>
              {labels[k][v]}
            </a>
          )),
        )}
      </SectionNav>
      {Object.values(groups).flatMap((group) =>
        [...group].map(([title, rows]) => {
          // Preserve the old ReadingLinks section and heading fragments.
          const id =
            group === groups.hardware && hardware.length
              ? "devices"
              : group === groups.reading
                ? "related"
                : undefined;
          return (
            <div key={title} className="connection-group" id={id}>
              <h3 id={id && id + "-title"}>
                {title} <small>({rows.length})</small>
              </h3>
              <CardPreview compact="summary" items={rows.slice(0, 6)} />
              {rows.length > 6 && (
                <details className="supplement">
                  <summary>More from this group ({rows.length - 6})</summary>
                  <ul className="compact-links">{rows.slice(6).map((r) => (
                    <li key={r.href}>
                      <a href={r.href}>{r.title}</a>
                    </li>
                  ))}</ul>
                </details>
              )}
            </div>
          );
        }),
      )}
      {hardware.length > 0 && (
        <a href="/software">Browse software and firmware</a>
      )}
      {children}
    </section>
  );
}
