"use client";
import { MerchantLink } from "@/components/MerchantLink";
import { useIndex } from "@/components/useIndex";
import { ActionLink } from "@/components/ShellKit";
import { useBrowseState } from "./useBrowseState";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Avatar } from "./Avatar";
import { Icon } from "./Icon";
type Member = {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  field: string;
  org: boolean;
  location: string | null;
  website: string;
  works: { name: string; slug: string }[];
  peers: { id: string; repo: string; slug: string; why: string }[];
  keywords: string;
};
const Members = createContext<Member[] | undefined>(undefined);

export function AuthorBatch({
  start,
  children,
}: {
  start: number;
  children: React.ReactNode;
}) {
  const members = useContext(Members);
  const [expanded, expand] = useState(false);
  const batch = members?.slice(start, start + 24);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const details = ref.current?.closest("details");
    if (!details) return;
    const sync = () => expand(details.open);
    sync();
    details.addEventListener("toggle", sync);
    return () => details.removeEventListener("toggle", sync);
  }, []);
  return (
    <div ref={ref} className="registry">
      {expanded && batch
        ? batch.map((a) => (
            <div key={a.id}>
              <a href={"/authors/" + a.id} className="author-link">
                <Avatar name={a.name} url={a.avatar} lazy />
                <span>
                  <strong>{a.name}</strong>@{a.handle}
                </span>
              </a>
              <p>{a.bio}</p>
              {a.works.map((p) => (
                <a key={p.slug} href={"/projects/" + p.slug}>
                  {p.name}
                </a>
              ))}
            </div>
          ))
        : children}
    </div>
  );
}
const initial = { x: 0, y: 0, z: 1 };
const modes = ["All", "Organizations", "Individuals", "Multi-project"];
const colors = [
  "#77f58a",
  "#69d7ff",
  "#fdca6e",
  "#c6a0ff",
  "#62e6c5",
  "#ffa383",
  "#cbe566",
  "#e99fc8",
];
function layout(nodes: Member[], columns: number) {
  const fields = [...new Set(nodes.map((n) => n.field))].sort();
  const groups = fields.map((field, i) => {
    const members = nodes
      .filter((n) => n.field === field)
      .sort((a, b) => b.works.length - a.works.length);
    const x = 125 + (i % columns) * 250,
      y = 152 + Math.floor(i / columns) * 276;
    const points = members.map((n, k) => {
      const r = 99 * Math.sqrt(k / members.length),
        angle = k * 2.399963;
      return {
        ...n,
        x: Math.round(x + r * Math.cos(angle)),
        y: Math.round(y + r * Math.sin(angle)),
        index: i,
        search: [
          n.name,
          n.handle,
          n.bio,
          n.field,
          n.keywords,
          ...n.works.map((p) => p.name),
        ]
          .join(" ")
          .toLowerCase(),
      };
    });
    return { x, y, field, points };
  });
  const points = groups.flatMap((g) => g.points);
  return { groups, points, lookup: new Map(points.map((n) => [n.id, n])) };
}
export default function AuthorMap({
  children,
  ...props
}: {
  children: React.ReactNode;
  nodes: Member[];
  total: number;
  projects: number;
}) {
  const { data, status } = useIndex<Member[]>("authors");
  return (
    <Members.Provider value={data}>
      <MapView {...props} data={data} status={status} />
      {children}
    </Members.Provider>
  );
}

