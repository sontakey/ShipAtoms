import Link from "next/link";
import { useState, useEffect, useMemo, useRef, useLayoutEffect } from "react";
import { VoxelField } from "@/components/VoxelField";
import { FilterSelect, facetCounts } from "@/components/Filters";
import { match, type Item, type Key, type State } from "@/lib/filters";
import "./atlas.css";

import { ActionButton, ResourcePhoto } from "@/components/ShellKit";
import { MediaCredit } from "@/components/MediaCredit";
import { landscape, type Landmark as Node } from "./Landscape";
// Keep the exact catalog text and expose preferred breaks at owner,
// model and module boundaries. Long compound names get extra word breaks.
function FullName({ name }: { name: string }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    function align() {
      // At a wrap the line break itself separates the two groups. Keep the
      // separator in copied text without painting a dangling hyphen.
      const markers = Array.from(el.querySelectorAll("i"));
      const wrapped = markers.map((m) => {
        const previous = m.parentElement?.previousElementSibling;
        return (
          previous &&
          previous.getBoundingClientRect().bottom <
            m.getBoundingClientRect().top + 2
        );
      });
      markers.forEach(
        (m, i) => (m.style.visibility = wrapped[i] ? "hidden" : "visible"),
      );
    }
    const observer = new ResizeObserver(align);
    observer.observe(el);
    align();
    return () => observer.disconnect();
  }, [name]);
  const parts = name.split(
    /(?<=\/|_|\s)|(?=-WROOM|-N\d|-(?:ESP32|STM32|Arduino))/i,
  );
  return (
    <b ref={ref}>
      {parts
        .flatMap((part) => (part.length > 18 ? part.split(/(?=-)/) : [part]))
        .map((part, i) => (
          <span
            key={i}
            className={
              part.includes("-") && !part.endsWith(" ")
                ? "modelGroup"
                : undefined
            }
          >
            {part.startsWith("-") ? (
              <>
                <i>-</i>
                {part.slice(1)}
              </>
            ) : (
              part
            )}
            <wbr />
          </span>
        ))}
    </b>
  );
}
function MapFilter(
  props: React.ComponentProps<typeof FilterSelect> & {
    options: Record<string, string>;
  },
) {
  return (
    <label className="atlasFilter">
      <span aria-hidden="true">
        {props.options[props.value] || props.placeholder}
      </span>
      <FilterSelect {...props} />
    </label>
  );
}

