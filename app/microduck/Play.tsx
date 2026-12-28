"use client";
import { MediaCredit } from "@/components/MediaCredit";
import { useBrowseState } from "@/components/useBrowseState";
import { SearchField } from "@/components/PageKit";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
import { hardwareModel } from "@/lib/hardwareModels";
import HardwareModelViewer from "@/components/HardwareModelViewer";
import { useState, useEffect, useRef } from "react";
const colors = {
  Cream: "#f7e6cb",
  Graphite: "#6c6a68",
  Lavender: "#bfa9cf",
  Sky: "#a9dbe8",
};
const tricks = [
  "Idle Waddle",
  "Sit & Stand",
  "Head Look",
  "Kick",
  "Peck",
  "Reset",
];
const names = ["Microduck", "Open Duck Mini", "Reachy Mini", "XGO-Duck"];
const ids = [
  "pollen-robotics-microduck",
  "open-duck-mini",
  "pollen-robotics-reachy-mini",
  "xgo-duck",
];
export function Viewer({
  kind,
  color = colors.Cream,
  pose = 0,
}: {
  kind: number;
  color?: string;
  pose?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    state = useRef({ color, pose });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    state.current.color = color;
    state.current.pose = pose;
  }, [color, pose]);
  useEffect(() => {
    const c = ref.current!;
    let dispose: (() => void) | undefined,
      version = 0;
    const observer = new IntersectionObserver(([e]) => {
      const id = ++version;
      if (!e.isIntersecting) {
        dispose?.();
        setReady(false);
        dispose = undefined;
        return;
      }
      import("./model")
        .then(async ({ mount }) => {
          if (id !== version) return;
          const stop = await mount(c, state.current);
          if (id !== version) return stop();
          dispose = stop;
          setReady(true);
          setFailed(false);
        })
        .catch(() => {
          if (id === version) {
            setReady(false);
            setFailed(true);
          }
        });
    });
    observer.observe(c);
    return () => {
      version++;
      observer.disconnect();
      dispose?.();
    };
  }, [kind]);
  return (
    <div className="mdView">
      {!ready && (
        <svg viewBox="0 0 800 800" aria-label={names[kind]} role="img">
          <image
            href={"/products/" + ids[kind] + ".webp"}
            width="800"
            height="800"
          />
        </svg>
      )}
      {failed && (
        <small className="mdFallback">Static preview · WebGL unavailable</small>
      )}
      <canvas
        ref={ref}
        tabIndex={failed ? -1 : 0}
        aria-label={
          names[kind] + ", drag or use left and right arrows to rotate"
        }
      />
    </div>
  );
}
export function Hero() {
  const [color, paint] = useState("Cream"),
    [pose, act] = useState(0);
  return (
    <section className="mdHero">
      <div className="mdIntro">
        <small>Pollen Robotics / Walking robot</small>
        <h1>Microduck guide</h1>
        <p>
          Explore the joints of a walking robot. Try a kick, trace the control
          loop, then train a gait in simulation.
        </p>
        <div className="mdLinks">
          <a className="mdStart" href="#hardware">
            Start hacking
          </a>
          <a href="https://huggingface.co/spaces/pollen-robotics/microduck-simulator">
            Open simulator
          </a>
          <a href="#directory">Explore projects</a>
        </div>
      </div>
      <div className="mdStage">
        <Viewer
          kind={0}
          color={colors[color as keyof typeof colors]}
          pose={pose}
        />
        <small>Drag or use arrow keys · Move to look</small>
      </div>
      <div className="mdDeck">
        <div className="mdSwatch">
          {Object.entries(colors).map(([n, v]) => (
            <button
              key={n}
              title={n}
              aria-label={n}
              aria-pressed={n === color}
              style={{ background: v }}
              onClick={() => paint(n)}
            />
          ))}
          <small aria-live="polite">{color}</small>
        </div>
        <div className="mdTricks">
          {tricks.map((n, i) => (
            <button
              key={n}
              aria-pressed={i === 5 ? undefined : pose === i}
              onClick={() => {
                if (i === 5) paint("Cream");
                act(i === 5 ? Math.min(0, pose) - 1 : i === pose ? 0 : i);
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Family() {
  return (
    <div className="mdGrid">
      {names.slice(1).map((name, i) => (
        <article key={name} className="mdRobot">
          {hardwareModel(ids[i + 1]) ? (
            <HardwareModelViewer slug={ids[i + 1]} compact />
          ) : (
            <img
              src={"/products/" + ids[i + 1] + ".webp"}
              alt={name}
              loading="lazy"
              style={{ width: "100%", height: 230, objectFit: "contain" }}
            />
          )}
          <h3>
            <a href={"/products/" + ids[i + 1]}>{name}</a>
          </h3>
          <a href={"/catalog?device=" + ids[i + 1]}>Filter catalog</a>
        </article>
      ))}
    </div>
  );
}
export type Resource = {
  photo?: string;
  repo: string;
  stars: number;
  license: string;
  group: string;
  url: string;
  summary: string;
  href: string;
};
const groups = {
  All: "All",
  Official: "Official Stack",
  DIY: "DIY Replicas",
  RL: "RL & Simulators",
  Agents: "Agent & LLM Control",
  Guides: "Tutorials & Lists",
};
export function Directory({ rows }: { rows: Resource[] }) {
  const [{ group: filter, q }, change, reset] = useBrowseState({
    group: "All",
    q: "",
  });
  const search = (q: string) => change({ q }, true);
  const list = rows.filter(
    (r) =>
      (filter === "All" || r.group === filter) &&
      (r.repo + " " + r.summary + " " + r.license)
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <FilterBar
        label="Filter resources"
        count={list.length}
        reset={reset}
        term={q}
        clearSearch={() => search("")}
        search={
          <SearchField
            label="Search projects or licenses"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        }
      >
        <FilterSelect
          label="Resource type"
          options={groups}
          value={filter}
          onSelect={(group) => change({ group })}
        />
      </FilterBar>
      <div className="mdGrid">
        {list.map((r) => (
          <article key={r.repo}>
            <MediaCredit
              href={r.href}
              src={r.photo && "/products/" + r.photo}
            />
            {r.photo && (
              <img
                className="resource-photo"
                src={"/products/" + r.photo + ".webp"}
                width="320"
                height="160"
                loading="lazy"
                alt=""
              />
            )}
            <small>
              {r.stars.toLocaleString("en-US")} stars ·{" "}
              {["Unverified", "See repository"].includes(r.license)
                ? "Check license"
                : r.license}
            </small>
            <h3>
              <a href={r.url}>{r.repo}</a>
            </h3>
            <p>{r.summary}</p>
            <a href={r.href}>ShipAtoms guide</a>
          </article>
        ))}
      </div>
      {!list.length && <NoMatches reset={reset} />}
    </>
  );
}
