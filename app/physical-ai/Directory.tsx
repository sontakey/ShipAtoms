"use client";
import { useState, useEffect } from "react";
import { ResourceMedia } from "./Media";
import type { Matches } from "@/lib/physical-projects";
import { stage } from "./Signals";
import entries from "@/data/physical-ai.json";
import { SearchField } from "@/components/PageKit";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
import { SectionHeading } from "@/components/LibraryKit";
const facets = {
  hardware: "Device",
  type: "Type",
  difficulty: "Difficulty",
  openness: "Openness",
  license: "License",
};
const keys = Object.keys(facets) as (keyof typeof facets)[];
const options = keys.map((k) =>
  [...new Set(entries.flatMap((x) => x[k]))].sort(),
);
type State = Partial<Record<keyof typeof facets | "q" | "sort", string>>;
export default function Directory({ catalog }: { catalog: Matches }) {
  const [state, set] = useState<State>({});
  useEffect(() => {
    function read() {
      const params = new URLSearchParams(location.search);
      const next: State = { q: params.get("q") || "" };
      keys.forEach((k, i) => {
        const value = params.get(k);
        if (value && options[i].includes(value)) next[k] = value;
      });
      if (params.get("sort") === "Name A–Z") next.sort = "Name A–Z";
      set(next);
    }
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);
  function change(next: State, typing = false) {
    const params = new URLSearchParams(
      Object.entries(next).filter(([, v]) => v),
    );
    history[typing ? "replaceState" : "pushState"](
      history.state,
      "",
      location.pathname + (params.size ? "?" + params : "") + location.hash,
    );
    set(next);
  }
  const terms = state.q?.toLowerCase().trim().split(/\s+/) ?? [];
  const rows = entries.filter(
    (x) =>
      keys.every((k) => !state[k] || [x[k]].flat().includes(state[k]!)) &&
      terms.every((t) =>
        [
          x.name,
          x.type,
          x.summary,
          x.exercise,
          x.source,
          ...x.hardware,
          ...x.openness,
          x.license,
        ]
          .join(" ")
          .toLowerCase()
          .includes(t),
      ),
  );
  if (state.sort) rows.sort((a, b) => a.name.localeCompare(b.name));
  const device =
    state.hardware ||
    options[0].find((v) => v.toLowerCase() === state.q?.trim().toLowerCase());
  const related = device ? catalog[device] : null;
  return (
    <section id="directory">
      <SectionHeading
        meta={
          <span aria-live="polite">
            {rows.length} of {entries.length}
          </span>
        }
      >
        Physical AI directory
      </SectionHeading>
      <p>Choose a device to find guides and related catalog projects.</p>
      <details>
        <summary>Difficulty, compatibility and licenses</summary>
        <p>
          Beginner means a guided inspection or demo. Intermediate involves
          setup, wiring or code. Advanced covers training or integrating moving
          systems. Hardware tags identify project connections and suggested
          setups, not universal compatibility. Licenses cover repository code
          unless specified. Check design files, weights and data separately
          before reuse.
        </p>
      </details>
      <FilterBar label="Find physical AI resources">
        <SearchField
          label="Search physical AI"
          placeholder="Try gripper, camera or ROS"
          value={state.q || ""}
          onChange={(e) => change({ ...state, q: e.target.value }, true)}
        />
        <FilterSelect
          label="Device"
          options={options[0]}
          placeholder="All devices"
          value={state.hardware || ""}
          onSelect={(hardware) => change({ ...state, hardware })}
        />
        <FilterSelect
          label="Sort"
          options={["Name A–Z"]}
          placeholder="Featured"
          value={state.sort || ""}
          onSelect={(sort) => change({ ...state, sort })}
        />
        <details className="pa-more">
          <summary>
            Filters
            {keys.slice(1).some((k) => state[k])
              ? " (" + keys.slice(1).filter((k) => state[k]).length + ")"
              : ""}
          </summary>
          <div>
            {keys.map(
              (k, i) =>
                i > 0 && (
                  <FilterSelect
                    key={k}
                    label={facets[k]}
                    placeholder={facets[k]}
                    options={options[i]}
                    value={state[k] || ""}
                    onSelect={(v) => change({ ...state, [k]: v })}
                  />
                ),
            )}
          </div>
        </details>{" "}
        {Object.values(state).some(Boolean) && (
          <button className="btn" onClick={() => change({})}>
            Reset
          </button>
        )}
      </FilterBar>
      {related?.length ? (
        <details className="pa-related">
          <summary>
            {related.length} more catalog matches for {device}
          </summary>
          <p>
            Project mentions and product links. Check the exact board revision
            before building.
          </p>
          <div>
            {related.map((v) => (
              <a key={v.href} href={v.href}>
                {v.name}
              </a>
            ))}
          </div>
        </details>
      ) : null}
      {!rows.length ? (
        <NoMatches reset={() => change({})} />
      ) : (
        <div className="pa-grid">
          {rows.map((x) => (
            <article key={x.href} data-stage={stage(x.type)}>
              <ResourceMedia {...x} />
              <small>
                {x.type} · {x.difficulty}
              </small>
              <h3>{x.name}</h3>
              <p>{x.summary}</p>
              <div className="pa-foot">
                <div className="pa-tags">
                  {x.hardware.slice(0, 3).map((h) => (
                    <a
                      key={h}
                      href={"?hardware=" + encodeURIComponent(h) + "#directory"}
                    >
                      {h}
                    </a>
                  ))}
                </div>
                {[...x.openness, x.license]
                  .filter((t) => t !== "Unknown")
                  .join(" · ")}
                <div className="pa-actions">
                  <a
                    href={x.href}
                    className="pa-guide"
                    aria-label={"Open guide for " + x.name}
                  >
                    Open guide <span>→</span>
                  </a>
                  <a href={x.source}>Official source</a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
