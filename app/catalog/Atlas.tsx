import { useMemo, useState } from "react";
import { VoxelField, type Block } from "@/components/VoxelField";
import type { Item, Key } from "@/lib/filters";
import "./atlas.css";

function orbit(n: number, count: number) {
  const angle = (n * 2 * Math.PI) / count - 0.26;
  return [4.45 * Math.cos(angle), 2.58 * Math.sin(angle)];
}
function markers(count: number, active: number) {
  const blocks: Block[] = [];
  for (let i = -1; i < count; i++) {
    const [u, v] = i < 0 ? [0, 0] : orbit(i, count);
    const x = u / Math.sqrt(2) + v * Math.sqrt(1.5),
      z = -u / Math.sqrt(2) + v * Math.sqrt(1.5);
    const s = i < 0 ? 0.69 : 0.42;
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        blocks.push([
          x + a * s,
          -0.36,
          z + b * s,
          s * 0.96,
          (a + b) % 2 ? "#98ceb2" : "#bde7cb",
        ]);
      }
    if (i < 0) {
      for (let a = -1; a <= 1; a++)
        for (let h = 0; h < 2; h++)
          blocks.push([a * 0.64, 0.28 + h * 0.64, 0, 0.64, "#e3f3da"]);
      for (const a of [-1, 1])
        blocks.push([a * 0.53, 0.72, 0.37, 0.26, "#174a40"]);
      blocks.push([0, 1.47, 0, 0.38, "#ffa579"]);
    } else
      blocks.push([x, 0.12, z, 0.58, i === active ? "#ff9b65" : "#389875"]);
  }
  return blocks;
}
export default function Atlas({
  rows,
  items,
  labels,
  device,
}: {
  rows: Item[];
  items: Item[];
  labels: Record<Key, Record<string, string>>;
  device?: string;
}) {
  const [index, set] = useState(0),
    [selected, pick] = useState(0);
  const devices = new Map(
    items
      .filter((x) => x.href.startsWith("/products/"))
      .map((x) => [x.href.slice(10), x]),
  );
  const linked = rows.filter(
    (x) =>
      x.type.includes("project") &&
      x.device.some((d) => devices.has(d) && (!device || device === d)),
  );
  const pages = Math.ceil(linked.length / 6),
    page = index % pages;
  const group = linked.slice(page * 6, page * 6 + 6),
    active = selected % group.length;
  const blocks = useMemo(
    () => markers(group.length, active),
    [group.length, active],
  );
  if (!linked.length) return null;
  const project = group[active],
    board = devices.get(device || project.device.find((d) => devices.has(d))!)!;
  return (
    <section id="atlas" aria-label="Project map">
      <div className="atlasPlot">
        <svg viewBox="-6 -4 12 8" aria-hidden="true">
          <g stroke="currentColor" strokeWidth=".024" fill="none">
            {[1, 0.95, 0.56].map((k) => (
              <ellipse key={k} rx={4.45 * k} ry={2.58 * k} />
            ))}
            {group.map((x, i) => {
              const [u, v] = orbit(i, group.length);
              return (
                <path
                  key={x.href}
                  strokeWidth={active === i ? 0.065 : 0.022}
                  d={`M0 0L${u} ${v}`}
                />
              );
            })}
          </g>
        </svg>
        <VoxelField blocks={blocks} />
        {group.map((x, i) => {
          const [u, v] = orbit(i, group.length);
          return (
            <button
              key={x.href}
              tabIndex={-1}
              aria-hidden="true"
              data-active={active === i}
              onClick={() => pick(i)}
              style={{
                left: 50 + (u / 12) * 100 + "%",
                top: 50 + (v / 8) * 100 + "%",
              }}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="atlasKey">
        <h2>Project map</h2>
        <p>Pick a build to trace its topic and related hardware.</p>
        <ol>
          {group.map((x, i) => (
            <li key={x.href}>
              <button aria-pressed={active === i} onClick={() => pick(i)}>
                <span>0{i + 1}</span>
                {x.name}
              </button>
            </li>
          ))}
        </ol>
        <div aria-live="polite" className="atlasPath">
          {project.topic[0] && (
            <a
              href={
                "/catalog?topic=" +
                encodeURIComponent(project.topic[0]) +
                "#atlas"
              }
            >
              {labels.topic[project.topic[0]]}
            </a>
          )}
          <a href={project.href}>Project · {project.name}</a>
          <a href={board.href}>Related device · {board.name}</a>
        </div>
        {pages > 1 && (
          <div className="atlasPager">
            <button
              onClick={() => {
                set((page + pages - 1) % pages);
                pick(0);
              }}
            >
              Previous
            </button>
            <span>
              {page + 1} / {pages}
            </span>
            <button
              onClick={() => {
                set(page + 1);
                pick(0);
              }}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
