import { tinymlLinks } from "@/lib/tinyml-links";
import { fabPlaneHardware } from "@/components/FabPlaneGuide";
import { CardPreview } from "./ReadingKit";
import { SectionNav } from "./PageKit";
import { CardGrid, SectionHeading, type Destination } from "@/components/LibraryKit";
import { items, labels, related } from "@/lib/unified";
import { keys, hubs, match, query, types, type Item } from "@/lib/filters";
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
  const haystack = "/projects/seemoo-lab--openhaystack";
  const tinyGo = "/projects/hybridgroup--go-haystack";
  if (href === haystack)
    add("reading", "Related firmware", {
      href: tinyGo,
      title: "go-haystack",
      description: "Compare TinyGo beacon targets including ESP32-C3 and ESP32-S3.",
    });
  if (href === tinyGo || ["/products/seeed-studio-xiao-nrf52840-sense", "/products/adafruit-feather-nrf52840-express"].includes(href))
    add("reading", "Bluetooth research", {
      href: haystack,
      title: "OpenHaystack",
      description: "Study encrypted location reports and rotating keys. The bundled nRF52840 firmware targets the chip. Board compatibility needs separate verification.",
    });
  if (["/projects/mediacutlet--pocket-tank", "/projects/openai--openai-live-esp32"].includes(href))
    add("device", "Same device · Waveshare AMOLED 1.8", {
      href: "/flash/collections/app-pixels",
      title: "App Pixels firmware collection",
      image: "/flash/amoled18.webp",
    });
  if (href === "/projects/onehumanbeing--esp32-iphone-agent") {
    add("reading", "Build guide", {
      href: "/guides/esp32-iphone-agent",
      title: "ESP32 iPhone Agent guide",
      description: "How the board sees the iPhone over AirPlay, the parts list and a step-by-step setup.",
    });
    add("device", "Board used in this build", {
      href: "/products/seeed-studio-xiao-esp32s3",
      title: "Seeed Studio XIAO ESP32S3",
    });
    add("device", "Board used in this build", {
      href: "/flash/xiao-esp32s3",
      title: "XIAO ESP32S3 browser flasher",
    });
  }
  if (href === "/products/seeed-studio-xiao-esp32s3" || href === "/flash/xiao-esp32s3")
    add("reading", "Featured build", {
      href: "/guides/esp32-iphone-agent",
      title: "ESP32 iPhone Agent guide",
      description: "Let an AI control a stock iPhone with this board.",
    });
  if (href === "/projects/wled--wled" || href === "/research/analogcoder")
    add("reading", "Related reading", {
      href: "/tools/ohm-law-calculator",
      title: "Ohm’s law calculator",
      description: "Check voltage drop and resistor dissipation.",
    });
  const fabSlug = href.replace("/projects/", "");
  if (href.startsWith("/projects/") && Object.hasOwn(fabPlaneHardware, fabSlug)) {
    add("hardware", "Related hardware", fabPlaneHardware[fabSlug]);
    add("reading", "Related reading", {
      href: "/software/fabplane--fabdesk",
      title: "fabPlane AI PCB design agent",
      description: "See how the desktop app, design server and parts CLI fit together.",
    });
  }
  for (const [slug, device] of Object.entries(fabPlaneHardware)) {
    if (href === device.href && href.startsWith("/products/")) {
      add("reading", "Related reading", {
        href: "/projects/" + slug,
        title: slug === "fabplane--open-stream-pad" ? "Open Stream Pad" : "PS1 Memory Card USB",
        description: device.description,
      });
    }
  }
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

const paths = [
  ["device", "Same device"],
  ["chip", "Same chip"],
  ["topic", "Same topic"],
] as const;

// Count each catalog project once per filter, including the current project.
const projects = items.filter((row) => row.type.includes("project"));
const projectFilters = paths.map(([key, heading]) => {
  const counts = new Map<string, number>();
  for (const row of projects)
    for (const value of new Set(row[key]))
      counts.set(value, (counts.get(value) ?? 0) + 1);
  return { key, heading, counts };
});

export function ProjectPaths({ href }: { href: string }) {
  const row = byPath.get(href);
  if (!row) return null;
  const links = projectFilters.flatMap(({ key, heading, counts }) => {
    const value = row[key].find((id) => labels[key][id] && (counts.get(id) ?? 0) > 1);
    if (!value) return [];
    return [
      <a key={key} href={"/catalog?" + query({ type: "project", [key]: value })}>
        <small>{heading}</small>
        <strong>
          {labels[key][value].split(/(?<=[_-])/).map((part, index) => (
            <span key={index}>{index > 0 && <wbr />}{part}</span>
          ))}
        </strong>
        <span>{counts.get(value)} projects <span aria-hidden="true">→</span></span>
      </a>,
    ];
  });
  if (!links.length) return null;
  return (
    <section>
      <SectionHeading>Find your next project</SectionHeading>
      <div className="project-paths">{links}</div>
    </section>
  );
}