function MapView({
  data,
  status,
  nodes: sample,
  total,
  projects,
}: {
  data?: Member[];
  status: (active: boolean) => React.ReactNode;
  nodes: Member[];
  total: number;
  projects: number;
}) {
  const nodes = data || sample;
  const [columns, setColumns] = useState(4);
  const width = columns * 250,
    height = (276 * 8) / columns;
  useEffect(() => {
    const screen = window.matchMedia("(max-width: 640px)");
    const resize = () => {
      setColumns(screen.matches ? 2 : 4);
      move(initial);
    };
    resize();
    screen.addEventListener("change", resize);
    return () => screen.removeEventListener("change", resize);
  }, []);
  const { groups, points, lookup } = useMemo(
    () => layout(nodes, columns),
    [nodes, columns],
  );
  const [{ q: query, field, mode }, change, reset] = useBrowseState({
    q: "",
    field: "",
    mode: "All",
  });
  const [id, select] = useState("peng-zhihui"),
    [view, move] = useState(initial);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    start: typeof initial;
    moved: boolean;
  } | null>(null);
  const matches = useMemo(
    () =>
      points.filter(
        (n) =>
          (!field || field === n.field) &&
          (mode === "All" ||
            (mode === "Organizations"
              ? n.org
              : mode === "Individuals"
                ? !n.org
                : n.works.length > 1)) &&
          query
            .trim()
            .toLowerCase()
            .replace(/^@/, "")
            .split(/\s+/)
            .every((t) => n.search.includes(t)),
      ),
    [points, field, mode, query],
  );
  const visible = new Set(matches.map((n) => n.id));
  const active = matches.find((n) => n.id === id) || matches[0];
  const peers =
    active?.peers
      .map((p) => lookup.get(p.id)!)
      .filter((n) => n && visible.has(n.id)) || [];
  function focus(key: string) {
    const n = lookup.get(key);
    if (!n) return;
    select(key);
    move((v) => {
      const z = Math.max(1.6, v.z);
      return { x: width / 2 - z * n.x, y: height / 2 - z * n.y, z };
    });
  }
  function zoom(factor: number, x = width / 2, y = height / 2) {
    move((v) => {
      const z = Math.max(0.75, Math.min(6, v.z * factor));
      return { x: x - ((x - v.x) * z) / v.z, y: y - ((y - v.y) * z) / v.z, z };
    });
  }
  useEffect(() => {
    const el = svg.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        el.getScreenCTM()!.inverse(),
      );
      zoom(Math.exp(-e.deltaY * 0.002), pt.x, pt.y);
    };
    function hash() {
      const key = location.hash.replace(/^#owner-/, "");
      if (lookup.has(key)) {
        reset();
        select(key);
      }
    }
    hash();
    window.addEventListener("hashchange", hash);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", wheel);
      window.removeEventListener("hashchange", hash);
    };
  }, [lookup]);
  function resetAuthors() {
    reset();
    move(initial);
  }
  return (
    <div className="atlas">
      {status(Boolean(query || field || mode))}
      <FilterBar
        label="Find authors"
        count={!data && !query && !field && !mode ? total : matches.length}
        noun="authors"
        reset={resetAuthors}
        term={query}
        clearSearch={() => change({ q: "" })}
        search={
          <SearchField
            label="Search authors, projects or chips"
            value={query}
            onChange={(e) => {
              change({ q: e.target.value }, true);
              move(initial);
            }}
          />
        }
      >
        <FilterSelect
          label="Account type"
          value={mode}
          options={modes}
          onSelect={(v) => {
            change({ mode: v });
            move(initial);
          }}
        />
        <FilterSelect
          label="Field"
          value={field}
          placeholder="All fields"
          options={groups.map((g) => g.field)}
          onSelect={(v) => {
            change({ field: v });
            move(initial);
          }}
        />
      </FilterBar>
      <small>
        {!data && !query && !field && !mode
          ? projects
          : matches.reduce((n, a) => n + a.works.length, 0)}{" "}
        projects
      </small>
      <div className="mapGrid">
        <div className="chartArea">
          <div className="mapButtons">
            <button aria-label="Zoom out" onClick={() => zoom(0.8)}>
              −
            </button>
            <button aria-label="Zoom in" onClick={() => zoom(1.25)}>
              +
            </button>
            <button onClick={() => move(initial)}>Reset view</button>
          </div>
          <svg
            ref={svg}
            className="constellation"
            viewBox={"0 0 " + width + " " + height}
            aria-label="Author clusters. Use arrow keys to explore authors."
            role="group"
            onPointerDown={(e) => {
              if (e.button === 0)
                drag.current = {
                  x: e.clientX,
                  y: e.clientY,
                  start: view,
                  moved: false,
                };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || !e.buttons) return;
              const dx = e.clientX - d.x,
                dy = e.clientY - d.y;
              if (Math.hypot(dx, dy) < 4 && !d.moved) return;
              d.moved = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              const scale = e.currentTarget.getScreenCTM()!.a;
              move({
                ...d.start,
                x: d.start.x + dx / scale,
                y: d.start.y + dy / scale,
              });
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
          >
            <g
              transform={
                "translate(" + view.x + " " + view.y + ") scale(" + view.z + ")"
              }
            >
              {groups.map((g, i) => (
                <g
                  key={g.field}
                  opacity={field && g.field !== field ? 0.22 : 1}
                >
                  <circle
                    cx={g.x}
                    cy={g.y}
                    r="110"
                    stroke={
                      active?.field === g.field ? "var(--green)" : "var(--line)"
                    }
                    strokeDasharray="3 5"
                    fill={colors[i]}
                    fillOpacity={active?.field === g.field ? 0.09 : 0.035}
                  />
                  <text
                    x={g.x}
                    y={g.y - 122}
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize="15"
                    fontWeight="600"
                  >
                    {g.field}
                  </text>
                </g>
              ))}
              {active &&
                peers.map((n) => (
                  <path
                    key={n.id}
                    d={
                      "M" +
                      active.x +
                      " " +
                      active.y +
                      " Q" +
                      (active.x + n.x) / 2 +
                      " " +
                      (Math.min(active.y, n.y) - 55) +
                      " " +
                      n.x +
                      " " +
                      n.y
                    }
                    fill="none"
                    stroke="var(--green)"
                    strokeWidth="2"
                    strokeDasharray="5 3"
                  />
                ))}
              {points.map((n) => {
                const selected = n === active,
                  peer = peers.includes(n);
                if (!visible.has(n.id))
                  return (
                    <circle
                      key={n.id}
                      cx={n.x}
                      cy={n.y}
                      r="2"
                      fill="var(--line)"
                    />
                  );
                return (
                  <g
                    key={n.id}
                    role="button"
                    aria-label={
                      n.name +
                      " @" +
                      n.handle +
                      ", " +
                      n.works.length +
                      " projects"
                    }
                    aria-pressed={selected}
                    tabIndex={selected ? 0 : -1}
                    id={"owner-" + n.id}
                    data-node={n.id}
                    onClick={() => select(n.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        select(n.id);
                        return;
                      }
                      if (!e.key.startsWith("Arrow")) return;
                      e.preventDefault();
                      const next =
                        matches[
                          (matches.indexOf(n) +
                            matches.length +
                            (["ArrowRight", "ArrowDown"].includes(e.key)
                              ? 1
                              : -1)) %
                            matches.length
                        ];
                      focus(next.id);
                      svg.current
                        ?.querySelector<SVGGElement>(
                          '[data-node="' + next.id + '"]',
                        )
                        ?.focus({ preventScroll: true });
                    }}
                    transform={"translate(" + n.x + " " + n.y + ")"}
                  >
                    <title>
                      {n.name + " · " + n.works.map((p) => p.name).join(", ")}
                    </title>
                    <circle r="11" fill="transparent" />
                    {(selected || peer) && (
                      <circle
                        r="10"
                        fill="var(--void)"
                        stroke="var(--green)"
                        strokeWidth={selected ? 3 : 1.5}
                      />
                    )}
                    <circle
                      className="dot"
                      r={Math.min(8, 4 + n.works.length)}
                      fill={colors[n.index]}
                      stroke="var(--void)"
                      strokeWidth="1"
                    />
                    {n.org && (
                      <rect x="-2" y="-2" width="4" height="4" fill="#101810" />
                    )}
                  </g>
                );
              })}
              {active && (
                <g
                  pointerEvents="none"
                  transform={
                    "translate(" +
                    Math.min(width - 96, Math.max(96, active.x)) +
                    " " +
                    (active.y + 26) +
                    ")"
                  }
                >
                  <rect
                    x="-88"
                    y="-13"
                    width="176"
                    height="25"
                    rx="5"
                    fill="var(--green)"
                  />
                  <text
                    fill="var(--void)"
                    fontSize="14"
                    textAnchor="middle"
                    y="5"
                  >
                    @{active.handle.slice(0, 18)}
                  </text>
                </g>
              )}
            </g>
          </svg>
          <div className="mapFooter">
            <span>Drag to pan · Scroll to zoom</span>
            <select
              aria-label="Select matching author"
              value={active?.id || ""}
              onChange={(e) => focus(e.target.value)}
            >
              {matches.map((n) => (
                <option value={n.id} key={n.id}>
                  {"@" + n.handle + " · " + n.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <aside
          key={active?.id}
          className="inspector"
          aria-label="Author inspector"
          aria-live="polite"
        >
          {active ? (
            <>
              <Avatar url={active.avatar} name={active.name} />
              <small>{active.field}</small>
              <h2>{active.name}</h2>
              <div>
                @{active.handle}
                {active.location && " · " + active.location}
              </div>
              <p>{active.bio}</p>
              <div className="actions">
                <a href={"https://github.com/" + active.handle}>
                  <Icon kind="github" />
                  GitHub
                </a>
                {active.website && (
                  <MerchantLink href={active.website} name={active.handle} placement="card">
                    <Icon kind="website" />
                    Website
                  </MerchantLink>
                )}
              </div>
              <ActionLink primary href={"/authors/" + active.id}>
                Open author profile
              </ActionLink>
              <h3>Projects</h3>
              {active.works.map((w) => (
                <a key={w.slug} href={"/projects/" + w.slug}>
                  {w.name}
                </a>
              ))}
              <h3>Connected builders</h3>
              {active.peers.map((p) => (
                <div key={p.id}>
                  <a href={"/authors/" + p.id}>@{p.repo.split("/")[0]}</a> /{" "}
                  <a href={"/projects/" + p.slug}>{p.repo.split("/")[1]}</a>
                  <small>{p.why}</small>
                </div>
              ))}
            </>
          ) : (
            <NoMatches term={query} reset={resetAuthors} />
          )}
        </aside>
      </div>
    </div>
  );
}
