import Link from "next/link";
import { useState, useEffect, useMemo, useRef, useLayoutEffect } from "react";
import { VoxelField } from "@/components/VoxelField";
import { FilterSelect, facetCounts } from "@/components/Filters";
import { match, type Item, type Key, type State } from "@/lib/filters";
import "./atlas.css";

import { ActionButton, ResourcePhoto } from "@/components/ShellKit";
import { MediaCredit } from "@/components/MediaCredit";
import { landscape, type Landmark as Node } from "./Landscape";
const short: Record<string, string> = {
  "ai-voice-assistants": "Voice AI",
  "e-ink-displays-desk-gadgets-smart-home": "Displays",
  "printers-firmware": "3D printing",
  "wireless-mesh-lora-rf-security-tools": "Mesh & radio",
  "espressif-esp32-devkitc-v4-wroom-32e": "DevKitC V4",
  "espressif-esp32-s3-devkitc-1-n8r8": "S3 DevKitC",
  "espressif-esp32-s3-box-3": "S3 BOX 3",
  "espressif-esp-eye": "ESP-EYE",
  "espressif-esp32-lyrat": "ESP32 LyraT",
  "ai-thinker-ai-thinker-esp32-cam": "ESP32 CAM",
};
// Each landmark owns a disjoint label lane. Use the full identifier in
// the accessible link list whenever a long token cannot fit the lane.
function caption(n: Node, index: number, compact: boolean) {
  const name =
    short[n.id] ||
    (n.kind === 1
      ? n.name.split("/").at(-1)!
      : n.name.replace(/^Espressif /, ""));
  const max = compact ? 12 : n.kind === 1 ? 15 : 20;
  if (name === "genesis-world") return "Genesis";
  if (name.length <= max) return name;
  if (n.kind === 1 && name.includes("-")) {
    const token = name.split("-").find((w) => w.length > 3 && w.length < max);
    if (token) return token;
  }
  const first = name.split(/,| & /)[0];
  if (first.length <= max) return first;
  const words = name.split(" ");
  if (
    words.length > 1 &&
    words.every((w) => w.length < max - 1) &&
    name.length < max * 1.65
  )
    return name;
  return ["Topic", "Build", "Device"][n.kind] + " " + (index + 1);
}
// Measure the actual font after layout, including after a resize or font swap.
// Keep complete words on a second line, or use an indexed key for a long ID.
function NodeCaption({
  node,
  index,
  compact,
}: {
  node: Node;
  index: number;
  compact: boolean;
}) {
  const label = caption(node, index, compact).replaceAll("-", "\u2011");
  const fallback = ["Topic", "Build", "Device"][node.kind] + " " + (index + 1);
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const lane = ref.current!;
    const text = lane.querySelector("b")!;
    function fit() {
      text.textContent = label;
      if (lane.scrollWidth > lane.clientWidth + 1) text.textContent = fallback;
    }
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(lane.parentElement!);
    document.fonts.addEventListener("loadingdone", fit);
    return () => {
      resize.disconnect();
      document.fonts.removeEventListener("loadingdone", fit);
    };
  }, [label, fallback]);
  return (
    <span ref={ref}>
      <b>{label}</b>
      {node.count > 0 && <small>{node.count} builds</small>}
    </span>
  );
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
  const [compact, small] = useState(false),
    [sector, turn] = useState(0),
    [page, flip] = useState(0),
    [selected, pick] = useState(""),
    [sub, setSub] = useState(""),
    [pause, stop] = useState(false);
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
  const width = 3,
    limit = compact ? 3 : 5;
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
            Math.min(100 / entries.length, compact ? 32 : 31),
        y:
          (boards.length ? [20, 49, 79] : [27, 68])[kind] +
          (kind === 1
            ? i % 2
              ? 4
              : -1
            : entries.length === 3 && i === 1
              ? -3
              : 1),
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
    () => landscape(JSON.parse(signature), compact, active),
    [signature, compact, active],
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
            .sort((a, b) => a[1].localeCompare(b[1]))
            .map(([id, name]) => [
              id,
              compact && state[k] === id ? short[id] || name : name,
            ]),
        )}
        counts={compact ? undefined : counts}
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
  return (
    <section id="atlas" aria-label="Project map">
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
            <FilterSelect
              label="Explore subtopics"
              value={detail}
              placeholder="All subtopics"
              options={options}
              counts={subtopics}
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
          <div className="atlasPlot">
            <svg
              className="mapPaths"
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {edges
                .sort((a, b) => Number(a.lit) - Number(b.lit))
                .map(({ a, b, lit }) => (
                  <path
                    key={a.kind + a.id + b.id}
                    d={`M${a.x} ${a.y} C${a.x} ${(a.y + b.y) / 2} ${b.x} ${(a.y + b.y) / 2} ${b.x} ${b.y}`}
                    stroke={lit ? "var(--green)" : "var(--stream)"}
                    strokeDasharray={lit ? "none" : "4 4"}
                    fill="none"
                    strokeWidth={lit ? 2 : 1.4}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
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
            {nodes.map((n) => {
              const list = [roots, middle, bottom][n.kind];
              const idx = list.indexOf(n);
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
                    width: Math.min(31, 100 / list.length - 1) + "%",
                  }}
                  onClick={() =>
                    n.kind === 1
                      ? pick(n.id)
                      : narrow(n.kind ? "device" : "topic", n.id)
                  }
                >
                  <NodeCaption node={n} index={idx} compact={compact} />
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
                {focused.name}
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
                      {group.map((n, i) => (
                        <li key={n.id}>
                          <a href={n.href}>
                            {["Topic", "Build", "Device"][k] +
                              " " +
                              (i + 1) +
                              " · "}
                            {n.name}
                          </a>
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
}
