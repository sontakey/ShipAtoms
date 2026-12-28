import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import { VoxelField, type Block } from "@/components/VoxelField";
import { FilterSelect, facetCounts } from "@/components/Filters";
import { match, type Item, type Key, type State } from "@/lib/filters";
import "./atlas.css";

type Node = {
  kind: number;
  id: string;
  name: string;
  x: number;
  y: number;
  count: number;
  href: string;
};
function compactLabel(n: Node) {
  if (n.kind === 1) return n.name.split("/").at(-1);
  if (n.kind === 2)
    return n.name
      .replace(/^Espressif |^Ai-Thinker /, "")
      .replace(/-WROOM-32E$/, "");
  return (
    (
      {
        "e-ink-displays-desk-gadgets-smart-home": "Displays & home",
        "wireless-mesh-lora-rf-security-tools": "Mesh & radio",
        "ai-voice-assistants": "Voice AI",
        "printers-firmware": "3D printing",
      } as Record<string, string>
    )[n.id] || n.name
  );
}
function sculpture(
  nodes: Node[],
  scale: number,
  angle: number,
  active: string,
) {
  const blocks: Block[] = [];
  for (const { x, y, kind, id, count } of nodes) {
    const u = (x - 50) * 0.12,
      v = (y - 50) * 0.08;
    const a = u / Math.sqrt(2) + v * Math.sqrt(1.5),
      b = -u / Math.sqrt(2) + v * Math.sqrt(1.5);
    const size =
      scale *
      (kind === 0 ? 0.205 : kind === 1 ? 0.19 : 0.225) *
      (active === id ? 1.12 : 1);
    function cube(i: number, h: number, j: number, c: string, k = 1) {
      const dx = (i * Math.cos(angle) - j * Math.sin(angle)) * size,
        dz = (i * Math.sin(angle) + j * Math.cos(angle)) * size;
      blocks.push([a + dx, h * size, b + dz, size * k, c, a, b]);
    }
    if (kind === 0) {
      const height = Math.min(6, Math.ceil(Math.log2(count + 1) * 0.65));
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++) {
          if (Math.abs(i * j) === 4) continue;
          const top = Math.max(1, height - Math.abs(i) - Math.abs(j));
          for (let h = 0; h < top; h++)
            cube(
              i,
              h - 1,
              j,
              h === top - 1
                ? h > 2
                  ? "#f4ffce"
                  : "#abedc8"
                : h
                  ? "#56b995"
                  : "#258668",
              0.96,
            );
        }
    } else if (kind === 1) {
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) cube(i, -0.55, j, "#89c4b0");
      cube(0, 1, 0, id === active ? "#ff985d" : "#effbdf", 1.94);
      cube(0, 2.35, 0, "#fca36c", 0.76);
    } else {
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          cube(i, -0.65, j, "#598b96");
          if (i || j) cube(i, 0.35, j, "#a7dedf");
        }
      cube(0, 1, 0, "#246663", 1.25);
    }
  }
  return blocks;
}
export default function Atlas({
  rows,
  items,
  labels,
  state,
  filter,
}: {
  rows: Item[];
  items: Item[];
  labels: Record<Key, Record<string, string>>;
  state: State;
  filter: (s: State) => void;
}) {
  const [compact, small] = useState(false),
    [sector, turn] = useState(0),
    [page, flip] = useState(0),
    [selected, pick] = useState(""),
    [angle, orbit] = useState(0),
    [pause, stop] = useState(false);
  useEffect(() => {
    const media = matchMedia("(max-width:700px)");
    const sync = () => small(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const projects = rows.filter((x) => x.type.includes("project"));
  const devices = new Map(
    items
      .filter((x) => x.href.startsWith("/products/"))
      .map((x) => [x.href.slice(10), x]),
  );
  const groups = new Map<string, Item[]>();
  for (const p of projects) {
    const key = state.topic || p.topic[0];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(p);
  }
  const width = compact ? 3 : 5,
    limit = compact ? 3 : 7;
  const sorted = [...groups].sort((a, b) => b[1].length - a[1].length);
  const sectors = Math.ceil(groups.size / width) || 1,
    offset = (sector % sectors) * width;
  const clusters = sorted.slice(offset, offset + width);
  // Interleave the clusters so smaller categories remain visible beside large ones.
  const deck = clusters
    .flatMap(([, list]) => list.map((p, i) => ({ p, i })))
    .sort((a, b) => a.i - b.i)
    .map((x) => x.p);
  const pages = Math.ceil(deck.length / limit) || 1,
    start = (page % pages) * limit;
  const sample = deck.slice(start, start + limit);
  const focused =
    sample.find((p) => p.href === selected) ||
    sample.find((p) => p.device.length) ||
    sample[0];
  const boards = [
    ...new Set([
      ...(state.device ? [state.device] : []),
      ...sample.map((p) => p.device[0]),
      ...(focused?.device || []),
      ...sample.flatMap((p) => p.device),
    ]),
  ]
    .filter((d) => devices.has(d))
    .slice(0, width);
  const nodes: Node[] = [],
    edges: { a: Node; b: Node; lit: boolean }[] = [];
  function row(kind: number, entries: [string, string, number, string][]) {
    return entries.map(([id, name, count, href], i) => {
      const node = {
        id,
        name,
        kind,
        count,
        href,
        x:
          50 +
          (i - (entries.length - 1) / 2) *
            Math.min(100 / entries.length, compact ? 32 : 22),
        y: (boards.length ? [16, 48, 80] : [26, 67])[kind] + (i % 2 ? 2 : -2),
      };
      nodes.push(node);
      return node;
    });
  }
  const roots = row(
    0,
    clusters.map(([t, g]) => [
      t,
      labels.topic[t] || t,
      g.length,
      "/catalog?topic=" + encodeURIComponent(t) + "#atlas",
    ]),
  );
  const middle = row(
    1,
    sample.map((p) => [p.href, p.name, 0, p.href]),
  );
  const bottom = row(
    2,
    boards.map((d) => [
      d,
      labels.device[d] || devices.get(d)!.name,
      0,
      devices.get(d)!.href,
    ]),
  );
  sample.forEach((p, i) => {
    for (const a of [
      ...roots.filter((n) => p.topic.includes(n.id)),
      ...bottom.filter((n) => p.device.includes(n.id)),
    ])
      edges.push({ a, b: middle[i], lit: p === focused });
  });
  const active = focused?.href || "";
  const signature = JSON.stringify(nodes);
  const blocks = useMemo(
    () => sculpture(JSON.parse(signature), compact ? 1.32 : 1, angle, active),
    [signature, compact, angle, active],
  );
  if (!projects.length) return null;
  function narrow(k: "device" | "topic", value: string) {
    turn(0);
    flip(0);
    pick("");
    filter({ ...state, [k]: value });
  }
  function facet(k: "device" | "topic") {
    const primary = new Set(
      items.filter((p) => p.type.includes("project")).map((p) => p.topic[0]),
    );
    // Smart-home projects retain their original primary category.
    primary.add("ai-smart-home");
    const counts = facetCounts(
      items.filter((p) => p.type.includes("project") && match(p, state, k)),
      (p) => (k === "topic" ? p.topic.filter((t) => primary.has(t)) : p.device),
    );
    return (
      <FilterSelect
        value={state[k] || ""}
        label={k === "topic" ? "Map category" : "Map device"}
        placeholder={k === "topic" ? "All categories" : "All devices"}
        options={Object.fromEntries(
          Object.entries(labels[k])
            .filter(([id]) => counts[id] || state[k] === id)
            .sort((a, b) => a[1].localeCompare(b[1])),
        )}
        counts={counts}
        onSelect={(v) => narrow(k, v)}
      />
    );
  }
  return (
    <section id="atlas" aria-label="Project map">
      <div className="atlasHeading">
        <div>
          <h2>Project map</h2>
          <p>
            {projects.length.toLocaleString("en-US")} projects · {groups.size}{" "}
            {groups.size === 1 ? "category" : "categories"}
          </p>
        </div>
        {facet("topic")}
        {facet("device")}
      </div>
      <div className="atlasBody">
        <div>
          <div className="atlasTools">
            <span>Categories</span>
            <span>Projects</span>
            <span>Devices</span>
            <button
              aria-label="Rotate clusters left"
              onClick={() => orbit(angle - 0.55)}
            >
              Turn left
            </button>
            <button
              aria-label="Rotate clusters right"
              onClick={() => orbit(angle + 0.55)}
            >
              Turn right
            </button>
            <button onClick={() => stop(!pause)}>
              {pause ? "Play" : "Pause"}
            </button>
          </div>
          <div className="atlasPlot">
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {edges
                .sort((a, b) => Number(a.lit) - Number(b.lit))
                .map(({ a, b, lit }) => (
                  <path
                    key={a.id + b.id}
                    d={`M${a.x} ${a.y} C${a.x} ${(a.y + b.y) / 2} ${b.x} ${(a.y + b.y) / 2} ${b.x} ${b.y}`}
                    stroke={lit ? "var(--green)" : "#73b199"}
                    opacity={lit ? 1 : 0.48}
                    fill="none"
                    strokeWidth={lit ? 2.5 : 1.2}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
            </svg>
            {nodes.map((n) => (
              <i
                key={n.kind + n.id}
                className="atlasOrbit"
                style={{
                  left: n.x + "%",
                  top: n.y + "%",
                  width: (n.kind === 0 ? 15 : 11) + "%",
                }}
              />
            ))}
            <VoxelField blocks={blocks} paused={pause} />
            {nodes.map((n) => (
              <button
                className="atlasNode"
                key={n.kind + n.id}
                title={n.name}
                aria-label={
                  ["Filter category", "Select project", "Filter device"][
                    n.kind
                  ] +
                  " " +
                  n.name
                }
                aria-pressed={
                  n.kind === 1
                    ? n.id === active
                    : state[n.kind ? "device" : "topic"] === n.id
                }
                style={{
                  left: n.x + "%",
                  top: n.y + "%",
                  width: 100 / (n.kind === 1 ? limit : width) + "%",
                }}
                onClick={() =>
                  n.kind === 1
                    ? pick(n.id)
                    : narrow(n.kind ? "device" : "topic", n.id)
                }
              >
                <span>
                  <b>{compactLabel(n)}</b>
                  {n.count ? "" + n.count : ""}
                </span>
              </button>
            ))}
          </div>
          {sectors > 1 && (
            <div className="atlasPager">
              <button
                onClick={() => {
                  turn((sector + sectors - 1) % sectors);
                  flip(0);
                }}
              >
                Previous
              </button>
              Categories {offset + 1}–{offset + clusters.length} of{" "}
              {groups.size}
              <button
                onClick={() => {
                  turn(sector + 1);
                  flip(0);
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>
        <aside className="atlasKey">
          <div aria-live="polite" className="atlasPath">
            <small>Selected project</small>
            <h3>
              <Link prefetch={false} href={active}>
                {focused.name}
              </Link>
            </h3>
            <p>{focused.summary}</p>
            <a href={roots.find((n) => focused.topic.includes(n.id))!.href}>
              {labels.topic[state.topic || focused.topic[0]]}
            </a>
            <details>
              <summary>
                {focused.device.length
                  ? focused.device.length + " related devices"
                  : "No linked device"}
              </summary>
              {focused.device.map(
                (d) =>
                  devices.has(d) && (
                    <a key={d} href={devices.get(d)!.href}>
                      {labels.device[d]}
                    </a>
                  ),
              )}
            </details>
          </div>
          <small>Projects in view</small>
          <ul>
            {middle.map((n) => (
              <li key={n.kind + n.id}>
                <Link prefetch={false} href={n.href}>
                  {n.name}
                </Link>
                <button
                  aria-pressed={active === n.id}
                  onClick={() => pick(n.id)}
                  aria-label={"Locate " + n.name}
                >
                  Locate
                </button>
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <div className="atlasPager">
              <button onClick={() => flip((page + pages - 1) % pages)}>
                Previous
              </button>
              {(page % pages) + 1} / {pages}
              <button onClick={() => flip(page + 1)}>Next</button>
            </div>
          )}
          <details>
            <summary>Category and device links</summary>
            {[...roots, ...bottom].map((n) => (
              <a key={n.kind + n.id} href={n.href}>
                {n.name}
              </a>
            ))}
          </details>
        </aside>
      </div>
    </section>
  );
}