// Reserve each island's projected silhouette and its measured caption.
// Pack downwards only where the horizontal ranges actually overlap.
function useTerrain(nodes: Node[], compact: boolean, active: string) {
  const ref = useRef<HTMLDivElement>(null);
  const [metrics, set] = useState({ width: 0, labels: [] as number[][] });
  const key = JSON.stringify(nodes.map((n) => n.id));
  useLayoutEffect(() => {
    const plot = ref.current;
    if (!plot) return;
    const labels = Array.from(
      plot.querySelectorAll<HTMLElement>(".atlasNode>span"),
    );
    function measure() {
      const next = {
        width: plot!.clientWidth,
        labels: labels.map((e) => [e.offsetWidth, e.offsetHeight]),
      };
      set((prev) =>
        JSON.stringify(next) === JSON.stringify(prev) ? prev : next,
      );
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(plot);
    labels.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [key, compact]);
  const w = metrics.width || (compact ? 350 : 820);
  const boxes: {
    x: number;
    y: number;
    width: number;
    height: number;
    offset: number;
  }[] = [];
  const occupied: { x: number; r: number; end: number }[] = [];
  for (const [i, n] of nodes.entries()) {
    const [width, height] = metrics.labels[i] || [w * 0.2, 44];
    const x = (w * n.x) / 100;
    const scale = compact ? 1.66 : 1;
    const r = Math.max(width / 2, w * scale * (n.kind === 0 ? 0.104 : 0.074));
    // Include the tallest antenna and the full vertical float at the top edge.
    const top = w * scale * (n.kind === 0 ? 0.125 : 0.077);
    // Share the projected front edge between the caption and the path mask.
    const front =
      n.kind === 0
        ? 0.091
        : n.kind === 2
          ? 0.05
          : n.id === active
            ? 0.059
            : 0.044;
    const offset = w * scale * front + 8;
    let center = top + (n.y * w) / 100 + 6;
    for (const other of occupied)
      if (Math.abs(other.x - x) < other.r + r + 7)
        center = Math.max(center, other.end + top + 13);
    const y = center + offset;
    boxes.push({ x: x - width / 2, y, width, height, offset });
    occupied.push({ x, r, end: y + height });
    n.y = center;
  }
  const height = Math.max(1, ...occupied.map((o) => o.end)) + 14;
  nodes.forEach((n) => (n.y = (n.y / height) * 100));
  return { ref, height, w, boxes };
}
function Pager({
  page,
  count,
  onChange,
  label,
}: {
  page: number;
  count: number;
  onChange: (v: number) => void;
  label: string;
}) {
  if (count <= 1) return null;
  return (
    <div className="mapPager">
      <ActionButton
        aria-label={"Previous " + label}
        onClick={() => onChange((page + count - 1) % count)}
      >
        ‹
      </ActionButton>
      <span>
        {page + 1} / {count}
      </span>
      <ActionButton
        aria-label={"Next " + label}
        onClick={() => onChange((page + 1) % count)}
      >
        ›
      </ActionButton>
    </div>
  );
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
  const [expanded, setExpanded] = useState(false);
  const [compact, small] = useState(false),
    [sector, turn] = useState(0),
    [page, flip] = useState(0),
    [selected, pick] = useState(""),
    [sub, setSub] = useState(""),
    [pause, stop] = useState(false);
  useEffect(() => {
    const openTarget = () => {
      if (location.hash === "#atlas") setExpanded(true);
    };
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, []);
  useEffect(() => {
    const media = matchMedia("(max-width:700px)");
    const sync = () => small(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const matching = rows.filter((x) => x.type.includes("project"));
  const subtopics = facetCounts(matching, (p) =>
    p.topic.filter((t) => t !== state.topic),
  );
  const detail = state.topic && subtopics[sub] ? sub : "";
  const projects = matching.filter((p) => !detail || p.topic.includes(detail));
  useEffect(() => {
    turn(0);
    flip(0);
    pick("");
    setSub("");
  }, [state]);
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
  const width = compact ? 3 : 4,
    limit = compact ? 3 : 4;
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
    .slice(0, compact ? 2 : 3);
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
        x: compact
          ? entries.length === 3
            ? [50, 24, 76][i]
            : entries.length === 2
              ? [25, 75][i]
              : 50
          : entries.length === 4
            ? [16, 38.5, 61.5, 84][i]
            : entries.length === 3
              ? [20, 50, 80][i]
              : entries.length === 2
                ? [31, 69][i]
                : 50,
        y:
          entries.length === 1 && kind === 0
            ? 0
            : compact
              ? (kind === 0
                  ? [0, 6, 14]
                  : kind === 1
                    ? [34, 60, 66]
                    : [83, 94])[i]
              : (kind === 0
                  ? [11, 0, 4, 14]
                  : kind === 1
                    ? [42, 29, 35, 46]
                    : [63, 55, 66])[i],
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
  const terrain = useTerrain(nodes, compact, active);
  const signature = JSON.stringify(nodes);
  const blocks = useMemo(
    () => landscape(JSON.parse(signature), compact, active),
    [signature, compact, active],
  );
  if (!projects.length) return null;
  const collapsible =
    compact && state.type === "project" && Boolean(state.chip || state.device || state.topic);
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
    primary.add("ai-drones-rovers");
    primary.add("ai-lab-instruments");
    primary.add("ai-underwater-robots");
    primary.add("ai-precision-agriculture");
    primary.add("ai-audio-dsp");
    primary.add("ai-3d-printing");
    primary.add("open-biosignal-ai");
    primary.add("ai-eink-gadgets");
    const counts = facetCounts(
      items.filter((p) => p.type.includes("project") && match(p, state, k)),
      (p) => (k === "topic" ? p.topic.filter((t) => primary.has(t)) : p.device),
    );
    return (
      <MapFilter
        value={state[k] || ""}
        label={k === "topic" ? "Map category" : "Map device"}
        placeholder={k === "topic" ? "All categories" : "All devices"}
        options={Object.fromEntries(
          Object.entries(labels[k])
            .filter(([id]) => counts[id] || state[k] === id)
            .sort((a, b) => a[1].localeCompare(b[1])),
        )}

        onSelect={(v) => narrow(k, v)}
      />
    );
  }
  const drilled = !!(state.topic || state.device);
  const options = Object.fromEntries(
    Object.keys(subtopics)
      .filter((t) => labels.topic[t] && subtopics[t] < matching.length)
      .sort((a, b) => subtopics[b] - subtopics[a])
      .map((t) => [t, labels.topic[t]]),
  );
  const map = (
    <section id="atlas" hidden={collapsible && !expanded} aria-label="Project map">
      <div className="atlasHeading">
        <div>
          <small>INTERACTIVE ATLAS</small>
          <h2>Project map</h2>
        </div>
        <div className="mapFilters" data-drilled={drilled}>
          {facet("topic")}
          {facet("device")}
        </div>
      </div>
      {drilled && (
        <div className="mapDrill">
          <ActionButton
            onClick={() => filter({ ...state, topic: "", device: "" })}
          >
            ← Overview
          </ActionButton>
          {state.topic && Object.keys(options).length > 0 && (
            <MapFilter
              label="Explore subtopics"
              value={detail}
              placeholder="All subtopics"
              options={options}

              onSelect={(v) => {
                setSub(v);
                flip(0);
                pick("");
              }}
            />
          )}
          <strong>
            {projects.length} {projects.length === 1 ? "project" : "projects"}
          </strong>
        </div>
      )}
      <div className="atlasBody">
        <div className="mapWorld">
          <div className="mapTop">
            <span>{drilled ? "Related builds" : "Explore islands"}</span>
            <Pager
              label="categories"
              page={sector % sectors}
              count={sectors}
              onChange={(v) => {
                turn(v);
                flip(0);
                pick("");
              }}
            />
            <ActionButton
              className="mapPause"
              aria-label={pause ? "Resume motion" : "Pause motion"}
              onClick={() => stop(!pause)}
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 14 14"
              >
                <path
                  fill="currentColor"
                  d={pause ? "M3 1L13 7 3 13Z" : "M3 2h3v10H3zM8 2h3v10H8z"}
                />
              </svg>
            </ActionButton>
          </div>
          <div
            className="atlasPlot"
            ref={terrain.ref}
            style={{ height: terrain.height }}
          >
            <svg
              className="mapPaths"
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <defs>
                <mask
                  id="atlas-clearance"
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width="100"
                  height="100"
                >
                  <rect width="100" height="100" fill="white" />
                  {terrain.boxes.map((box, i) => (
                    <rect
                      key={i}
                      x={((box.x - 10) * 100) / terrain.w}
                      y={((box.y - 10) * 100) / terrain.height}
                      width={((box.width + 20) * 100) / terrain.w}
                      height={((box.height + 20) * 100) / terrain.height}
                      rx="1"
                      fill="black"
                    />
                  ))}
                </mask>
              </defs>
              <g mask="url(#atlas-clearance)">
                {edges
                  .sort((a, b) => Number(a.lit) - Number(b.lit))
                  .map(({ a, b, lit }) => (
                    <path
                      key={a.kind + a.id + b.id}
                      d={`M${a.x} ${a.y} C${a.x} ${(a.y + b.y) / 2} ${b.x} ${(a.y + b.y) / 2} ${b.x} ${b.y}`}
                      stroke={lit ? "var(--green)" : "var(--stream)"}
                      opacity={lit ? 0.84 : 0.42}
                      fill="none"
                      strokeWidth={lit ? 2 : 1.1}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
              </g>
            </svg>
            {nodes.map((n) => (
              <div
                aria-hidden="true"
                key={n.kind + n.id}
                className={
                  "atoll type" + n.kind + (n.id === active ? " chosen" : "")
                }
                style={{ left: n.x + "%", top: n.y + "%" }}
              >
                <i />
                <i />
                <i />
              </div>
            ))}
            <VoxelField blocks={blocks} paused={pause} />
            {nodes.map((n, index) => {
              const list = [roots, middle, bottom][n.kind];

              return (
                <button
                  type="button"
                  key={n.kind + n.id}
                  className={"atlasNode type" + n.kind}
                  title={n.name}
                  aria-label={
                    ["Explore category", "Select project", "Explore device"][
                      n.kind
                    ] +
                    " " +
                    n.name +
                    (n.count ? ", " + n.count + " projects" : "")
                  }
                  aria-pressed={
                    n.kind === 1
                      ? active === n.id
                      : state[n.kind ? "device" : "topic"] === n.id
                  }
                  style={{
                    left: n.x + "%",
                    top: n.y + "%",
                    width:
                      (compact
                        ? list.length === 1 || (list.length === 3 && n.x === 50)
                          ? 74
                          : 45
                        : list.length === 3
                          ? 28
                          : list.length === 4
                            ? 21
                            : 40) + "%",
                  }}
                  onClick={() =>
                    n.kind === 1
                      ? pick(n.id)
                      : narrow(n.kind ? "device" : "topic", n.id)
                  }
                >
                  <span
                    style={{
                      top: `calc(50% + ${terrain.boxes[index].offset}px)`,
                    }}
                  >
                    <FullName name={n.name} />
                    {n.count > 0 && <small>{n.count} builds</small>}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mapBottom">
            <span>
              {drilled
                ? "Projects"
                : projects.length.toLocaleString("en-US") + " projects"}
            </span>
            <Pager
              label="projects"
              page={page % pages}
              count={pages}
              onChange={(v) => {
                flip(v);
                pick("");
              }}
            />
          </div>
        </div>
        <aside className="atlasKey">
          <div className="atlasPath" aria-live="polite">
            {focused.image && (
              <div className="mapPhoto">
                <ResourcePhoto src={focused.image} />
                <MediaCredit src={focused.image} href={active} />
              </div>
            )}
            <small>PROJECT SPOTLIGHT</small>
            <h3>
              <Link prefetch={false} href={active}>
                <FullName name={focused.name} />
              </Link>
            </h3>
            <p>{focused.summary}</p>
            <Link prefetch={false} className="mapLearn" href={active}>
              Explore project →
            </Link>
          </div>
          {focused.device.length > 0 && (
            <details>
              <summary>Related devices ({focused.device.length})</summary>
              {focused.device.map(
                (d) =>
                  devices.has(d) && (
                    <a key={d} href={devices.get(d)!.href}>
                      {labels.device[d]}
                    </a>
                  ),
              )}
            </details>
          )}
          <details>
            <summary>Map links</summary>
            {[roots, middle, bottom].map(
              (group, k) =>
                group.length > 0 && (
                  <div key={k}>
                    <small>{["Categories", "Projects", "Devices"][k]}</small>
                    <ul>
                      {group.map((n) => (
                        <li key={n.id}>
                          <a href={n.href}>{n.name}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ),
            )}
          </details>
        </aside>
      </div>
    </section>
  );
  if (!collapsible) return map;
  return (
    <>
      <ActionButton
        className="atlas-toggle"
        aria-expanded={expanded}
        aria-controls="atlas"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "Hide" : "Show"} project map
      </ActionButton>
      {map}
    </>
  );
}
